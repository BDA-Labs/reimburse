import { type NextRequest, NextResponse } from "next/server";

import {
  createExpenseSchema,
  expenseListQuerySchema,
} from "@/features/expenses/schema";
import {
  createDraftExpense,
  listExpensesByEmployee,
} from "@/features/expenses/service";
import { invalidJson, unauthorized, validationError } from "@/lib/http";
import { getCurrentUser } from "@/server/session";

/** GET /api/expenses[?status=SUBMITTED]: the signed-in user's own expenses. */
export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return unauthorized();
  }

  // Monta o mesmo formato que a página recebe em searchParams: com o status
  // repetido vira um array, que o schema rejeita. get() pegaria só o primeiro.
  const statuses = request.nextUrl.searchParams.getAll("status");
  const query = expenseListQuerySchema.safeParse({
    status: statuses.length > 1 ? statuses : statuses[0],
  });
  if (!query.success) {
    return validationError(query.error, "Os parâmetros da URL são inválidos.");
  }

  const expenses = await listExpensesByEmployee(user.id, query.data);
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
