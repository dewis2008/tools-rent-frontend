import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";
import { formatNumber } from "@/lib/format";
import type { Pagination } from "@/types/api";

export function CatalogPagination({
  createHref,
  pagination,
}: {
  createHref: (page: number) => string;
  pagination: Pagination;
}) {
  if (pagination.lastPage <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Catalog pagination"
      className="mt-8 flex items-center justify-between border-t border-charcoal/25 pt-4"
    >
      {pagination.currentPage > 1 ? (
        <Button
          render={<Link href={createHref(pagination.currentPage - 1)} />}
          variant="outline"
        >
          <ArrowLeft data-icon="inline-start" /> {en.catalog.previous}
        </Button>
      ) : (
        <span />
      )}
      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        {en.catalog.resultPage(
          formatNumber(pagination.currentPage),
          formatNumber(pagination.lastPage),
        )}
      </p>
      {pagination.currentPage < pagination.lastPage ? (
        <Button
          render={<Link href={createHref(pagination.currentPage + 1)} />}
          variant="outline"
        >
          {en.catalog.next} <ArrowRight data-icon="inline-end" />
        </Button>
      ) : (
        <span />
      )}
    </nav>
  );
}
