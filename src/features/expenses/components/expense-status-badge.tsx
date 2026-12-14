import type { ExpenseStatus } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";

import { STATUS_LABELS } from "../labels";

// Cada status tem sua cor, para dar para bater o olho numa lista longa.
const STATUS_STYLES: Record<ExpenseStatus, string> = {
  DRAFT: "bg-muted text-muted-foreground before:bg-muted-foreground/60",
  SUBMITTED: "bg-amber-50 text-amber-800 before:bg-amber-500",
  APPROVED: "bg-sky-50 text-sky-800 before:bg-sky-500",
  REJECTED: "bg-red-50 text-red-800 before:bg-red-500",
  PAID: "bg-emerald-50 text-emerald-800 before:bg-emerald-600",
};

export function ExpenseStatusBadge({ status }: { status: ExpenseStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap before:size-1.5 before:rounded-full",
        STATUS_STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
