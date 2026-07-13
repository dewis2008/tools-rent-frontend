import type { Metadata } from "next";
import { Search, X } from "lucide-react";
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

type VendorFilters = { page?: string; query?: string; verification_status?: string; user_status?: string };
const verificationStatuses: Vendor["verification_status"][] = ["pending", "approved", "rejected"];

export default async function AdminVendorsPage({ searchParams }: { searchParams: Promise<VendorFilters> }) {
  const filters = await searchParams;
  const verificationStatus = filters.verification_status === "all"
    ? undefined
    : verificationStatuses.find((status) => status === filters.verification_status) ?? "pending";
  const userStatus = ["active", "blocked", "pending"].find((status) => status === filters.user_status) as NonNullable<Vendor["user"]>["status"] | undefined;
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await listVendors({ direction: "desc", page, pageSize: 20, query: filters.query, userStatus, verificationStatus });
  const hasFilters = Boolean(filters.query || filters.user_status || filters.verification_status === "all" || filters.verification_status === "approved" || filters.verification_status === "rejected");

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <AdminPageHeader count={`${formatNumber(result.pagination.total)} vendors`} description="Work through the pending verification queue, then inspect account and business details." eyebrow="Partner operations" title="Vendors" />
      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_11rem_11rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1"><span className="sr-only">Search vendors</span><Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" /><input className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.query} name="query" placeholder="Business, owner name, or email" type="search" /></label>
        <label><span className="sr-only">Verification state</span><select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.verification_status ?? "pending"} name="verification_status"><option value="pending">Pending approval</option><option value="all">All decisions</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label>
        <label><span className="sr-only">Owner account status</span><select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.user_status ?? ""} name="user_status"><option value="">Any account state</option><option value="active">Active owner</option><option value="pending">Pending owner</option><option value="blocked">Blocked owner</option></select></label>
        <Button className="h-9" type="submit">Apply</Button>
        {hasFilters ? <Button className="h-9" render={<Link href="/admin/vendors" />} variant="ghost"><X /> Reset queue</Button> : null}
      </AdminFilterBar>
      <AdminTable emptyDescription="No vendors match this review queue." hasItems={result.items.length > 0} label="Vendor results">
        <table className="w-full border-collapse text-left"><thead><tr className="border-b border-charcoal/25 bg-charcoal/[0.045]"><th className={adminTableHeadClass}>Business / owner</th><th className={adminTableHeadClass}>Verification</th><th className={adminTableHeadClass}>Account</th><th className={adminTableHeadClass}>Identifiers</th><th className={adminTableHeadClass}>Rating</th><th aria-label="Actions" /></tr></thead>
          <tbody>{result.items.map((vendor) => <tr className="border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]" key={vendor.id}>
            <td className={adminTableCellClass}><p className="text-sm font-semibold">{vendor.business_name}</p><p className="mt-1 text-xs text-muted-foreground">{vendor.user?.name ?? "Owner unavailable"}</p><p className="mt-1 text-xs text-muted-foreground">{vendor.user?.email ?? "—"}</p></td>
            <td className={adminTableCellClass}><AdminStatusBadge status={vendor.verification_status} /></td>
            <td className={adminTableCellClass}>{vendor.user ? <div className="space-y-1"><AdminStatusBadge status={vendor.user.status} /><p className="text-xs text-muted-foreground">{vendor.user.email_verified_at ? "Email verified" : "Unverified email"}</p></div> : "—"}</td>
            <td className={`${adminTableCellClass} font-mono text-xs text-muted-foreground`}><p>{vendor.company_code ?? "—"}</p><p className="mt-1">{vendor.vat_code ?? "—"}</p></td>
            <td className={adminTableCellClass}>{vendor.rating ?? "—"}</td>
            <td className={`${adminTableCellClass} text-right`}><div className="flex flex-col items-end gap-2"><VendorDecisionControls vendor={vendor} /><Button render={<Link href={`/admin/vendors/${vendor.id}`} />} variant="outline">View</Button></div></td>
          </tr>)}</tbody>
        </table>
      </AdminTable>
      <AdminPagination filters={filters} pagination={result.pagination} pathname="/admin/vendors" />
    </main>
  );
}
