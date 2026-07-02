import type { Metadata } from "next";
import { ArrowLeft, CalendarRange, Clock3, CreditCard, MapPin, ReceiptText, Store } from "lucide-react";
import Link from "next/link";

import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { Button } from "@/components/ui/button";
import { getCustomerBooking } from "@/features/bookings/queries";
import { bookingCanCheckout } from "@/features/payments/state";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: en.account.bookings };

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await getCustomerBooking(id);
  const canCheckout = bookingCanCheckout(booking);

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/account/bookings">
        <ArrowLeft className="size-3.5" /> {en.account.bookings}
      </Link>

      <header className="mt-5 flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.booking.detailEyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.booking.bookingNumber(booking.id)}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {booking.payment ? (
            <PaymentStatusBadge status={booking.payment.status} />
          ) : null}
          <BookingStatusBadge status={booking.status} />
        </div>
      </header>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="border border-charcoal/25 bg-bone-light">
          <div className="border-b border-charcoal/20 p-5">
            <p className="eyebrow text-muted-foreground">{en.booking.tool}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">{booking.tool?.title}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{booking.tool?.description}</p>
          </div>
          <dl className="grid sm:grid-cols-2">
            <div className="border-b border-charcoal/15 p-4 sm:border-r">
              <dt className="eyebrow text-muted-foreground">{en.booking.start}</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-semibold"><CalendarRange className="size-4 text-forest" /> {formatDateTime(booking.start_at)}</dd>
            </div>
            <div className="border-b border-charcoal/15 p-4">
              <dt className="eyebrow text-muted-foreground">{en.booking.end}</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-semibold"><CalendarRange className="size-4 text-forest" /> {formatDateTime(booking.end_at)}</dd>
            </div>
            <div className="border-b border-charcoal/15 p-4 sm:border-r sm:border-b-0">
              <dt className="eyebrow text-muted-foreground">Vendor</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-semibold"><Store className="size-4 text-forest" /> {booking.vendor?.business_name}</dd>
            </div>
            <div className="p-4">
              <dt className="eyebrow text-muted-foreground">{en.tool.pickup}</dt>
              <dd className="mt-2 flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-forest" /> {booking.tool?.address ?? booking.tool?.city}</dd>
            </div>
          </dl>
        </section>

        <aside className="h-fit border border-charcoal/25 bg-bone-light">
          <div className="flex items-center gap-2 border-b border-charcoal/20 bg-charcoal px-4 py-3 text-bone">
            <ReceiptText className="size-4 text-amber" />
            <h2 className="text-sm font-semibold">Price summary</h2>
          </div>
          <dl className="space-y-3 p-4 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{en.booking.rentalPrice}</dt><dd className="font-mono">{formatCurrency(booking.rental_price)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{en.booking.deposit}</dt><dd className="font-mono">{formatCurrency(booking.deposit_amount)}</dd></div>
            <div className="flex justify-between gap-4 border-t border-charcoal/20 pt-3 text-base font-semibold"><dt>{en.booking.total}</dt><dd className="font-mono">{formatCurrency(booking.total_amount)}</dd></div>
          </dl>
          {booking.expires_at && booking.status === "pending" ? (
            <div className="flex gap-2 border-t border-amber/40 bg-amber/10 p-4 text-xs leading-5">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-dark" />
              <p><strong>{en.booking.expires}:</strong> {formatDateTime(booking.expires_at)}. {en.booking.checkoutNote}</p>
            </div>
          ) : null}
          {canCheckout ? (
            <div className="border-t border-charcoal/20 p-4">
              <Button
                className="h-11 w-full"
                render={<Link href={`/account/bookings/${booking.id}/checkout`} />}
                size="lg"
              >
                <CreditCard data-icon="inline-start" />
                {booking.payment?.status === "failed"
                  ? en.checkout.retry
                  : en.checkout.completePayment}
              </Button>
            </div>
          ) : null}
          <div className="border-t border-charcoal/20 p-4">
            <p className="eyebrow text-muted-foreground">{en.booking.created}</p>
            <p className="mt-1 text-xs">{formatDateTime(booking.created_at)}</p>
          </div>
        </aside>
      </div>
    </main>
  );
}
