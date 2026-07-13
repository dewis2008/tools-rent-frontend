import type { Metadata } from "next";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { AdminTable, adminTableCellClass, adminTableHeadClass } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import type { User } from "@/features/auth/api";
import { listUsers } from "@/features/users/api";
import { formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Users | Platform administration" };

type UserFilters = {
  email_verified?: string;
  page?: string;
  query?: string;
  role?: string;
  sort?: string;
  status?: string;
};

const roles: User["role"][] = ["admin", "customer", "vendor"];
const statuses: User["status"][] = ["active", "blocked", "pending"];
const sorts = ["created_at", "email", "name", "role", "status"] as const;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<UserFilters>;
}) {
  const filters = await searchParams;
  const role = roles.find((value) => value === filters.role);
  const status = statuses.find((value) => value === filters.status);
  const sort = sorts.find((value) => value === filters.sort) ?? "created_at";
  const emailVerified = filters.email_verified === "true" ? true : filters.email_verified === "false" ? false : undefined;
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await listUsers({
    direction: "desc",
    emailVerified,
    page,
    pageSize: 20,
    query: filters.query,
    role,
    sort,
    status,
  });
  const hasFilters = Boolean(filters.query || role || status || filters.email_verified || filters.sort);

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <AdminPageHeader
        count={`${formatNumber(result.pagination.total)} users`}
        description="Search account identity, access role, verification, and operating status."
        eyebrow="Account operations"
        title="Users"
      />

      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(15rem,1fr)_9rem_9rem_10rem_10rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search users</span>
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <input className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.query} name="query" placeholder="Name, email, or phone" type="search" />
        </label>
        <label className="relative">
          <span className="sr-only">Role</span>
          <SlidersHorizontal className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <select className="h-9 w-full border border-charcoal/25 bg-bone pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={role ?? ""} name="role">
            <option value="">All roles</option>
            {roles.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Account status</span>
          <select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={status ?? ""} name="status">
            <option value="">All statuses</option>
            {statuses.map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Email verification</span>
          <select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.email_verified ?? ""} name="email_verified">
            <option value="">Any verification</option>
            <option value="true">Verified email</option>
            <option value="false">Unverified email</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Sort users</span>
          <select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={sort} name="sort">
            <option value="created_at">Newest</option>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="role">Role</option>
            <option value="status">Status</option>
          </select>
        </label>
        <Button className="h-9" type="submit">Apply</Button>
        {hasFilters ? <Button className="h-9" render={<Link href="/admin/users" />} variant="ghost"><X /> Clear</Button> : null}
      </AdminFilterBar>

      <AdminTable emptyDescription="Try removing a filter or searching a different account detail." hasItems={result.items.length > 0} label="User results">
        <table className="w-full border-collapse text-left">
          <thead><tr className="border-b border-charcoal/25 bg-charcoal/[0.045]">
            <th className={adminTableHeadClass}>User</th><th className={adminTableHeadClass}>Role</th><th className={adminTableHeadClass}>Status</th><th className={adminTableHeadClass}>Verification</th><th className={adminTableHeadClass}>Created</th><th aria-label="Actions" />
          </tr></thead>
          <tbody>{result.items.map((user) => <tr className="border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]" key={user.id}>
            <td className={adminTableCellClass}><p className="text-sm font-semibold">{user.name}</p><p className="mt-1 text-xs text-muted-foreground">{user.email}</p><p className="mt-1 text-xs text-muted-foreground">{user.phone ?? "—"}</p></td>
            <td className={`${adminTableCellClass} font-mono text-xs uppercase`}>{user.role}</td>
            <td className={adminTableCellClass}><AdminStatusBadge status={user.status} /></td>
            <td className={`${adminTableCellClass} text-sm`}>{user.email_verified_at ? "Verified" : "Unverified"}</td>
            <td className={`${adminTableCellClass} text-xs text-muted-foreground`}>{formatDateTime(user.created_at) ?? "—"}</td>
            <td className={`${adminTableCellClass} text-right`}><Button render={<Link href={`/admin/users/${user.id}`} />} variant="outline">View</Button></td>
          </tr>)}</tbody>
        </table>
      </AdminTable>
      <AdminPagination filters={filters} pagination={result.pagination} pathname="/admin/users" />
    </main>
  );
}
