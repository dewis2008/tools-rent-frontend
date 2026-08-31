import type { Metadata } from "next";
import { Building2, CheckCircle2, Search, Star, X } from "lucide-react";
import Link from "next/link";

import { VendorDecisionControls } from "@/app/(workspace)/admin/vendors/vendor-decision-controls";
import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AdminTable, adminTableCellClass, adminTableHeadClass } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import type { Vendor } from "@/features/vendors/api";
import { listVendors } from "@/features/vendors/api";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vendors | Platform administration" };

type VendorFilters = {
  page?: string;
  query?: string;
  user_status?: string;
  verification_status?: string;
};

const verificationStatuses: Vendor["verification_status"][] = [
  "pending",
  "approved",
  "rejected",
];

export default async function AdminVendorsPage({
  searchParams,
}: {
  searchParams: Promise<VendorFilters>;
}) {
  const filters = await searchParams;
  const verificationStatus =
    filters.verification_status === "all"
      ? undefined
      : verificationStatuses.find(
          (status) => status === filters.verification_status
        ) ?? "pending";
  const userStatus = ["active", "blocked", "pending"].find(
    (status) => status === filters.user_status
  ) as NonNullable<Vendor["user"]>["status"] | undefined;
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await listVendors({
    direction: "desc",
    page,
    pageSize: 20,
    query: filters.query,
    userStatus,
    verificationStatus,
  });
  const hasFilters = Boolean(
    filters.query ||
      filters.user_status ||
      filters.verification_status === "all" ||
      filters.verification_status === "approved" ||
      filters.verification_status === "rejected"
  );

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        count={`${formatNumber(result.pagination.total)} vendors`}
        description="Work through the pending verification queue, then inspect account and business details."
        eyebrow="Partner Operations"
        title="Vendors"
      />

      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_12rem_12rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search vendors</span>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" />
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.query}
            name="query"
            placeholder="Business, owner name, or email"
            type="search"
          />
        </label>
        <label>
          <span className="sr-only">Verification state</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.verification_status ?? "pending"}
            name="verification_status"
          >
            <option value="pending">Pending approval</option>
            <option value="all">All decisions</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Owner account status</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.user_status ?? ""}
            name="user_status"
          >
            <option value="">Any account state</option>
            <option value="active">Active owner</option>
            <option value="pending">Pending owner</option>
            <option value="blocked">Blocked owner</option>
          </select>
        </label>
        <Button className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-4 shadow-2xs" type="submit">
          Apply
        </Button>
        {hasFilters ? (
          <Button
            className="h-10 rounded-lg text-gray-600 hover:bg-gray-100"
            render={<Link href="/admin/vendors" />}
            variant="ghost"
          >
            <X className="size-4" /> Reset queue
          </Button>
        ) : null}
      </AdminFilterBar>

      <AdminTable
        emptyDescription="No vendors match this review queue."
        hasItems={result.items.length > 0}
        label="Vendor results"
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={adminTableHeadClass}>Business / owner</th>
              <th className={adminTableHeadClass}>Verification</th>
              <th className={adminTableHeadClass}>Account</th>
              <th className={adminTableHeadClass}>Identifiers</th>
              <th className={adminTableHeadClass}>Rating</th>
              <th className={`${adminTableHeadClass} text-right`} aria-label="Actions">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((vendor) => (
              <tr
                className="transition-colors hover:bg-amber-50/20"
                key={vendor.id}
              >
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-500/20">
                      <Building2 className="size-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900">{vendor.business_name}</p>
                      <p className="text-xs text-gray-500">
                        {vendor.user?.name ?? "Owner unavailable"}
                      </p>
                      <p className="text-[11px] text-gray-400">{vendor.user?.email ?? "—"}</p>
                    </div>
                  </div>
                </td>
                <td className={adminTableCellClass}>
                  <AdminStatusBadge status={vendor.verification_status} />
                </td>
                <td className={adminTableCellClass}>
                  {vendor.user ? (
                    <div className="space-y-1">
                      <AdminStatusBadge status={vendor.user.status} />
                      <p className="text-[11px] text-gray-500">
                        {vendor.user.email_verified_at ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="size-3 text-emerald-600" />
                            Email verified
                          </span>
                        ) : (
                          "Unverified email"
                        )}
                      </p>
                    </div>
                  ) : (
                    "—"
                  )}
                </td>
                <td className={`${adminTableCellClass} font-mono text-xs text-gray-600`}>
                  <p>Code: {vendor.company_code ?? "—"}</p>
                  <p className="mt-0.5 text-gray-400">VAT: {vendor.vat_code ?? "—"}</p>
                </td>
                <td className={adminTableCellClass}>
                  {vendor.rating ? (
                    <span className="inline-flex items-center gap-1 font-bold text-gray-900 text-xs">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {vendor.rating}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">No rating</span>
                  )}
                </td>
                <td className={`${adminTableCellClass} text-right`}>
                  <div className="flex flex-col items-end gap-2">
                    <VendorDecisionControls vendor={vendor} />
                    <Button
                      className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
                      render={<Link href={`/admin/vendors/${vendor.id}`} />}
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
        pathname="/admin/vendors"
      />
    </main>
  );
}

