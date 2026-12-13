import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatIsoDate } from "@/lib/dates";
import { formatCents } from "@/lib/money";

import { CATEGORY_LABELS } from "../labels";
import type { ExpenseDto } from "../service";
import { ExpenseStatusBadge } from "./expense-status-badge";

export function ExpenseTable({ expenses }: { expenses: ExpenseDto[] }) {
  if (expenses.length === 0) {
    return (
      <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
        You have no expenses yet.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Date</TableHead>
          <TableHead>Description</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((expense) => (
          <TableRow key={expense.id}>
            <TableCell>{formatIsoDate(expense.incurredOn)}</TableCell>
            <TableCell>{expense.description}</TableCell>
            <TableCell>{CATEGORY_LABELS[expense.category]}</TableCell>
            <TableCell className="text-right tabular-nums">
              {formatCents(expense.amountCents)}
            </TableCell>
            <TableCell>
              <ExpenseStatusBadge status={expense.status} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
