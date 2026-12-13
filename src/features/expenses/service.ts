import "server-only";

import type { Expense } from "@/generated/prisma/client";
import { db } from "@/lib/db";

import type { CreateExpenseInput } from "./schema";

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
      // A "YYYY-MM-DD" string parses as midnight UTC, which is what a @db.Date column stores.
      incurredOn: new Date(input.incurredOn),
      employeeId,
    },
  });
  return toDto(expense);
}
