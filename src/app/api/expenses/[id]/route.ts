import { deleteDraftExpense } from "@/features/expenses/service";
import { invalidStatus, notFound, unauthorized } from "@/lib/http";
import { getCurrentUser } from "@/server/session";

/** DELETE /api/expenses/:id: exclui um rascunho do usuário logado. */
export async function DELETE(
  _request: Request,
  ctx: RouteContext<"/api/expenses/[id]">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return unauthorized();
  }

  // Nesta versão do Next.js os params de rotas dinâmicas são uma Promise.
  const { id } = await ctx.params;

  const result = await deleteDraftExpense(user.id, id);
  if (!result.ok) {
    return result.reason === "NOT_FOUND"
      ? notFound("Despesa não encontrada.")
      : invalidStatus("Esta despesa não pode ser excluída no status atual.");
  }

  // 204 No Content: deu certo e não há nada para devolver no corpo.
  return new Response(null, { status: 204 });
}
