import type { Metadata } from "next";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { ToolImage } from "@/components/tools/tool-image";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { getWorkspaceTools } from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: en.inventory.title,
};

type InventoryFilters = {
  q?: string;
  status?: string;
};

export default async function ToolsPage({
  searchParams,
}: {
  searchParams: Promise<InventoryFilters>;
}) {
  const [tools, filters] = await Promise.all([
    getWorkspaceTools(),
    searchParams,
  ]);
  const query = filters.q?.trim().toLocaleLowerCase("en") ?? "";
  const status = filters.status ?? "all";
  const filteredTools = tools.filter((tool) => {
    const matchesQuery =
      !query ||
      tool.name.toLocaleLowerCase("en").includes(query) ||
      tool.description?.toLocaleLowerCase("en").includes(query);
    const matchesStatus =
      status === "all" ||
      (status === "available" && tool.is_available) ||
      (status === "service" && !tool.is_available);

    return matchesQuery && matchesStatus;
  });
  const hasFilters = Boolean(query || status !== "all");

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.inventory.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.inventory.title}
          </h1>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {en.inventory.itemCount(
            formatNumber(filteredTools.length),
            formatNumber(tools.length),
          )}
        </p>
      </header>

      <form
        className="mt-5 grid gap-2 border border-charcoal/25 bg-bone-light p-2 sm:grid-cols-[minmax(16rem,1fr)_11rem_auto_auto]"
        method="get"
      >
        <label className="relative">
          <span className="sr-only">{en.inventory.searchLabel}</span>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <input
            className="h-9 w-full border border-charcoal/25 bg-bone py-1 pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35"
            defaultValue={filters.q}
            name="q"
            placeholder={en.inventory.searchPlaceholder}
            type="search"
          />
        </label>
        <label className="relative">
          <span className="sr-only">{en.inventory.status}</span>
          <SlidersHorizontal className="pointer-events-none absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <select
            className="h-9 w-full appearance-none border border-charcoal/25 bg-bone pr-7 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35"
            defaultValue={status}
            name="status"
          >
            <option value="all">{en.inventory.allStatuses}</option>
            <option value="available">{en.inventory.available}</option>
            <option value="service">{en.inventory.unavailable}</option>
          </select>
        </label>
        <Button className="h-9" type="submit">
          {en.inventory.applyFilters}
        </Button>
        {hasFilters ? (
          <Button
            aria-label={en.inventory.clearFilters}
            className="h-9"
            render={<Link href="/tools" />}
            variant="ghost"
          >
            <X /> {en.inventory.clearFilters}
          </Button>
        ) : null}
      </form>

      <section
        aria-label="Tool inventory"
        className="mt-4 overflow-x-auto border border-charcoal/25 bg-bone-light"
      >
        {filteredTools.length > 0 ? (
          <table className="w-full min-w-[48rem] border-collapse text-left">
            <thead>
              <tr className="border-b border-charcoal/25 bg-charcoal/[0.045]">
                <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  {en.inventory.item}
                </th>
                <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  {en.inventory.status}
                </th>
                <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  {en.inventory.dayRate}
                </th>
                <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                  {en.inventory.lastUpdated}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTools.map((tool) => (
                <tr
                  className="group/tool border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]"
                  key={tool.id}
                >
                  <td className="p-2.5">
                    <div className="flex items-center gap-3">
                      <ToolImage
                        className="h-16 w-24 shrink-0"
                        name={tool.name}
                        toolId={tool.id}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold">{tool.name}</p>
                        <p className="mt-1 max-w-md truncate text-xs text-muted-foreground">
                          {tool.description ?? en.inventory.assetId(tool.id)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <StatusBadge active={tool.is_available}>
                      {tool.is_available
                        ? en.inventory.available
                        : en.inventory.unavailable}
                    </StatusBadge>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-sm font-semibold">
                    {formatCurrency(tool.daily_rate)}
                    <span className="ml-1 text-[10px] font-normal text-muted-foreground">
                      {en.common.day}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-[10px] text-muted-foreground">
                    {formatDateTime(tool.updated_at) ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              {hasFilters
                ? en.inventory.noFilterMatches
                : en.inventory.empty}
            </p>
            {hasFilters ? (
              <Button
                className="mt-4"
                render={<Link href="/tools" />}
                variant="outline"
              >
                {en.inventory.clearFilters}
              </Button>
            ) : null}
          </div>
        )}
      </section>
    </main>
  );
}
