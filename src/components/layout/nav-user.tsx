import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar";
import { requireUser } from "@/server/session";

import { UserDropdown } from "./user-dropdown";

export async function NavUser() {
  const user = await requireUser();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <UserDropdown user={user} />
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
