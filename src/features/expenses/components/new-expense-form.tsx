"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ExpenseCategory } from "@/generated/prisma/enums";
import { parseAmountToCents } from "@/lib/money";

import { CATEGORY_LABELS } from "../labels";
import { createExpenseSchema } from "../schema";

// The form asks for the amount as text ("12.50"); the API expects cents (1250).
const formSchema = createExpenseSchema.omit({ amountCents: true }).extend({
  amount: z
    .string()
    .refine(
      (value) => parseAmountToCents(value) !== null,
      "Enter an amount like 12.50.",
    ),
});

type FormValues = z.infer<typeof formSchema>;
type FieldName = keyof FormValues;

const selectClassName =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

export function NewExpenseForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: "",
      category: "OTHER",
      incurredOn: "",
    },
  });

  async function onSubmit({ amount, ...values }: FormValues) {
    setFormError(null);
    const response = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...values,
        amountCents: parseAmountToCents(amount),
      }),
    });

    if (!response.ok) {
      const { error } = await response.json();
      // Show field errors from the API next to the matching input.
      const details: Record<string, string[]> = error?.details ?? {};
      for (const [field, messages] of Object.entries(details)) {
        const name = (field === "amountCents" ? "amount" : field) as FieldName;
        form.setError(name, { message: messages[0] });
      }
      setFormError(error?.message ?? "Could not save the expense.");
      return;
    }

    router.push("/expenses");
    router.refresh();
  }

  const { errors, isSubmitting } = form.formState;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="max-w-lg"
    >
      <FieldGroup>
        <Field data-invalid={!!errors.description}>
          <FieldLabel htmlFor="description">Description</FieldLabel>
          <Textarea
            id="description"
            aria-invalid={!!errors.description}
            {...form.register("description")}
          />
          <FieldError errors={[errors.description]} />
        </Field>

        <Field data-invalid={!!errors.amount}>
          <FieldLabel htmlFor="amount">Amount (BRL)</FieldLabel>
          <Input
            id="amount"
            inputMode="decimal"
            placeholder="0.00"
            aria-invalid={!!errors.amount}
            {...form.register("amount")}
          />
          <FieldError errors={[errors.amount]} />
        </Field>

        <Field data-invalid={!!errors.category}>
          <FieldLabel htmlFor="category">Category</FieldLabel>
          <select
            id="category"
            className={selectClassName}
            aria-invalid={!!errors.category}
            {...form.register("category")}
          >
            {Object.values(ExpenseCategory).map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          <FieldError errors={[errors.category]} />
        </Field>

        <Field data-invalid={!!errors.incurredOn}>
          <FieldLabel htmlFor="incurredOn">Date</FieldLabel>
          <Input
            id="incurredOn"
            type="date"
            aria-invalid={!!errors.incurredOn}
            {...form.register("incurredOn")}
          />
          <FieldError errors={[errors.incurredOn]} />
        </Field>

        {formError && <FieldError>{formError}</FieldError>}

        <div className="flex gap-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : "Save draft"}
          </Button>
          <Link
            href="/expenses"
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
