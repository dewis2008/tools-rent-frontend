import type { Metadata } from "next";
import { Calendar, Search, Wrench, X } from "lucide-react";
import Link from "next/link";

import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminTable, adminTableCellClass, adminTableHeadClass } from "@/components/admin/admin-table";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { Button } from "@/components/ui/button";
import type { Booking } from "@/features/bookings/api";
import { listBookings } from "@/features/bookings/api";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bookings | Platform administration" };

type BookingFilters = {
  customer_id?: string;
  date_from?: string;
  date_to?: string;
  page?: string;
  query?: string;
  sort?: string;
  status?: string;
  tool_id?: string;
  vendor_id?: string;
};

const statuses: Booking["status"][] = [
  "pending",
  "paid",
  "active",
  "completed",
  "cancelled",
];
const sorts = [
  "created_at",
  "start_at",
  "end_at",
  "status",
  "total_amount",
] as const;

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<BookingFilters>;
}) {
  const filters = await searchParams;
  const status = statuses.find((value) => value === filters.status);
  const sort = sorts.find((value) => value === filters.sort) ?? "start_at";
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await listBookings({
    customerId: filters.customer_id,
    dateFrom: filters.date_from,
    dateTo: filters.date_to,
    direction: sort === "start_at" ? "asc" : "desc",
    page,
    pageSize: 20,
    query: filters.query,
    sort,
    status,
    toolId: filters.tool_id,
    vendorId: filters.vendor_id,
  });
  const hasFilters = Boolean(
    filters.customer_id ||
      filters.date_from ||
      filters.date_to ||
      filters.query ||
      filters.sort ||
      status ||
      filters.tool_id ||
      filters.vendor_id
  );

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        count={`${formatNumber(result.pagination.total)} bookings`}
        description="Search booking, equipment, customer, or vendor records and inspect money and rental windows."
        eyebrow="Rental Operations"
        title="Bookings"
      />

      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(15rem,1fr)_10rem_10rem_10rem_10rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search bookings</span>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" />
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.query}
            name="query"
            placeholder="Booking ID, equipment, customer, or vendor"
            type="search"
          />
        </label>
        <label>
          <span className="sr-only">Booking status</span>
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
          <span className="sr-only">Sort bookings</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={sort}
            name="sort"
          >
            <option value="start_at">Pickup date</option>
            <option value="end_at">Return date</option>
            <option value="created_at">Created date</option>
            <option value="total_amount">Total amount</option>
            <option value="status">Status</option>
          </select>
        </label>
        <label>
          <span className="sr-only">From date</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.date_from}
            name="date_from"
            type="date"
          />
        </label>
        <label>
          <span className="sr-only">To date</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.date_to}
            name="date_to"
            type="date"
          />
        </label>
        <Button className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-4 shadow-2xs" type="submit">
          Apply
        </Button>
        {hasFilters ? (
          <Button
            className="h-10 rounded-lg text-gray-600 hover:bg-gray-100"
            render={<Link href="/admin/bookings" />}
            variant="ghost"
          >
            <X className="size-4" /> Clear
          </Button>
        ) : null}
      </AdminFilterBar>

      <AdminTable
        emptyDescription="No bookings match the selected filters."
        hasItems={result.items.length > 0}
        label="Booking results"
        minWidth="70rem"
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={adminTableHeadClass}>Booking / equipment</th>
              <th className={adminTableHeadClass}>Customer / vendor</th>
              <th className={adminTableHeadClass}>Rental window</th>
              <th className={adminTableHeadClass}>Status</th>
              <th className={`${adminTableHeadClass} text-right`}>Total</th>
              <th className={`${adminTableHeadClass} text-right`} aria-label="Actions">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((booking) => (
              <tr
                className="transition-colors hover:bg-amber-50/20"
                key={booking.id}
              >
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-amber-500/20">
                      <Wrench className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900">
                        #{booking.id} · {booking.tool?.title ?? `Tool #${booking.tool_id}`}
                      </p>
                      <p className="text-xs text-gray-400">
                        Created {formatDateTime(booking.created_at) ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={adminTableCellClass}>
                  <p className="font-semibold text-gray-900 text-sm">
                    {booking.customer?.name ?? `Customer #${booking.customer_id}`}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {booking.vendor?.business_name ?? `Vendor #${booking.vendor_id}`}
                  </p>
                </td>
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-gray-700">
                    <Calendar className="size-3.5 text-gray-400 shrink-0" />
                    <span>{formatDateTime(booking.start_at)}</span>
                  </div>
                  <p className="mt-0.5 pl-5 text-[11px] text-gray-400">
                    → {formatDateTime(booking.end_at)}
                  </p>
                </td>
                <td className={adminTableCellClass}>
                  <BookingStatusBadge status={booking.status} />
                </td>
                <td className={`${adminTableCellClass} text-right font-mono text-sm font-bold text-gray-950`}>
                  {formatCurrency(booking.total_amount)}
                </td>
                <td className={`${adminTableCellClass} text-right`}>
                  <Button
                    className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
                    render={<Link href={`/admin/bookings/${booking.id}`} />}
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
        pathname="/admin/bookings"
      />
    </main>
  );
}

