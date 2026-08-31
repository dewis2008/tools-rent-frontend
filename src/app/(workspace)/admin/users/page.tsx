import type { Metadata } from "next";
import { CheckCircle2, Search, SlidersHorizontal, X } from "lucide-react";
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
import { cn } from "@/lib/utils";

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

const roleBadgeClasses: Record<User["role"], string> = {
  admin: "bg-purple-50 text-purple-700 ring-purple-600/20",
  vendor: "bg-blue-50 text-blue-700 ring-blue-600/20",
  customer: "bg-gray-100 text-gray-700 ring-gray-600/10",
};

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<UserFilters>;
}) {
  const filters = await searchParams;
  const role = roles.find((value) => value === filters.role);
  const status = statuses.find((value) => value === filters.status);
  const sort = sorts.find((value) => value === filters.sort) ?? "created_at";
  const emailVerified =
    filters.email_verified === "true"
      ? true
      : filters.email_verified === "false"
        ? false
        : undefined;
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
  const hasFilters = Boolean(
    filters.query || role || status || filters.email_verified || filters.sort
  );

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (name.slice(0, 2) || "U").toUpperCase();
  };

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        count={`${formatNumber(result.pagination.total)} users`}
        description="Search account identity, access role, verification, and operating status."
        eyebrow="Account Operations"
        title="Users"
      />

      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(15rem,1fr)_9rem_9rem_10rem_10rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search users</span>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" />
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.query}
            name="query"
            placeholder="Name, email, or phone"
            type="search"
          />
        </label>
        <label className="relative">
          <span className="sr-only">Role</span>
          <SlidersHorizontal className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" />
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-2 pl-9 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={role ?? ""}
            name="role"
          >
            <option value="">All roles</option>
            {roles.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Account status</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={status ?? ""}
            name="status"
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Email verification</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.email_verified ?? ""}
            name="email_verified"
          >
            <option value="">Any verification</option>
            <option value="true">Verified email</option>
            <option value="false">Unverified email</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Sort users</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={sort}
            name="sort"
          >
            <option value="created_at">Newest</option>
            <option value="name">Name</option>
            <option value="email">Email</option>
            <option value="role">Role</option>
            <option value="status">Status</option>
          </select>
        </label>
        <Button className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-4 shadow-2xs" type="submit">
          Apply
        </Button>
        {hasFilters ? (
          <Button
            className="h-10 rounded-lg text-gray-600 hover:bg-gray-100"
            render={<Link href="/admin/users" />}
            variant="ghost"
          >
            <X className="size-4" /> Clear
          </Button>
        ) : null}
      </AdminFilterBar>

      <AdminTable
        emptyDescription="Try removing a filter or searching a different account detail."
        hasItems={result.items.length > 0}
        label="User results"
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={adminTableHeadClass}>User</th>
              <th className={adminTableHeadClass}>Role</th>
              <th className={adminTableHeadClass}>Status</th>
              <th className={adminTableHeadClass}>Verification</th>
              <th className={adminTableHeadClass}>Created</th>
              <th className={`${adminTableHeadClass} text-right`} aria-label="Actions">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((user) => (
              <tr
                className="transition-colors hover:bg-amber-50/20"
                key={user.id}
              >
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-700 ring-1 ring-gray-200">
                      {getInitials(user.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                      {user.phone ? (
                        <p className="text-[11px] text-gray-400">{user.phone}</p>
                      ) : null}
                    </div>
                  </div>
                </td>
                <td className={adminTableCellClass}>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-md px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ring-1 ring-inset",
                      roleBadgeClasses[user.role]
                    )}
                  >
                    {user.role}
                  </span>
                </td>
                <td className={adminTableCellClass}>
                  <AdminStatusBadge status={user.status} />
                </td>
                <td className={adminTableCellClass}>
                  {user.email_verified_at ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="size-3.5 text-emerald-600" />
                      Verified
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400">Unverified</span>
                  )}
                </td>
                <td className={`${adminTableCellClass} text-xs text-gray-500`}>
                  {formatDateTime(user.created_at) ?? "—"}
                </td>
                <td className={`${adminTableCellClass} text-right`}>
                  <Button
                    className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
                    render={<Link href={`/admin/users/${user.id}`} />}
                    variant="outline"
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTable>
      <AdminPagination
        filters={filters}
        pagination={result.pagination}
        pathname="/admin/users"
      />
    </main>
  );
}

