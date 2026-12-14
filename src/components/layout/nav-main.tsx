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

import { NAV_SECTIONS } from "./navigation";

export function NavMain() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return NAV_SECTIONS.map((section) => (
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
