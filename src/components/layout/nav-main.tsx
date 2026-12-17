"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

import type { Role } from "@/generated/prisma/enums";

import { NAV_SECTIONS, filterNavByRole } from "./navigation";

// Recebe só o papel (vindo do servidor) e filtra a lista aqui: os ícones são
// componentes e não podem ser enviados do servidor para um Client Component.
export function NavMain({ role }: { role: Role | null }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return filterNavByRole(NAV_SECTIONS, role).map((section) => (
    <SidebarGroup key={section.title}>
      <SidebarGroupLabel className="text-sidebar-foreground/55">
        {section.title}
      </SidebarGroupLabel>
      <SidebarMenu>
        {section.items.map((item) => (
          <SidebarMenuItem key={item.href}>
            <SidebarMenuButton
              render={<Link href={item.href} />}
              isActive={pathname === item.href}
              tooltip={item.title}
              // No celular a sidebar é uma gaveta: fecha assim que uma página é escolhida.
              onClick={() => setOpenMobile(false)}
            >
              <item.icon />
              <span>{item.title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  ));
}
