import { PlusIcon, ReceiptTextIcon, type LucideIcon } from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

// Fonte única da sidebar e do breadcrumb: novas páginas entram aqui.
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Despesas",
    items: [
      { title: "Minhas despesas", href: "/expenses", icon: ReceiptTextIcon },
      { title: "Nova despesa", href: "/expenses/new", icon: PlusIcon },
    ],
  },
];

export function findNavLocation(pathname: string) {
  for (const section of NAV_SECTIONS) {
    const item = section.items.find((entry) => entry.href === pathname);
    if (item) return { section, item };
  }
  return null;
}
