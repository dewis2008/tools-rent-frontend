import type { Metadata } from "next";
import { PackageOpen, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { ToolImage } from "@/components/tools/tool-image";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Tool } from "@/features/tools/api";
import { getVendorTools } from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: en.inventory.title };

type InventoryFilters = { page?: string; query?: string; status?: string };

const statuses: Array<{ label: string; value: Tool["status"] }> = [
  { label: en.inventory.active, value: "active" },
  { label: en.inventory.pending, value: "pending" },
  { label: en.inventory.inactive, value: "inactive" },
  { label: en.inventory.rejected, value: "rejected" },
];

const statusTones = {
  active: "good",
  inactive: "neutral",
  pending: "warning",
  rejected: "danger",
} as const;

export default async function VendorToolsPage({
  searchParams,
}: {
  searchParams: Promise<InventoryFilters>;
}) {
  const filters = await searchParams;
  const status = statuses.find(({ value }) => value === filters.status)?.value;
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await getVendorTools({
    page,
    pageSize: 20,
    query: filters.query,
    status,
  });
  const hasFilters = Boolean(filters.query || status);
  const createPageHref = (nextPage: number) => {
    const query = new URLSearchParams();

    if (filters.query) query.set("query", filters.query);
    if (status) query.set("status", status);
    query.set("page", String(nextPage));

    return `/vendor/tools?${query.toString()}`;
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.inventory.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.inventory.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {en.catalog.count(formatNumber(result.pagination.total))}
          </p>
          <Button render={<Link href="/vendor/tools/new" />}>
            <Plus data-icon="inline-start" /> {en.tool.form.createEyebrow}
          </Button>
        </div>
      </header>

      <form
        className="mt-5 grid gap-2 border border-charcoal/25 bg-bone-light p-2 sm:grid-cols-[minmax(16rem,1fr)_12rem_auto_auto]"
        method="get"
      >
        <label className="relative">
          <span className="sr-only">{en.inventory.searchLabel}</span>
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <input
            className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35"
            defaultValue={filters.query}
            name="query"
            placeholder={en.inventory.searchPlaceholder}
            type="search"
          />
        </label>
        <label className="relative">
          <span className="sr-only">{en.inventory.status}</span>
          <SlidersHorizontal className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <select
            className="h-9 w-full border border-charcoal/25 bg-bone pr-2 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35"
            defaultValue={status ?? ""}
            name="status"
          >
            <option value="">{en.inventory.allStatuses}</option>
            {statuses.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>
        <Button className="h-9" type="submit">{en.inventory.applyFilters}</Button>
        {hasFilters ? (
          <Button className="h-9" render={<Link href="/vendor/tools" />} variant="ghost">
            <X /> {en.inventory.clearFilters}
          </Button>
        ) : null}
      </form>

      <section aria-label="Vendor inventory" className="mt-4 overflow-x-auto border border-charcoal/25 bg-bone-light">
        {result.items.length > 0 ? (
          <table className="w-full min-w-[48rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-charcoal/25 bg-charcoal/[0.045]">
                <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{en.inventory.item}</th>
                <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{en.inventory.status}</th>
                <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{en.inventory.dayRate}</th>
                <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">{en.inventory.lastUpdated}</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((tool) => (
                <tr className="group/tool border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]" key={tool.id}>
                  <td className="p-2.5">
                    <div className="flex items-center gap-3">
                      <ToolImage className="h-16 w-24 shrink-0" imageId={tool.main_image?.id} name={tool.title} />
                      <div className="min-w-0">
                        <Link className="font-semibold hover:underline" href={`/vendor/tools/${tool.id}`}>
                          {tool.title}
                        </Link>
                        <p className="mt-1 max-w-md truncate text-xs text-muted-foreground">
                          {tool.description ?? en.inventory.assetId(tool.id)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge tone={statusTones[tool.status]}>
                      {statuses.find(({ value }) => value === tool.status)?.label}
                    </StatusBadge>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-sm font-semibold">
                    {formatCurrency(tool.price_per_day)}
                    <span className="ml-1 text-[10px] font-normal text-muted-foreground">{en.common.day}</span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-[10px] text-muted-foreground">
                    {formatDateTime(tool.updated_at) ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState
            icon={<PackageOpen className="size-6" />}
            title={hasFilters ? en.inventory.noFilterMatches : en.inventory.empty}
          />
        )}
      </section>

      <CatalogPagination createHref={createPageHref} pagination={result.pagination} />
    </main>
  );
}
