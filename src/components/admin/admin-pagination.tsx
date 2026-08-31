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
      className="mt-6 flex items-center justify-between rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs"
    >
      {pagination.currentPage > 1 ? (
        <Button
          className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
          render={<Link href={createHref(pagination.currentPage - 1)} />}
          variant="outline"
        >
          <ArrowLeft data-icon="inline-start" className="size-3.5" /> Previous
        </Button>
      ) : (
        <span />
      )}
      <p className="rounded-md bg-gray-50 px-3 py-1 text-xs font-semibold text-gray-700 ring-1 ring-gray-200">
        Page {formatNumber(pagination.currentPage)} of {formatNumber(pagination.lastPage)}
      </p>
      {pagination.currentPage < pagination.lastPage ? (
        <Button
          className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
          render={<Link href={createHref(pagination.currentPage + 1)} />}
          variant="outline"
        >
          Next <ArrowRight data-icon="inline-end" className="size-3.5" />
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}

