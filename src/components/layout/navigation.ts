import {
  ClipboardCheckIcon,
  PlusIcon,
  ReceiptTextIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react";

import type { Role } from "@/generated/prisma/enums";
import { hasRole } from "@/lib/roles";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Papéis que veem o item. Sem `roles`, o item aparece para todo mundo. */
  roles?: Role[];
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

// Fonte única da sidebar e do breadcrumb: novas páginas entram aqui.
// Esconder um item não protege a página: ela ainda precisa chamar requireRole().
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Despesas",
    items: [
      { title: "Minhas despesas", href: "/expenses", icon: ReceiptTextIcon },
      { title: "Nova despesa", href: "/expenses/new", icon: PlusIcon },
    ],
  },
  {
    title: "Gestão",
    items: [
      {
        title: "Aprovações",
        href: "/approvals",
        icon: ClipboardCheckIcon,
        roles: ["MANAGER"],
      },
    ],
  },
  {
    title: "Financeiro",
    items: [
      {
        title: "Pagamentos",
        href: "/payouts",
        icon: WalletIcon,
        roles: ["FINANCE"],
      },
    ],
  },
];

/**
 * Mantém só os itens que o papel pode ver e remove as seções que ficaram vazias.
 * Sem papel (usuário ainda carregando), mostra só os itens abertos a todos.
 */
export function filterNavByRole(
  sections: NavSection[],
  role: Role | null,
): NavSection[] {
  const user = role ? { role } : null;
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.roles || hasRole(user, item.roles),
      ),
    }))
    .filter((section) => section.items.length > 0);
}

export function findNavLocation(pathname: string) {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((entry) => entry.href === pathname);
    if (item) return { section, item };
  }
  return null;
}
