import { NextResponse } from "next/server";

import { createExpenseSchema } from "@/features/expenses/schema";
import {
  createDraftExpense,
  listExpensesByEmployee,
} from "@/features/expenses/service";
import { invalidJson, unauthorized, validationError } from "@/lib/http";
import { getCurrentUser } from "@/server/session";

/** GET /api/expenses: the signed-in user's own expenses. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return unauthorized();
  }

  const expenses = await listExpensesByEmployee(user.id);
  return NextResponse.json({ data: expenses });
}

/** POST /api/expenses: creates a draft expense for the signed-in user. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return unauthorized();
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return invalidJson();
  }

  const parsed = createExpenseSchema.safeParse(body);
  if (!parsed.success) {
    return validationError(parsed.error);
  }

  const expense = await createDraftExpense(user.id, parsed.data);
  return NextResponse.json({ data: expense }, { status: 201 });
}
