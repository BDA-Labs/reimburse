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
