import { NextResponse } from "next/server";

import { submitExpense } from "@/features/expenses/service";
import { jsonError, notFound, unauthorized } from "@/lib/http";
import { getCurrentUser } from "@/server/session";

/** POST /api/expenses/:id/submit: envia um rascunho do usuário logado para revisão. */
export async function POST(
  _request: Request,
  ctx: RouteContext<"/api/expenses/[id]/submit">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return unauthorized();
  }

  // Nesta versão do Next.js os params de rotas dinâmicas são uma Promise.
  const { id } = await ctx.params;

  const result = await submitExpense(user.id, id);
  if (!result.ok) {
    return result.reason === "NOT_FOUND"
      ? notFound("Despesa não encontrada.")
      : jsonError(
          409,
          "INVALID_STATUS",
          "Esta despesa não pode ser enviada no status atual.",
        );
  }

  return NextResponse.json({ data: result.expense });
}
