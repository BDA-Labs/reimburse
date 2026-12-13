import type { ExpenseCategory, ExpenseStatus } from "@/generated/prisma/enums";

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  TRAVEL: "Travel",
  LODGING: "Lodging",
  MEALS: "Meals",
  TRANSPORT: "Transport",
  SUPPLIES: "Supplies",
  OTHER: "Other",
};

export const STATUS_LABELS: Record<ExpenseStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  PAID: "Paid",
};
