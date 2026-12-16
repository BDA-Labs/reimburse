import { ReceiptTextIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState, TableCard } from "@/components/table-card";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import type { ExpenseStatus } from "@/generated/prisma/enums";
import { formatIsoDate } from "@/lib/dates";
import { formatCents } from "@/lib/money";

import { CATEGORY_LABELS, STATUS_EMPTY_STATES } from "../labels";
import type { ExpenseDto } from "../service";
import { canTransition } from "../status-transitions";
import { ExpenseStatusBadge } from "./expense-status-badge";
import { SubmitExpenseButton } from "./submit-expense-button";

function TableFrame({ children }: { children: React.ReactNode }) {
  return (
    <TableCard
      head={
        <>
          <TableHead className="w-32 pl-4">Data</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead className="hidden w-36 sm:table-cell">Categoria</TableHead>
          <TableHead className="w-36 text-right">Valor</TableHead>
          <TableHead className="w-32">Status</TableHead>
          <TableHead className="w-28 pr-4">
            <span className="sr-only">Ações</span>
          </TableHead>
        </>
      }
    >
      {children}
    </TableCard>
  );
}

function ExpenseEmptyState({ status }: { status?: ExpenseStatus }) {
  // Com filtro, o estado vazio explica o filtro. Sem filtro, convida a cadastrar
  // a primeira despesa.
  if (status) {
    return (
      <EmptyState icon={ReceiptTextIcon} {...STATUS_EMPTY_STATES[status]} />
    );
  }

  return (
    <EmptyState
      icon={ReceiptTextIcon}
      title="Nenhuma despesa ainda"
      description="Cadastre uma despesa para começar um pedido de reembolso."
      action={
        <Link
          href="/expenses/new"
          className={buttonVariants({ size: "sm", className: "mt-2" })}
        >
          Nova despesa
        </Link>
      }
    />
  );
}

export function ExpenseTable({
  expenses,
  status,
}: {
  expenses: ExpenseDto[];
  /** Filtro ativo, para o estado vazio combinar com ele. */
  status?: ExpenseStatus;
}) {
  if (expenses.length === 0) {
    return <ExpenseEmptyState status={status} />;
  }

  return (
    <TableFrame>
      {expenses.map((expense) => (
        <TableRow key={expense.id}>
          <TableCell className="pl-4 text-muted-foreground tabular-nums">
            {formatIsoDate(expense.incurredOn)}
          </TableCell>
          <TableCell className="max-w-0 truncate font-medium">
            {expense.description}
          </TableCell>
          <TableCell className="hidden text-muted-foreground sm:table-cell">
            {CATEGORY_LABELS[expense.category]}
          </TableCell>
          <TableCell className="text-right font-medium tabular-nums">
            {formatCents(expense.amountCents)}
          </TableCell>
          <TableCell>
            <ExpenseStatusBadge status={expense.status} />
          </TableCell>
          <TableCell className="pr-4 text-right">
            {canTransition(expense.status, "SUBMITTED") && (
              <SubmitExpenseButton expenseId={expense.id} />
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableFrame>
  );
}

export function ExpenseTableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <TableFrame>
      {Array.from({ length: rows }, (_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          <TableCell className="pl-4">
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-48" />
          </TableCell>
          <TableCell className="hidden sm:table-cell">
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="ml-auto h-4 w-16" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-5 w-16 rounded-full" />
          </TableCell>
          <TableCell className="pr-4" />
        </TableRow>
      ))}
    </TableFrame>
  );
}
