import { requireUser } from "@/server/session";

import { SignOutButton } from "./sign-out-button";

const ROLE_LABELS = {
  EMPLOYEE: "Employee",
  MANAGER: "Manager",
  FINANCE: "Finance",
} as const;

export async function UserMenu() {
  const user = await requireUser();

  return (
    <div className="flex items-center gap-3 text-sm">
      <span>
        {user.name}{" "}
        <span className="text-muted-foreground">
          · {ROLE_LABELS[user.role]}
        </span>
      </span>
      <SignOutButton />
    </div>
  );
}
