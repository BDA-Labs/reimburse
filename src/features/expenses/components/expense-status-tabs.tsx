import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { ExpenseStatus } from "@/generated/prisma/enums";

import { STATUS_LABELS } from "../labels";

// "Todas" primeiro, depois os status na ordem do fluxo (a mesma do enum).
const TABS = [
  { status: undefined, label: "Todas" },
  ...Object.values(ExpenseStatus).map((status) => ({
    status,
    label: STATUS_LABELS[status],
  })),
];

/**
 * Abas de filtro da lista de despesas. Cada aba é um link, para o filtro ficar
 * na URL: sobrevive a um reload e pode ser compartilhado.
 */
export function ExpenseStatusTabs({ active }: { active?: ExpenseStatus }) {
  return <TabList isActive={(status) => status === active} />;
}

/**
 * As mesmas abas enquanto a URL ainda não foi lida, sem nenhuma destacada:
 * destacar "Todas" faria a aba piscar quando o filtro for outro.
 */
export function ExpenseStatusTabsFallback() {
  return <TabList isActive={() => false} />;
}

function TabList({
  isActive: isTabActive,
}: {
  isActive: (status: ExpenseStatus | undefined) => boolean;
}) {
  return (
    <nav aria-label="Filtrar por status" className="flex flex-wrap gap-1">
      {TABS.map(({ status, label }) => {
        const isActive = isTabActive(status);
        return (
          <Link
            key={label}
            href={status ? `/expenses?status=${status}` : "/expenses"}
            aria-current={isActive ? "page" : undefined}
            className={buttonVariants({
              variant: isActive ? "secondary" : "ghost",
              size: "sm",
              className: isActive ? undefined : "text-muted-foreground",
            })}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
