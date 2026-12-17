import type { ExpenseCategory } from "@/generated/prisma/enums";

/** Uma despesa na fila de aprovação, com só o que a tela do gestor precisa. */
export type ApprovalQueueItemDto = {
  id: string;
  description: string;
  amountCents: number;
  category: ExpenseCategory;
  incurredOn: string; // YYYY-MM-DD
  createdAt: string; // ISO 8601
  employee: { id: string; name: string };
};

/** O formato que a consulta ao banco devolve (veja service.ts). */
export type ApprovalQueueRow = {
  id: string;
  description: string;
  amountCents: number;
  category: ExpenseCategory;
  incurredOn: Date;
  createdAt: Date;
  employee: { id: string; name: string };
};

/**
 * Monta a fila: converte as linhas do banco em DTOs e ordena das mais antigas para
 * as mais novas (pela data da despesa e, no empate, pela data de cadastro).
 * Função pura, para ser testada sem banco.
 */
export function buildApprovalQueue(
  rows: ApprovalQueueRow[],
): ApprovalQueueItemDto[] {
  return rows
    .map((row) => ({
      id: row.id,
      description: row.description,
      amountCents: row.amountCents,
      category: row.category,
      incurredOn: row.incurredOn.toISOString().slice(0, 10),
      createdAt: row.createdAt.toISOString(),
      employee: { id: row.employee.id, name: row.employee.name },
    }))
    .sort(
      (a, b) =>
        a.incurredOn.localeCompare(b.incurredOn) ||
        a.createdAt.localeCompare(b.createdAt),
    );
}
