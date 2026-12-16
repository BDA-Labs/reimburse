import { ClipboardCheckIcon } from "lucide-react";

import { EmptyState, TableCard } from "@/components/table-card";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableHead, TableRow } from "@/components/ui/table";
import { CATEGORY_LABELS } from "@/features/expenses/labels";
import { formatIsoDate } from "@/lib/dates";
import { formatCents } from "@/lib/money";

import type { ApprovalQueueItemDto } from "../queue";

function TableFrame({ children }: { children: React.ReactNode }) {
  return (
    <TableCard
      head={
        <>
          <TableHead className="w-44 pl-4">Colaborador</TableHead>
          <TableHead className="w-32">Data</TableHead>
          <TableHead>Descrição</TableHead>
          <TableHead className="hidden w-36 sm:table-cell">Categoria</TableHead>
          <TableHead className="w-36 pr-4 text-right">Valor</TableHead>
        </>
      }
    >
      {children}
    </TableCard>
  );
}

export function ApprovalTable({ queue }: { queue: ApprovalQueueItemDto[] }) {
  if (queue.length === 0) {
    return (
      <EmptyState
        icon={ClipboardCheckIcon}
        title="Nada esperando aprovação"
        description="Quando um colaborador enviar uma despesa, ela aparece aqui."
      />
    );
  }

  return (
    <TableFrame>
      {queue.map((item) => (
        <TableRow key={item.id}>
          <TableCell className="max-w-0 truncate pl-4 font-medium">
            {item.employee.name}
          </TableCell>
          <TableCell className="text-muted-foreground tabular-nums">
            {formatIsoDate(item.incurredOn)}
          </TableCell>
          <TableCell className="max-w-0 truncate">{item.description}</TableCell>
          <TableCell className="hidden text-muted-foreground sm:table-cell">
            {CATEGORY_LABELS[item.category]}
          </TableCell>
          <TableCell className="pr-4 text-right font-medium tabular-nums">
            {formatCents(item.amountCents)}
          </TableCell>
        </TableRow>
      ))}
    </TableFrame>
  );
}

export function ApprovalTableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <TableFrame>
      {Array.from({ length: rows }, (_, index) => (
        <TableRow key={index} className="hover:bg-transparent">
          <TableCell className="pl-4">
            <Skeleton className="h-4 w-28" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell>
            <Skeleton className="h-4 w-48" />
          </TableCell>
          <TableCell className="hidden sm:table-cell">
            <Skeleton className="h-4 w-20" />
          </TableCell>
          <TableCell className="pr-4">
            <Skeleton className="ml-auto h-4 w-16" />
          </TableCell>
        </TableRow>
      ))}
    </TableFrame>
  );
}
