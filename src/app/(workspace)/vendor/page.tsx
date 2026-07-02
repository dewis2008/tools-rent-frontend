import type { Metadata } from "next";
import { ArrowRight, Boxes, CircleCheck, Clock3, Wrench } from "lucide-react";
import Link from "next/link";

import { ToolImage } from "@/components/tools/tool-image";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { getVendorDashboardData } from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: en.dashboard.title,
};

const statusLabels = {
  active: en.inventory.active,
  inactive: en.inventory.inactive,
  pending: en.inventory.pending,
  rejected: en.inventory.rejected,
};

const statusTones = {
  active: "good",
  inactive: "neutral",
  pending: "warning",
  rejected: "danger",
} as const;

export default async function VendorDashboardPage() {
  const { active, inactive, pending, recent, vendor } =
    await getVendorDashboardData();
  const recentAverage = recent.items.length
    ? recent.items.reduce((sum, tool) => sum + tool.price_per_day, 0) /
      recent.items.length
    : 0;
  const stats = [
    {
      icon: Boxes,
      label: en.dashboard.totalTools,
      value: formatNumber(recent.pagination.total),
    },
    {
      icon: CircleCheck,
      label: en.dashboard.availableNow,
      value: formatNumber(active.pagination.total),
    },
    {
      icon: Clock3,
      label: en.dashboard.pendingReview,
      value: formatNumber(pending.pagination.total),
    },
    {
      icon: Wrench,
      label: en.dashboard.inactiveTools,
      value: formatNumber(inactive.pagination.total),
    },
  ];

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.dashboard.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {vendor.business_name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {en.dashboard.title} · {formatCurrency(recentAverage)} average recent rate
          </p>
        </div>
        <StatusBadge tone="good">{en.dashboard.statusHealthy}</StatusBadge>
      </header>

      <section
        aria-label="Inventory metrics"
        className="mt-5 grid border-t border-l border-charcoal/25 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map(({ icon: Icon, label, value }) => (
          <article
            className="min-h-29 border-r border-b border-charcoal/25 bg-bone-light p-4"
            key={label}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {label}
              </p>
              <Icon className="size-4 text-forest" />
            </div>
            <p className="mt-5 text-2xl font-semibold tracking-[-0.04em]">{value}</p>
          </article>
        ))}
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="eyebrow text-muted-foreground">{en.dashboard.inventoryFeed}</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              {en.dashboard.recentInventory}
            </h2>
          </div>
          <Button render={<Link href="/vendor/tools" />} variant="outline">
            {en.dashboard.viewAll} <ArrowRight data-icon="inline-end" />
          </Button>
        </div>

        {recent.items.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {recent.items.map((tool) => (
              <article className="group/tool border border-charcoal/25 bg-bone-light" key={tool.id}>
                <ToolImage
                  className="aspect-[16/10] border-x-0 border-t-0"
                  imageId={tool.main_image?.id}
                  name={tool.title}
                />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 truncate text-sm font-semibold">{tool.title}</h3>
                    <StatusBadge tone={statusTones[tool.status]}>
                      {statusLabels[tool.status]}
                    </StatusBadge>
                  </div>
                  <div className="mt-4 flex items-end justify-between gap-3 border-t border-charcoal/15 pt-3">
                    <p className="font-mono text-sm font-semibold">
                      {formatCurrency(tool.price_per_day)}
                      <span className="text-[10px] font-normal text-muted-foreground">{en.common.day}</span>
                    </p>
                    <p className="font-mono text-[9px] text-muted-foreground">
                      {formatDateTime(tool.updated_at) ?? "—"}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-charcoal/30 bg-bone-light px-5 py-14 text-center text-sm text-muted-foreground">
            {en.inventory.empty}
          </div>
        )}
      </section>
    </main>
  );
}
