import type { Metadata } from "next";

import { PageHeader } from "@/components/layout/page-header";
import { NewExpenseForm } from "@/features/expenses/components/new-expense-form";

export const metadata: Metadata = { title: "Nova despesa · Reimburse" };

export default function NewExpensePage() {
  return (
    <>
      <PageHeader
        title="Nova despesa"
        description="Novas despesas são salvas como rascunho."
      />
      <NewExpenseForm />
    </>
  );
}
