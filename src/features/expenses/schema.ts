import { z } from "zod";

import { ExpenseCategory } from "@/generated/prisma/enums";
import { todayIsoDate } from "@/lib/dates";

// The largest single expense accepted: R$ 100,000.00.
export const MAX_EXPENSE_AMOUNT_CENTS = 10_000_000;

/** Body of POST /api/expenses. Shared by the API (validation) and the form (types). */
export const createExpenseSchema = z.object({
  description: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters.")
    .max(200, "Use at most 200 characters."),
  amountCents: z
    .number()
    .int("Amount must be a whole number of cents.")
    .positive("Amount must be greater than zero.")
    .max(MAX_EXPENSE_AMOUNT_CENTS, "Amount is above the allowed limit."),
  category: z.enum(ExpenseCategory),
  incurredOn: z.iso
    .date("Use the format YYYY-MM-DD.")
    .refine(
      (value) => value <= todayIsoDate(),
      "Date cannot be in the future.",
    ),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
