import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatNumber } from "@/lib/format";
import type { Pagination } from "@/types/api";

export function AdminPagination({
  filters,
  pagination,
  pathname,
}: {
  filters: Record<string, string | undefined>;
  pagination: Pagination;
  pathname: string;
}) {
  if (pagination.lastPage <= 1) return null;

  const createHref = (page: number) => {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
      if (value && key !== "page") query.set(key, value);
    }

    query.set("page", String(page));

    return `${pathname}?${query.toString()}`;
  };

  return (
    <nav
      aria-label="Admin pagination"
      className="mt-5 flex items-center justify-between border-t border-charcoal/25 pt-4"
    >
      {pagination.currentPage > 1 ? (
        <Button
          render={<Link href={createHref(pagination.currentPage - 1)} />}
          variant="outline"
        >
          <ArrowLeft data-icon="inline-start" /> Previous
        </Button>
      ) : (
        <span />
      )}
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        Page {formatNumber(pagination.currentPage)} of {formatNumber(pagination.lastPage)}
      </p>
      {pagination.currentPage < pagination.lastPage ? (
        <Button
          render={<Link href={createHref(pagination.currentPage + 1)} />}
          variant="outline"
        >
          Next <ArrowRight data-icon="inline-end" />
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}
