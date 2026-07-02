import type { Metadata } from "next";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { Button } from "@/components/ui/button";
import type { Booking } from "@/features/bookings/api";
import { getCustomerBookings } from "@/features/bookings/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: en.booking.historyTitle };

type BookingFilters = {
  date_from?: string;
  date_to?: string;
  page?: string;
  query?: string;
  status?: string;
};

const statuses: Array<{ label: string; value: Booking["status"] }> = [
  { label: en.booking.pending, value: "pending" },
  { label: en.booking.paid, value: "paid" },
  { label: en.booking.active, value: "active" },
  { label: en.booking.completed, value: "completed" },
  { label: en.booking.cancelled, value: "cancelled" },
];

export default async function CustomerBookingsPage({
  searchParams,
}: {
  searchParams: Promise<BookingFilters>;
}) {
  const filters = await searchParams;
  const status = statuses.find(({ value }) => value === filters.status)?.value;
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await getCustomerBookings({
    dateFrom: filters.date_from,
    dateTo: filters.date_to,
    direction: "desc",
    page,
    pageSize: 15,
    query: filters.query,
    sort: "created_at",
    status,
  });
  const hasFilters = Boolean(
    filters.query || filters.date_from || filters.date_to || status,
  );
  const createPageHref = (nextPage: number) => {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
      if (value && key !== "page") query.set(key, value);
    }

    query.set("page", String(nextPage));

    return `/account/bookings?${query.toString()}`;
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.booking.historyEyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.booking.historyTitle}
          </h1>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {formatNumber(result.pagination.total)} records
        </p>
      </header>

      <form className="mt-5 grid gap-2 border border-charcoal/25 bg-bone-light p-2 sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_12rem_10rem_10rem_auto_auto]" method="get">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search bookings</span>
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <input className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.query} name="query" placeholder="Tool or booking number…" type="search" />
        </label>
        <label className="relative">
          <span className="sr-only">{en.booking.status}</span>
          <SlidersHorizontal className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <select className="h-9 w-full border border-charcoal/25 bg-bone pr-2 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={status ?? ""} name="status">
            <option value="">{en.booking.allStatuses}</option>
            {statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">From date</span>
          <input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.date_from} name="date_from" type="date" />
        </label>
        <label>
          <span className="sr-only">To date</span>
          <input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.date_to} name="date_to" type="date" />
        </label>
        <Button className="h-9" type="submit">{en.booking.filter}</Button>
        {hasFilters ? (
          <Button className="h-9" render={<Link href="/account/bookings" />} variant="ghost">
            <X /> Clear
          </Button>
        ) : null}
      </form>

      {result.items.length ? (
        <section aria-label="Customer bookings" className="mt-4 border border-charcoal/25 bg-bone-light">
          {result.items.map((booking) => (
            <article className="grid gap-4 border-b border-charcoal/15 p-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_minmax(12rem,0.65fr)_auto] md:items-center" key={booking.id}>
              <div className="min-w-0">
                <p className="eyebrow text-muted-foreground">{en.booking.bookingNumber(booking.id)}</p>
                <h2 className="mt-1 truncate font-semibold">{booking.tool?.title ?? en.booking.tool}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{booking.vendor?.business_name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{formatDateTime(booking.start_at)}</p>
                <p className="mt-1 text-xs text-muted-foreground">→ {formatDateTime(booking.end_at)}</p>
              </div>
              <div className="flex items-center justify-between gap-4 md:justify-end">
                <div className="text-right">
                  <BookingStatusBadge status={booking.status} />
                  <p className="mt-2 font-mono text-sm font-semibold">{formatCurrency(booking.total_amount)}</p>
                </div>
                <Button render={<Link href={`/account/bookings/${booking.id}`} />} variant="outline">{en.booking.view}</Button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <div className="mt-4 border border-dashed border-charcoal/30 bg-bone-light px-5 py-16 text-center">
          <p className="text-sm text-muted-foreground">{en.account.noBookings}</p>
          <Button className="mt-4" render={<Link href="/tools" />}>{en.common.browseTools}</Button>
        </div>
      )}

      <CatalogPagination createHref={createPageHref} pagination={result.pagination} />
    </main>
  );
}
