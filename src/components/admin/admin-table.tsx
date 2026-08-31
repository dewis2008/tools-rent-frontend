import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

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
      className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs"
    >
      {hasItems ? (
        <div className="overflow-x-auto">
          <div style={{ minWidth }}>{children}</div>
        </div>
      ) : (
        <div className="py-12">
          <EmptyState
            description={emptyDescription}
            icon={<Inbox className="size-8 text-gray-400" />}
            title={emptyTitle}
          />
        </div>
      )}
    </section>
  );
}

export const adminTableHeadClass =
  "px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-600 bg-gray-50/80 border-b border-gray-200 select-none";

export const adminTableCellClass = "px-4 py-4 text-sm text-gray-700 align-middle";

