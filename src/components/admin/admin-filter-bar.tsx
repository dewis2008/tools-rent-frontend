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
        "mt-6 grid gap-2.5 rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs items-center",
        className
      )}
      method="get"
    >
      {children}
    </form>
  );
}

