import type { Metadata } from "next";
import { ArrowLeft, PencilLine } from "lucide-react";
import Link from "next/link";

import { ToolForm } from "@/app/(workspace)/vendor/tools/new/tool-form";
import { DeleteToolButton } from "@/app/(workspace)/vendor/tools/[id]/delete-tool-button";
import { ImageGallery } from "@/app/(workspace)/vendor/tools/[id]/image-gallery";
import { StatusBadge } from "@/components/ui/status-badge";
import { listCategories } from "@/features/categories/api";
import type { Tool } from "@/features/tools/api";
import { getVendorTool } from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: en.tool.form.editTitle };

const statusConfig: Record<
  Tool["status"],
  { help: string; label: string; tone: "danger" | "good" | "neutral" | "warning" }
> = {
  active: { help: en.tool.status.activeHelp, label: en.tool.status.active, tone: "good" },
  inactive: { help: en.tool.status.inactiveHelp, label: en.tool.status.inactive, tone: "neutral" },
  pending: { help: en.tool.status.pendingHelp, label: en.tool.status.pending, tone: "warning" },
  rejected: { help: en.tool.status.rejectedHelp, label: en.tool.status.rejected, tone: "danger" },
};

export default async function VendorToolDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { tool } = await getVendorTool(id);
  const categories = await listCategories();
  const status = statusConfig[tool.status];

  const defaultValues = {
    address: tool.address ?? "",
    category_id: tool.category_id,
    city: tool.city,
    map_latitude: tool.map_latitude === null ? "" : String(tool.map_latitude ?? ""),
    map_longitude: tool.map_longitude === null ? "" : String(tool.map_longitude ?? ""),
    deposit_amount: String(tool.deposit_amount),
    description: tool.description ?? "",
    price_per_day: String(tool.price_per_day),
    title: tool.title,
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link
        className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal"
        href="/vendor/tools"
      >
        <ArrowLeft className="size-3.5" /> {en.navigation.inventory}
      </Link>

      <header className="mt-5 flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.tool.form.editEyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {tool.title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {en.inventory.assetId(tool.id)} · {formatDateTime(tool.updated_at) ?? "—"}
          </p>
        </div>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </header>

      <section
        className="mt-5 flex items-start gap-3 border border-charcoal/25 bg-bone-light p-4"
        aria-label={en.tool.status.label}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {en.tool.status.label}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {status.help}
          </p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {en.tool.form.editBody}
          </p>
        </div>
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-6">
          <section className="border border-charcoal/25 bg-bone-light">
            <div className="flex items-center gap-2 border-b border-charcoal/20 bg-charcoal px-4 py-3 text-bone">
              <PencilLine className="size-4 text-amber" />
              <h2 className="text-sm font-semibold">{en.tool.form.editTitle}</h2>
            </div>
            <div className="p-4 sm:p-5">
              <ToolForm
                categories={categories}
                defaultValues={defaultValues}
                mode="edit"
                toolId={String(tool.id)}
              />
            </div>
          </section>

          <ImageGallery
            images={tool.images ?? []}
            toolId={String(tool.id)}
            toolTitle={tool.title}
          />
        </div>

        <aside className="space-y-5">
          <section className="border border-charcoal/25 bg-bone-light">
            <div className="border-b border-charcoal/20 px-4 py-3">
              <h2 className="text-sm font-semibold">{en.tool.dayRate}</h2>
            </div>
            <dl className="space-y-3 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{en.tool.dayRate}</dt>
                <dd className="font-mono font-semibold">
                  {formatCurrency(tool.price_per_day)}
                  <span className="ml-1 text-[10px] font-normal text-muted-foreground">{en.common.day}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{en.tool.deposit}</dt>
                <dd className="font-mono">{formatCurrency(tool.deposit_amount)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-charcoal/20 pt-3">
                <dt className="text-muted-foreground">{en.tool.category}</dt>
                <dd>{tool.category?.name ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{en.tool.city}</dt>
                <dd>{tool.city}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-destructive/30 bg-bone-light p-4">
            <h2 className="text-sm font-semibold text-destructive">
              {en.tool.form.delete}
            </h2>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {en.tool.form.deleteDisabled}
            </p>
            <div className="mt-3">
              <DeleteToolButton toolId={String(tool.id)} />
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
