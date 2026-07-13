import type { ReactNode } from "react";

import { EmptyState } from "@/components/ui/empty-state";

export function AdminTable({
  children,
  emptyDescription,
  emptyTitle = "No results found",
  hasItems,
  label,
  minWidth = "58rem",
}: {
  children: ReactNode;
  emptyDescription?: string;
  emptyTitle?: string;
  hasItems: boolean;
  label: string;
  minWidth?: string;
}) {
  return (
    <section
      aria-label={label}
      className="mt-4 overflow-x-auto border border-charcoal/25 bg-bone-light"
    >
      {hasItems ? (
        <div style={{ minWidth }}>{children}</div>
      ) : (
        <EmptyState description={emptyDescription} title={emptyTitle} />
      )}
    </section>
  );
}

export const adminTableHeadClass =
  "px-3 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground";

export const adminTableCellClass = "px-3 py-3 align-top";
