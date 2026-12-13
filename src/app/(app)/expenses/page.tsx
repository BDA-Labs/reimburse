import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { ExpenseTable } from "@/features/expenses/components/expense-table";
import { listExpensesByEmployee } from "@/features/expenses/service";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "My expenses · Reimburse" };

export default function ExpensesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My expenses</h1>
        <Link href="/expenses/new" className={buttonVariants()}>
          New expense
        </Link>
      </div>
      <Suspense
        fallback={<p className="text-muted-foreground">Loading expenses…</p>}
      >
        <MyExpenses />
      </Suspense>
    </div>
  );
}

async function MyExpenses() {
  const user = await requireUser();
  const expenses = await listExpensesByEmployee(user.id);
  return <ExpenseTable expenses={expenses} />;
}
