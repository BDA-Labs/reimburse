import type { ExpenseCategory, ExpenseStatus } from "@/generated/prisma/enums";

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  TRAVEL: "Viagem",
  LODGING: "Hospedagem",
  MEALS: "Alimentação",
  TRANSPORT: "Transporte",
  SUPPLIES: "Materiais",
  OTHER: "Outros",
};

export const STATUS_LABELS: Record<ExpenseStatus, string> = {
  DRAFT: "Rascunho",
  SUBMITTED: "Enviada",
  APPROVED: "Aprovada",
  REJECTED: "Rejeitada",
  PAID: "Paga",
};

/** Estado vazio de cada aba de status da lista de despesas. */
export const STATUS_EMPTY_STATES: Record<
  ExpenseStatus,
  { title: string; description: string }
> = {
  DRAFT: {
    title: "Nenhuma despesa em rascunho",
    description:
      "As despesas que você cadastrar e ainda não enviar aparecem aqui.",
  },
  SUBMITTED: {
    title: "Nenhuma despesa enviada",
    description: "Quando você enviar uma despesa, ela aparece aqui.",
  },
  APPROVED: {
    title: "Nenhuma despesa aprovada",
    description: "Quando um gestor aprovar uma despesa sua, ela aparece aqui.",
  },
  REJECTED: {
    title: "Nenhuma despesa rejeitada",
    description: "Quando um gestor rejeitar uma despesa sua, ela aparece aqui.",
  },
  PAID: {
    title: "Nenhuma despesa paga",
    description:
      "Quando o financeiro reembolsar uma despesa sua, ela aparece aqui.",
  },
};
