import type { Metadata } from "next";
import {
  ArrowLeft,
  CalendarRange,
  Clock3,
  LockKeyhole,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

import { CheckoutPanel } from "@/app/(workspace)/account/bookings/[id]/checkout/checkout-panel";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { Button } from "@/components/ui/button";
import { getCustomerBooking } from "@/features/bookings/queries";
import { bookingCanCheckout } from "@/features/payments/state";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: en.checkout.title };

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await getCustomerBooking(id);
  const backPath = `/account/bookings/${booking.id}`;
  const canCheckout = bookingCanCheckout(booking);

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link
        className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal"
        href={backPath}
      >
        <ArrowLeft className="size-3.5" /> {en.checkout.backToBooking}
      </Link>

      <header className="mt-5 border-b border-charcoal/25 pb-5">
        <div className="flex items-center gap-2 text-forest">
          <LockKeyhole className="size-4" />
          <p className="eyebrow">{en.checkout.eyebrow}</p>
        </div>
        <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {en.checkout.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {en.booking.bookingNumber(booking.id)} · {booking.tool?.title ?? en.booking.tool}
        </p>
      </header>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <section className="order-2 border border-charcoal/25 bg-bone-light xl:order-1">
          <div className="flex items-center justify-between gap-4 border-b border-charcoal/20 bg-charcoal px-5 py-4 text-bone">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-amber" />
              <h2 className="text-sm font-semibold">{en.checkout.review}</h2>
            </div>
            {booking.payment ? (
              <PaymentStatusBadge status={booking.payment.status} />
            ) : null}
          </div>

          <div className="p-5 sm:p-6">
            {canCheckout ? (
              <CheckoutPanel bookingId={booking.id} />
            ) : (
              <div className="border border-charcoal/25 bg-charcoal/5 p-5">
                <h2 className="text-lg font-semibold">{en.checkout.unavailable}</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Return to the booking record for its current status and next steps.
                </p>
                <Button
                  className="mt-4"
                  render={<Link href={backPath} />}
                  variant="outline"
                >
                  <ArrowLeft data-icon="inline-start" />
                  {en.checkout.backToBooking}
                </Button>
              </div>
            )}
          </div>
        </section>

        <aside className="order-1 h-fit border border-charcoal/25 bg-bone-light xl:order-2">
          <div className="flex items-center gap-2 border-b border-charcoal/20 px-4 py-3">
            <ReceiptText className="size-4 text-forest" />
            <h2 className="text-sm font-semibold">{en.booking.amountDue}</h2>
          </div>
          <div className="border-b border-charcoal/15 p-4">
            <p className="text-sm font-semibold">{booking.tool?.title ?? en.booking.tool}</p>
            <div className="mt-3 space-y-2 text-xs leading-5 text-muted-foreground">
              <p className="flex gap-2">
                <CalendarRange className="mt-0.5 size-3.5 shrink-0 text-forest" />
                {formatDateTime(booking.start_at)} – {formatDateTime(booking.end_at)}
              </p>
              {booking.expires_at && booking.status === "pending" ? (
                <p className="flex gap-2">
                  <Clock3 className="mt-0.5 size-3.5 shrink-0 text-amber-dark" />
                  {en.booking.expires}: {formatDateTime(booking.expires_at)}
                </p>
              ) : null}
            </div>
          </div>
          <dl className="space-y-3 p-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{en.booking.rentalPrice}</dt>
              <dd className="font-mono">{formatCurrency(booking.rental_price)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{en.booking.deposit}</dt>
              <dd className="font-mono">{formatCurrency(booking.deposit_amount)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-charcoal/20 pt-3 text-lg font-semibold">
              <dt>{en.booking.total}</dt>
              <dd className="font-mono">{formatCurrency(booking.total_amount)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </main>
  );
}
