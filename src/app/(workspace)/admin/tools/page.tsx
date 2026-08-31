import type { Metadata } from "next";
import { MapPin, Search, Tag, X } from "lucide-react";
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

type ToolFilters = {
  category?: string;
  page?: string;
  query?: string;
  status?: string;
  vendor_id?: string;
};

const statuses: Tool["status"][] = ["pending", "active", "inactive", "rejected"];

export default async function AdminToolsPage({
  searchParams,
}: {
  searchParams: Promise<ToolFilters>;
}) {
  const filters = await searchParams;
  const status =
    filters.status === "all"
      ? undefined
      : statuses.find((value) => value === filters.status) ?? "pending";
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const [result, categories] = await Promise.all([
    listTools(
      {
        category: filters.category,
        page,
        pageSize: 20,
        query: filters.query,
        status,
        vendorId: filters.vendor_id,
      },
      "required"
    ),
    listCategories(),
  ]);
  const hasFilters = Boolean(
    filters.category ||
      filters.query ||
      filters.vendor_id ||
      filters.status === "all" ||
      filters.status === "active" ||
      filters.status === "inactive" ||
      filters.status === "rejected"
  );

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        count={`${formatNumber(result.pagination.total)} listings`}
        description="Review the pending queue, then manage live, inactive, and rejected listings."
        eyebrow="Listing Moderation"
        title="Tools"
      />

      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(15rem,1fr)_10rem_11rem_10rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search listings</span>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" />
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.query}
            name="query"
            placeholder="Listing, vendor, or city"
            type="search"
          />
        </label>
        <label>
          <span className="sr-only">Listing state</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.status ?? "pending"}
            name="status"
          >
            <option value="pending">Pending review</option>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.category ?? ""}
            name="category"
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Vendor ID</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.vendor_id}
            name="vendor_id"
            placeholder="Vendor ID"
          />
        </label>
        <Button className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-4 shadow-2xs" type="submit">
          Apply
        </Button>
        {hasFilters ? (
          <Button
            className="h-10 rounded-lg text-gray-600 hover:bg-gray-100"
            render={<Link href="/admin/tools" />}
            variant="ghost"
          >
            <X className="size-4" /> Reset queue
          </Button>
        ) : null}
      </AdminFilterBar>

      <AdminTable
        emptyDescription="No listings match the current moderation queue."
        hasItems={result.items.length > 0}
        label="Tool listings"
        minWidth="75rem"
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={adminTableHeadClass}>Listing</th>
              <th className={adminTableHeadClass}>Vendor / category</th>
              <th className={adminTableHeadClass}>Location</th>
              <th className={`${adminTableHeadClass} text-right`}>Rate / deposit</th>
              <th className={adminTableHeadClass}>Status</th>
              <th className={`${adminTableHeadClass} text-right`} aria-label="Actions">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((tool) => (
              <tr
                className="transition-colors hover:bg-amber-50/20"
                key={tool.id}
              >
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-3.5">
                    <ToolImage
                      className="size-16 shrink-0 rounded-lg border border-gray-200 bg-gray-50 object-cover shadow-2xs"
                      imageId={tool.main_image?.id}
                      name={tool.title}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900">{tool.title}</p>
                      <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-gray-500">
                        {tool.description ?? "No description"}
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-gray-400">
                        ID #{tool.id} · {formatDateTime(tool.created_at) ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={adminTableCellClass}>
                  <p className="font-semibold text-gray-900 text-sm">
                    {tool.vendor?.business_name ?? `Vendor #${tool.vendor_id}`}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
                      <Tag className="size-2.5 text-gray-400" />
                      {tool.category?.name ?? `Category #${tool.category_id}`}
                    </span>
                  </div>
                </td>
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-1 font-medium text-gray-900 text-sm">
                    <MapPin className="size-3.5 text-gray-400 shrink-0" />
                    <span>{tool.city}</span>
                  </div>
                  <p className="mt-0.5 max-w-48 truncate text-xs text-gray-400">
                    {tool.address ?? "Address protected"}
                  </p>
                </td>
                <td className={`${adminTableCellClass} text-right font-mono text-xs`}>
                  <p className="font-bold text-gray-950 text-sm">
                    {formatCurrency(tool.price_per_day)} <span className="text-[11px] font-normal text-gray-500">/ day</span>
                  </p>
                  <p className="mt-0.5 text-gray-400">
                    {formatCurrency(tool.deposit_amount)} deposit
                  </p>
                </td>
                <td className={adminTableCellClass}>
                  <AdminStatusBadge status={tool.status} />
                </td>
                <td className={`${adminTableCellClass} text-right`}>
                  <div className="flex flex-col items-end gap-2">
                    <ToolModerationControls tool={tool} />
                    <Button
                      className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
                      render={<Link href={`/admin/tools/${tool.id}`} />}
                      variant="outline"
                    >
                      View
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTable>
      <AdminPagination
        filters={filters}
        pagination={result.pagination}
        pathname="/admin/tools"
      />
    </main>
  );
}

