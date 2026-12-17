import type { ExpenseStatus } from "@/generated/prisma/enums";

/**
 * Fonte única do ciclo de vida de uma despesa: cada status aponta para os status
 * para onde ele pode ir. Envio, aprovação e pagamento consultam este mapa.
 *
 * O tipo `Record<ExpenseStatus, ...>` obriga o mapa a cobrir todos os status:
 * se um status novo entrar no schema do Prisma, o typecheck acusa aqui.
 */
export const EXPENSE_STATUS_TRANSITIONS: Record<
  ExpenseStatus,
  readonly ExpenseStatus[]
> = {
  DRAFT: ["SUBMITTED"],
  SUBMITTED: ["APPROVED", "REJECTED"],
  APPROVED: ["PAID"],
  REJECTED: [],
  PAID: [],
};

export function canTransition(from: ExpenseStatus, to: ExpenseStatus): boolean {
  return EXPENSE_STATUS_TRANSITIONS[from].includes(to);
}

/** Os status a partir dos quais uma despesa pode passar para `to`. */
export function statusesThatCanMoveTo(to: ExpenseStatus): ExpenseStatus[] {
  return (Object.keys(EXPENSE_STATUS_TRANSITIONS) as ExpenseStatus[]).filter(
    (from) => canTransition(from, to),
  );
}
