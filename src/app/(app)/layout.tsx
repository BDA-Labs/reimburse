import Link from "next/link";
import { Suspense } from "react";

import { UserMenu } from "@/components/layout/user-menu";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-6 px-6">
          <Link href="/expenses" className="font-semibold">
            Reimburse
          </Link>
          <nav className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/expenses" className="hover:text-foreground">
              My expenses
            </Link>
          </nav>
          <div className="ml-auto">
            {/* Reading the session is per request, so it streams in behind a boundary. */}
            <Suspense fallback={null}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        {children}
      </main>
    </div>
  );
}
