import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  ExpenseStatusTabs,
  ExpenseStatusTabsFallback,
} from "@/features/expenses/components/expense-status-tabs";
import {
  ExpenseTable,
  ExpenseTableSkeleton,
} from "@/features/expenses/components/expense-table";
import { statusFilterFromSearchParams } from "@/features/expenses/schema";
import { listExpensesByEmployee } from "@/features/expenses/service";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Minhas despesas · Reimburse" };

type SearchParams = PageProps<"/expenses">["searchParams"];

export default function ExpensesPage({ searchParams }: PageProps<"/expenses">) {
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
      {/* searchParams só existe na hora da requisição: com Cache Components,
          quem o lê precisa ficar dentro de um <Suspense>. */}
      <Suspense fallback={<ExpenseStatusTabsFallback />}>
        <StatusTabs searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<ExpenseTableSkeleton />}>
        <MyExpenses searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StatusTabs({ searchParams }: { searchParams: SearchParams }) {
  const status = statusFilterFromSearchParams(await searchParams);
  return <ExpenseStatusTabs active={status} />;
}

async function MyExpenses({ searchParams }: { searchParams: SearchParams }) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const status = statusFilterFromSearchParams(params);
  const expenses = await listExpensesByEmployee(user.id, { status });
  return <ExpenseTable expenses={expenses} status={status} />;
}
