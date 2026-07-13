import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function AdminFilterBar({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <form
      className={cn(
        "mt-5 grid gap-2 border border-charcoal/25 bg-bone-light p-2",
        className,
      )}
      method="get"
    >
      {children}
    </form>
  );
}
