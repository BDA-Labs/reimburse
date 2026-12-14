import { z } from "zod";

import { ExpenseCategory } from "@/generated/prisma/enums";
import { todayIsoDate } from "@/lib/dates";

// Maior valor aceito para uma única despesa: R$ 100.000,00.
export const MAX_EXPENSE_AMOUNT_CENTS = 10_000_000;

/** Corpo do POST /api/expenses. Compartilhado pela API (validação) e pelo formulário (tipos). */
export const createExpenseSchema = z.object({
  description: z
    .string()
    .trim()
    .min(3, "Use pelo menos 3 caracteres.")
    .max(200, "Use no máximo 200 caracteres."),
  amountCents: z
    .number()
    .int("O valor deve ser um número inteiro de centavos.")
    .positive("O valor deve ser maior que zero.")
    .max(MAX_EXPENSE_AMOUNT_CENTS, "O valor está acima do limite permitido."),
  category: z.enum(ExpenseCategory, "Escolha uma categoria válida."),
  incurredOn: z.iso
    .date("Informe uma data válida.")
    .refine(
      (value) => value <= todayIsoDate(),
      "A data não pode ser no futuro.",
    ),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
