import { ReceiptTextIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground",
        className,
      )}
    >
      <ReceiptTextIcon className="size-4" />
    </span>
  );
}
