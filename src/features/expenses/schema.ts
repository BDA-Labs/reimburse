import { z } from "zod";

import { ExpenseCategory, ExpenseStatus } from "@/generated/prisma/enums";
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

/**
 * Query string da listagem (?status=SUBMITTED). Compartilhado pela API, que
 * rejeita valores desconhecidos ou repetidos, e pela página, que os ignora e
 * mostra todas.
 */
export const expenseListQuerySchema = z.object({
  status: z.enum(ExpenseStatus, "Escolha um status válido.").optional(),
});

export type ExpenseListQuery = z.infer<typeof expenseListQuerySchema>;

/** Lê o filtro de status da URL da página; um valor inválido vira "todas". */
export function statusFilterFromSearchParams(searchParams: {
  [key: string]: string | string[] | undefined;
}): ExpenseStatus | undefined {
  const parsed = expenseListQuerySchema.safeParse({
    status: searchParams.status,
  });
  return parsed.success ? parsed.data.status : undefined;
}
