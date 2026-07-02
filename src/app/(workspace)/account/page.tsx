import type { Metadata } from "next";
import { ArrowRight, CalendarClock, CalendarRange, CircleCheck, ReceiptText } from "lucide-react";
import Link from "next/link";

import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { Button } from "@/components/ui/button";
import { getCustomerDashboardData } from "@/features/bookings/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: en.account.title };

export default async function AccountPage() {
  const { active, completed, pending, recent } = await getCustomerDashboardData();
  const stats = [
    { icon: ReceiptText, label: en.account.bookings, value: recent.pagination.total },
    { icon: CalendarClock, label: en.account.pendingPayment, value: pending.pagination.total },
    { icon: CalendarRange, label: en.account.activeRentals, value: active.pagination.total },
    { icon: CircleCheck, label: en.account.completedRentals, value: completed.pagination.total },
  ];

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.account.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.account.title}
          </h1>
        </div>
        <Button render={<Link href="/tools" />}>{en.common.browseTools}</Button>
      </header>

      <section aria-label="Booking metrics" className="mt-5 grid border-t border-l border-charcoal/25 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ icon: Icon, label, value }) => (
          <article className="min-h-29 border-r border-b border-charcoal/25 bg-bone-light p-4" key={label}>
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</p>
              <Icon className="size-4 text-forest" />
            </div>
            <p className="mt-5 text-2xl font-semibold">{formatNumber(value)}</p>
          </article>
        ))}
      </section>

      <section className="mt-7">
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-muted-foreground">{en.account.nextBooking}</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">{en.account.recentBookings}</h2>
          </div>
          <Button render={<Link href="/account/bookings" />} variant="outline">
            {en.account.bookings} <ArrowRight data-icon="inline-end" />
          </Button>
        </div>

        {recent.items.length ? (
          <div className="border border-charcoal/25 bg-bone-light">
            {recent.items.map((booking) => (
              <article className="grid gap-3 border-b border-charcoal/15 p-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center" key={booking.id}>
                <div className="min-w-0">
                  <p className="font-semibold">{booking.tool?.title ?? en.booking.bookingNumber(booking.id)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDateTime(booking.start_at)} → {formatDateTime(booking.end_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <BookingStatusBadge status={booking.status} />
                  <span className="font-mono text-sm font-semibold">{formatCurrency(booking.total_amount)}</span>
                </div>
                <Button render={<Link href={`/account/bookings/${booking.id}`} />} variant="ghost">
                  {en.booking.view} <ArrowRight data-icon="inline-end" />
                </Button>
              </article>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-charcoal/30 bg-bone-light px-5 py-16 text-center">
            <p className="text-sm text-muted-foreground">{en.account.noBookings}</p>
            <Button className="mt-4" render={<Link href="/tools" />}>{en.common.browseTools}</Button>
          </div>
        )}
      </section>
    </main>
  );
}
