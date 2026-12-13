import type { Metadata } from "next";

import { NewExpenseForm } from "@/features/expenses/components/new-expense-form";

export const metadata: Metadata = { title: "New expense · Reimburse" };

export default function NewExpensePage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New expense</h1>
      <NewExpenseForm />
    </div>
  );
}
