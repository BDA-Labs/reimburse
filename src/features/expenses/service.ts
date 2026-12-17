import "server-only";

import type { Expense } from "@/generated/prisma/client";
import { db } from "@/lib/db";

import type { CreateExpenseInput } from "./schema";
import { statusesThatCanMoveTo } from "./status-transitions";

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

export async function listExpensesByEmployee(
  employeeId: string,
): Promise<ExpenseDto[]> {
  const expenses = await db.expense.findMany({
    where: { employeeId },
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

export type SubmitExpenseResult =
  | { ok: true; expense: ExpenseDto }
  | { ok: false; reason: "NOT_FOUND" | "INVALID_STATUS" };

/**
 * Envia um rascunho para o gestor revisar (DRAFT → SUBMITTED).
 *
 * A checagem de dono e de status vai no próprio `updateMany`, numa única query:
 * se dois cliques chegarem ao mesmo tempo, o banco altera a linha uma vez só e a
 * segunda requisição recebe `count === 0`. Buscar, conferir e depois atualizar
 * deixaria as duas passarem.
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
    // Nada foi alterado: descobre se a despesa não é desse colaborador ou se só
    // não está num status que pode ser enviado.
    const owned = await db.expense.findFirst({
      where: { id: expenseId, employeeId },
      select: { id: true },
    });
    return { ok: false, reason: owned ? "INVALID_STATUS" : "NOT_FOUND" };
  }

  const expense = await db.expense.findUniqueOrThrow({
    where: { id: expenseId },
  });
  return { ok: true, expense: toDto(expense) };
}
