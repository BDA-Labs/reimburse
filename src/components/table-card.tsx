import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Table, TableBody, TableHeader, TableRow } from "@/components/ui/table";

/** Moldura das tabelas do app: borda, fundo do cartão e cabeçalho destacado. */
export function TableCard({
  head,
  children,
}: {
  /** As células `<TableHead>` do cabeçalho. */
  head: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-lg border bg-card">
      <Table>
        <TableHeader className="bg-muted/60">
          <TableRow className="hover:bg-transparent">{head}</TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}

/** O que aparece no lugar de uma tabela sem linhas. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed bg-card px-6 py-16 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-accent text-primary">
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
