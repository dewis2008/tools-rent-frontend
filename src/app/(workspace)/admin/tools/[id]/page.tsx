import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ToolModerationControls } from "@/app/(workspace)/admin/tools/tool-moderation-controls";
import { AdminDefinitionList, AdminDetailSection } from "@/components/admin/admin-detail-section";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { ToolImage } from "@/components/tools/tool-image";
import { getTool } from "@/features/tools/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { isMissingResourceError } from "@/lib/server/laravel";

export const dynamic = "force-dynamic";

export default async function AdminToolDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let tool;
  try { tool = await getTool(id, "required"); } catch (error) { if (isMissingResourceError(error)) notFound(); throw error; }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/admin/tools"><ArrowLeft className="size-3.5" /> Tools</Link>
      <div className="mt-5"><AdminPageHeader actions={<ToolModerationControls tool={tool} />} description={`${tool.category?.name ?? "Uncategorized"} · ${tool.city}`} eyebrow="Listing record" title={tool.title} /></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <AdminDetailSection title="Listing description"><div className="p-4 text-sm leading-6 text-muted-foreground">{tool.description ?? "No description supplied."}</div></AdminDetailSection>
          <AdminDetailSection title="Images"><div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3">{tool.images.length > 0 ? tool.images.map((image) => <ToolImage className="aspect-square" imageId={image.id} key={image.id} name={tool.title} />) : <p className="col-span-full text-sm text-muted-foreground">No images have been added.</p>}</div></AdminDetailSection>
        </div>
        <div className="space-y-5">
          <AdminDetailSection title="Listing metadata"><AdminDefinitionList items={[
            { label: "Moderation status", value: <AdminStatusBadge status={tool.status} /> },
            { label: "Vendor", value: tool.vendor?.business_name ?? `Vendor #${tool.vendor_id}` },
            { label: "Category", value: tool.category?.name ?? `Category #${tool.category_id}` },
            { label: "Location", value: tool.city },
            { label: "Pickup address", value: tool.address ?? "—" },
            { label: "Created", value: formatDateTime(tool.created_at) ?? "—" },
            { label: "Last updated", value: formatDateTime(tool.updated_at) ?? "—" },
          ]} /></AdminDetailSection>
          <AdminDetailSection title="Commercial terms"><AdminDefinitionList items={[
            { label: "Day rate", value: formatCurrency(tool.price_per_day) },
            { label: "Refundable deposit", value: formatCurrency(tool.deposit_amount) },
          ]} /></AdminDetailSection>
        </div>
      </div>
    </main>
  );
}
