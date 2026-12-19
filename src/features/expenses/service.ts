import "server-only";

import type { Expense } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/server/session";

import {
  type EmployeeReimbursementGroup,
  groupExpensesByEmployee,
} from "./grouping";
import type { CreateExpenseInput, ExpenseListQuery } from "./schema";
import {
  DELETABLE_STATUSES,
  statusesThatCanMoveTo,
} from "./status-transitions";

/** What the API and the pages expose. Keeps database details out of responses. */
export type ExpenseDto = {
  id: string;
  description: string;
  amountCents: number;
  category: Expense["category"];
  incurredOn: string; // YYYY-MM-DD
  status: Expense["status"];
  createdAt: string; // ISO 8601
};

function toDto(expense: Expense): ExpenseDto {
  return {
    id: expense.id,
    description: expense.description,
    amountCents: expense.amountCents,
    category: expense.category,
    incurredOn: expense.incurredOn.toISOString().slice(0, 10),
    status: expense.status,
    createdAt: expense.createdAt.toISOString(),
  };
}

type ExpenseActionFailure = {
  ok: false;
  reason: "NOT_FOUND" | "INVALID_STATUS";
};

/**
 * Quando uma escrita filtrada por dono e status não altera nada, descobre o motivo:
 * a despesa não existe ou é de outra pessoa (NOT_FOUND), ou é do colaborador mas
 * está num status que não permite a ação (INVALID_STATUS).
 */
async function explainNoMatch(
  employeeId: string,
  expenseId: string,
): Promise<ExpenseActionFailure> {
  const owned = await db.expense.findFirst({
    where: { id: expenseId, employeeId },
    select: { id: true },
  });
  return { ok: false, reason: owned ? "INVALID_STATUS" : "NOT_FOUND" };
}

export async function listExpensesByEmployee(
  employeeId: string,
  { status }: ExpenseListQuery = {},
): Promise<ExpenseDto[]> {
  const expenses = await db.expense.findMany({
    // Sem status, o Prisma ignora o campo e traz todas as despesas da pessoa.
    where: { employeeId, status },
    orderBy: [{ incurredOn: "desc" }, { createdAt: "desc" }],
  });
  return expenses.map(toDto);
}

export async function createDraftExpense(
  employeeId: string,
  input: CreateExpenseInput,
): Promise<ExpenseDto> {
  const expense = await db.expense.create({
    data: {
      description: input.description,
      amountCents: input.amountCents,
      category: input.category,
      // Uma string "YYYY-MM-DD" vira meia-noite UTC, que é o que uma coluna @db.Date guarda.
      incurredOn: new Date(input.incurredOn),
      employeeId,
    },
  });
  return toDto(expense);
}

/**
 * Despesas aprovadas de todos os colaboradores, agrupadas por pessoa, para o
 * financeiro reembolsar. Só o FINANCE pode ver despesas de outras pessoas: a rota
 * deve checar o papel antes e responder forbidden(); o erro aqui é a última barreira.
 */
export async function listApprovedExpensesByEmployee(
  viewer: CurrentUser,
): Promise<EmployeeReimbursementGroup[]> {
  if (viewer.role !== "FINANCE") {
    throw new Error(
      "Apenas o financeiro pode listar as despesas aprovadas de todos.",
    );
  }

  const expenses = await db.expense.findMany({
    where: { status: "APPROVED" },
    include: { employee: { select: { id: true, name: true } } },
    orderBy: [{ incurredOn: "asc" }, { createdAt: "asc" }],
  });

  return groupExpensesByEmployee(
    expenses.map((expense) => ({
      ...toDto(expense),
      employee: expense.employee,
    })),
  );
}

export type SubmitExpenseResult =
  { ok: true; expense: ExpenseDto } | ExpenseActionFailure;

/**
 * Envia um rascunho para o gestor revisar (DRAFT → SUBMITTED).
 *
 * A checagem de dono e de status vai no próprio `updateMany`, numa única query:
 * se dois cliques chegarem ao mesmo tempo, o banco altera a linha uma vez só e a
 * segunda requisição recebe `count === 0`. Buscar, conferir e depois atualizar
 * deixaria as duas passarem.
 *
 * Os status aceitos vêm do mapa de transições, de propósito: se o mapa passar a
 * permitir outro caminho até SUBMITTED (por exemplo, reenviar uma despesa
 * rejeitada), este envio e o botão da tabela acompanham sem mudar aqui.
 */
export async function submitExpense(
  employeeId: string,
  expenseId: string,
): Promise<SubmitExpenseResult> {
  const { count } = await db.expense.updateMany({
    where: {
      id: expenseId,
      employeeId,
      status: { in: statusesThatCanMoveTo("SUBMITTED") },
    },
    data: { status: "SUBMITTED" },
  });

  if (count === 0) {
    return explainNoMatch(employeeId, expenseId);
  }

  const expense = await db.expense.findUniqueOrThrow({
    where: { id: expenseId },
  });
  return { ok: true, expense: toDto(expense) };
}

export type DeleteExpenseResult = { ok: true } | ExpenseActionFailure;

/**
 * Exclui um rascunho do colaborador. Dono e status vão no `where` da mesma query
 * (a mesma técnica do envio): se o rascunho foi enviado em outra aba, o banco não
 * apaga nada e quem chamou recebe INVALID_STATUS, em vez de excluir uma despesa
 * que já está com o gestor.
 */
export async function deleteDraftExpense(
  employeeId: string,
  expenseId: string,
): Promise<DeleteExpenseResult> {
  const { count } = await db.expense.deleteMany({
    where: {
      id: expenseId,
      employeeId,
      status: { in: [...DELETABLE_STATUSES] },
    },
  });

  if (count === 0) {
    return explainNoMatch(employeeId, expenseId);
  }
  return { ok: true };
}
