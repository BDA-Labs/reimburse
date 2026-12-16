import "server-only";

import { db } from "@/lib/db";

import { type ApprovalQueueItemDto, buildApprovalQueue } from "./queue";

/**
 * A fila do gestor: todas as despesas enviadas (SUBMITTED), de todos os colaboradores.
 * Por enquanto não há times, então um gestor vê as despesas de todo mundo.
 * Quem chama precisa ter checado antes que o usuário é gestor.
 */
export async function listApprovalQueue(): Promise<ApprovalQueueItemDto[]> {
  const rows = await db.expense.findMany({
    where: { status: "SUBMITTED" },
    select: {
      id: true,
      description: true,
      amountCents: true,
      category: true,
      incurredOn: true,
      createdAt: true,
      // Só o que a tela precisa: nunca a linha inteira do usuário (e-mail, papel...).
      employee: { select: { id: true, name: true } },
    },
    orderBy: [{ incurredOn: "asc" }, { createdAt: "asc" }],
  });
  return buildApprovalQueue(rows);
}
