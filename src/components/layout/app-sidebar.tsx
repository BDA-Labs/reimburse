import Link from "next/link";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

import { BrandMark } from "./brand";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/expenses" />}
              className="hover:bg-transparent active:bg-transparent"
            >
              <BrandMark />
              <span className="flex flex-col leading-tight">
                <span className="font-semibold">Reimburse</span>
                <span className="text-xs text-sidebar-foreground/60">
                  Reembolso de despesas
                </span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarFooter>
        {/* O usuário logado é lido a cada requisição, então ele chega por streaming atrás de um Suspense. */}
        <Suspense fallback={<NavUserSkeleton />}>
          <NavUser />
        </Suspense>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

// Não usamos o SidebarMenuSkeleton: a largura aleatória dele quebra o prerender.
function NavUserSkeleton() {
  return (
    <div className="flex h-12 items-center gap-2 p-2">
      <Skeleton className="size-8 rounded-md bg-sidebar-accent" />
      <Skeleton className="h-4 flex-1 bg-sidebar-accent" />
    </div>
  );
}
