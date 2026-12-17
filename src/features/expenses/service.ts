import "server-only";

import type { Expense } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { CurrentUser } from "@/server/session";

import {
  type EmployeeReimbursementGroup,
  groupExpensesByEmployee,
} from "./grouping";
import type { CreateExpenseInput, ExpenseListQuery } from "./schema";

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
