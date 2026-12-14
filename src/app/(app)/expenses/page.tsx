import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  ExpenseTable,
  ExpenseTableSkeleton,
} from "@/features/expenses/components/expense-table";
import { listExpensesByEmployee } from "@/features/expenses/service";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Minhas despesas · Reimburse" };

export default function ExpensesPage() {
  return (
    <>
      <PageHeader
        title="Minhas despesas"
        description="Tudo o que você gastou pela empresa, das mais recentes para as mais antigas."
        actions={
          <Link href="/expenses/new" className={buttonVariants()}>
            <PlusIcon />
            Nova despesa
          </Link>
        }
      />
      <Suspense fallback={<ExpenseTableSkeleton />}>
        <MyExpenses />
      </Suspense>
    </>
  );
}

async function MyExpenses() {
  const user = await requireUser();
  const expenses = await listExpensesByEmployee(user.id);
  return <ExpenseTable expenses={expenses} />;
}
