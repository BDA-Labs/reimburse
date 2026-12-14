"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ExpenseCategory } from "@/generated/prisma/enums";
import { parseAmountToCents } from "@/lib/money";
import { zodResolver } from "@/lib/zod-resolver";

import { CATEGORY_LABELS } from "../labels";
import { createExpenseSchema } from "../schema";

// O formulário recebe o valor como texto ("12,50"); a API espera centavos (1250).
const formSchema = createExpenseSchema.omit({ amountCents: true }).extend({
  amount: z
    .string()
    .refine(
      (value) => parseAmountToCents(value) !== null,
      "Informe um valor como 12,50.",
    ),
});

type FormValues = z.infer<typeof formSchema>;
type FieldName = keyof FormValues;

const selectClassName =
  "h-8 w-full rounded-lg border border-input bg-card px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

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
      // Mostra os erros de campo da API ao lado do input correspondente.
      const details: Record<string, string[]> = error?.details ?? {};
      for (const [field, messages] of Object.entries(details)) {
        const name = (field === "amountCents" ? "amount" : field) as FieldName;
        form.setError(name, { message: messages[0] });
      }
      setFormError(error?.message ?? "Não foi possível salvar a despesa.");
      return;
    }

    // O Next.js preserva o estado desta página ao sair dela: sem limpar o form,
    // a próxima visita começaria com a despesa que acabou de ser salva.
    form.reset();
    router.push("/expenses");
    router.refresh();
  }

  const { errors, isSubmitting } = form.formState;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <Card className="max-w-2xl">
        <CardContent>
          <FieldGroup>
            <Field data-invalid={!!errors.description}>
              <FieldLabel htmlFor="description">Descrição</FieldLabel>
              <Textarea
                id="description"
                placeholder="Táxi do aeroporto até o escritório do cliente"
                aria-invalid={!!errors.description}
                {...form.register("description")}
              />
              <FieldDescription>
                Para que foi, assim seu gestor aprova sem precisar perguntar.
              </FieldDescription>
              <FieldError errors={[errors.description]} />
            </Field>

            <div className="grid gap-6 sm:grid-cols-3">
              <Field data-invalid={!!errors.amount}>
                <FieldLabel htmlFor="amount">Valor (R$)</FieldLabel>
                <Input
                  id="amount"
                  inputMode="decimal"
                  placeholder="0,00"
                  className="tabular-nums"
                  aria-invalid={!!errors.amount}
                  {...form.register("amount")}
                />
                <FieldError errors={[errors.amount]} />
              </Field>

              <Field data-invalid={!!errors.category}>
                <FieldLabel htmlFor="category">Categoria</FieldLabel>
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
                <FieldLabel htmlFor="incurredOn">Data</FieldLabel>
                <Input
                  id="incurredOn"
                  type="date"
                  aria-invalid={!!errors.incurredOn}
                  {...form.register("incurredOn")}
                />
                <FieldError errors={[errors.incurredOn]} />
              </Field>
            </div>

            {formError && <FieldError>{formError}</FieldError>}
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Link
            href="/expenses"
            className={buttonVariants({ variant: "outline" })}
          >
            Cancelar
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Salvando…" : "Salvar rascunho"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
