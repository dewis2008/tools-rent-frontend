import type { Metadata } from "next";
import { Search, X } from "lucide-react";
import Link from "next/link";

import { ToolModerationControls } from "@/app/(workspace)/admin/tools/tool-moderation-controls";
import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AdminTable, adminTableCellClass, adminTableHeadClass } from "@/components/admin/admin-table";
import { ToolImage } from "@/components/tools/tool-image";
import { Button } from "@/components/ui/button";
import { listCategories } from "@/features/categories/api";
import type { Tool } from "@/features/tools/api";
import { listTools } from "@/features/tools/api";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tools | Platform administration" };

type ToolFilters = { category?: string; page?: string; query?: string; status?: string; vendor_id?: string };
const statuses: Tool["status"][] = ["pending", "active", "inactive", "rejected"];

export default async function AdminToolsPage({ searchParams }: { searchParams: Promise<ToolFilters> }) {
  const filters = await searchParams;
  const status = filters.status === "all" ? undefined : statuses.find((value) => value === filters.status) ?? "pending";
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const [result, categories] = await Promise.all([
    listTools({ category: filters.category, page, pageSize: 20, query: filters.query, status, vendorId: filters.vendor_id }, "required"),
    listCategories(),
  ]);
  const hasFilters = Boolean(filters.category || filters.query || filters.vendor_id || filters.status === "all" || filters.status === "active" || filters.status === "inactive" || filters.status === "rejected");

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <AdminPageHeader count={`${formatNumber(result.pagination.total)} listings`} description="Review the pending queue, then manage live, inactive, and rejected listings." eyebrow="Listing moderation" title="Tools" />
      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(15rem,1fr)_10rem_11rem_10rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1"><span className="sr-only">Search listings</span><Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" /><input className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.query} name="query" placeholder="Listing, vendor, or city" type="search" /></label>
        <label><span className="sr-only">Listing state</span><select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.status ?? "pending"} name="status"><option value="pending">Pending review</option><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="rejected">Rejected</option></select></label>
        <label><span className="sr-only">Category</span><select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.category ?? ""} name="category"><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label><span className="sr-only">Vendor ID</span><input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.vendor_id} name="vendor_id" placeholder="Vendor ID" /></label>
        <Button className="h-9" type="submit">Apply</Button>
        {hasFilters ? <Button className="h-9" render={<Link href="/admin/tools" />} variant="ghost"><X /> Reset queue</Button> : null}
      </AdminFilterBar>
      <AdminTable emptyDescription="No listings match the current moderation queue." hasItems={result.items.length > 0} label="Tool listings" minWidth="75rem">
        <table className="w-full border-collapse text-left"><thead><tr className="border-b border-charcoal/25 bg-charcoal/[0.045]"><th className={adminTableHeadClass}>Listing</th><th className={adminTableHeadClass}>Vendor / category</th><th className={adminTableHeadClass}>Location</th><th className={`${adminTableHeadClass} text-right`}>Rate / deposit</th><th className={adminTableHeadClass}>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>{result.items.map((tool) => <tr className="border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]" key={tool.id}>
            <td className={adminTableCellClass}><div className="flex gap-3"><ToolImage className="size-14 shrink-0" imageId={tool.main_image?.id} name={tool.title} /><div><p className="text-sm font-semibold">{tool.title}</p><p className="mt-1 line-clamp-2 max-w-60 text-xs text-muted-foreground">{tool.description ?? "No description"}</p><p className="mt-1 font-mono text-[10px] text-muted-foreground">ID {tool.id} · {formatDateTime(tool.created_at) ?? "—"}</p></div></div></td>
            <td className={adminTableCellClass}><p className="text-sm">{tool.vendor?.business_name ?? `Vendor #${tool.vendor_id}`}</p><p className="mt-1 text-xs text-muted-foreground">{tool.category?.name ?? `Category #${tool.category_id}`}</p></td>
            <td className={adminTableCellClass}><p className="text-sm">{tool.city}</p><p className="mt-1 max-w-48 truncate text-xs text-muted-foreground">{tool.address ?? "Address unavailable"}</p></td>
            <td className={`${adminTableCellClass} text-right font-mono text-xs`}><p>{formatCurrency(tool.price_per_day)} / day</p><p className="mt-1 text-muted-foreground">{formatCurrency(tool.deposit_amount)} deposit</p></td>
            <td className={adminTableCellClass}><AdminStatusBadge status={tool.status} /></td>
            <td className={`${adminTableCellClass} text-right`}><div className="flex flex-col items-end gap-2"><ToolModerationControls tool={tool} /><Button render={<Link href={`/admin/tools/${tool.id}`} />} variant="outline">View</Button></div></td>
          </tr>)}</tbody>
        </table>
      </AdminTable>
      <AdminPagination filters={filters} pagination={result.pagination} pathname="/admin/tools" />
    </main>
  );
}
