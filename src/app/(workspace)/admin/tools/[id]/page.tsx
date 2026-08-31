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
  try {
    tool = await getTool(id, "required");
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div>
        <Link
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
          href="/admin/tools"
        >
          <ArrowLeft className="size-3.5" /> Back to Tools
        </Link>
      </div>
      <div className="mt-4">
        <AdminPageHeader
          actions={<ToolModerationControls tool={tool} />}
          description={`${tool.category?.name ?? "Uncategorized"} · ${tool.city}`}
          eyebrow="Listing Record"
          title={tool.title}
        />
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="space-y-6">
          <AdminDetailSection title="Listing description">
            <div className="p-5 text-sm leading-relaxed text-gray-700">
              {tool.description ?? "No description supplied."}
            </div>
          </AdminDetailSection>
          <AdminDetailSection title="Image gallery">
            <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-3">
              {tool.images.length > 0 ? (
                tool.images.map((image) => (
                  <ToolImage
                    className="aspect-square rounded-lg border border-gray-200 object-cover shadow-2xs"
                    imageId={image.id}
                    key={image.id}
                    name={tool.title}
                  />
                ))
              ) : (
                <p className="col-span-full text-sm text-gray-400">No images have been added.</p>
              )}
            </div>
          </AdminDetailSection>
        </div>
        <div className="space-y-6">
          <AdminDetailSection title="Listing metadata">
            <AdminDefinitionList
              items={[
                { label: "Moderation status", value: <AdminStatusBadge status={tool.status} /> },
                { label: "Vendor", value: tool.vendor?.business_name ?? `Vendor #${tool.vendor_id}` },
                { label: "Category", value: tool.category?.name ?? `Category #${tool.category_id}` },
                { label: "Location", value: tool.city },
                { label: "Pickup address", value: tool.address ?? "Address protected" },
                { label: "Created date", value: formatDateTime(tool.created_at) ?? "—" },
                { label: "Last updated", value: formatDateTime(tool.updated_at) ?? "—" },
                { label: "Listing ID", value: <span className="font-mono text-xs text-gray-500">#{tool.id}</span> },
              ]}
            />
          </AdminDetailSection>
          <AdminDetailSection title="Commercial terms">
            <AdminDefinitionList
              items={[
                { label: "Day rate", value: <span className="text-base font-bold text-gray-950">{formatCurrency(tool.price_per_day)}</span> },
                { label: "Refundable deposit", value: <span className="font-bold text-gray-900">{formatCurrency(tool.deposit_amount)}</span> },
              ]}
            />
          </AdminDetailSection>
        </div>
      </div>
    </main>
  );
}

