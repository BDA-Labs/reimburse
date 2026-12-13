import type { ComponentProps } from "react";

import { Badge } from "@/components/ui/badge";
import type { ExpenseStatus } from "@/generated/prisma/enums";

import { STATUS_LABELS } from "../labels";

const STATUS_VARIANTS: Record<
  ExpenseStatus,
  ComponentProps<typeof Badge>["variant"]
> = {
  DRAFT: "outline",
  SUBMITTED: "secondary",
  APPROVED: "default",
  REJECTED: "destructive",
  PAID: "default",
};

export function ExpenseStatusBadge({ status }: { status: ExpenseStatus }) {
  return (
    <Badge variant={STATUS_VARIANTS[status]}>{STATUS_LABELS[status]}</Badge>
  );
}
