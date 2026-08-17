import type { Metadata } from "next";
import { ArrowLeft, CalendarRange, Clock3, CreditCard, KeyRound, MapPin, ReceiptText, Store } from "lucide-react";
import Link from "next/link";

import { CustomerLockCodeReveal } from "@/app/(workspace)/account/bookings/[id]/customer-lock-code-reveal";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { CancelBookingButton } from "@/app/(workspace)/account/bookings/[id]/cancel-booking-button";
import {
  bookingCanCancel,
  customerPickupAddressIsAvailable,
  getCustomerBookingState,
  getCustomerLockCodeState,
} from "@/features/bookings/customer-state";
import { getCustomerBooking } from "@/features/bookings/queries";
import { bookingCanCheckout } from "@/features/payments/state";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: en.account.bookings };

const lockCodeTones = {
  none: "warning",
  generated: "warning",
  sent: "good",
  active: "good",
  expired: "neutral",
  revoked: "danger",
} as const;

export default async function BookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await getCustomerBooking(id);
  const canCheckout = bookingCanCheckout(booking);
  const customerState = getCustomerBookingState(booking);
  const hasPickupAddress = customerPickupAddressIsAvailable(booking);
  const lockCodeState = getCustomerLockCodeState(booking);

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

      <section className="mt-6 border border-forest/30 bg-forest/5 p-5" aria-labelledby="booking-next-step">
        <p className="eyebrow text-forest">{en.booking.customerState.title}</p>
        <h2 id="booking-next-step" className="mt-2 text-xl font-semibold tracking-[-0.03em]">
          {en.booking.customerState[customerState].heading}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          {en.booking.customerState[customerState].description}
        </p>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-5">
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
                <dt className="eyebrow text-muted-foreground">
                  {hasPickupAddress ? en.booking.pickup.exactAddress : en.booking.pickup.area}
                </dt>
                <dd className="mt-2 flex items-start gap-2 text-sm font-semibold">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-forest" />
                  <span>
                    {hasPickupAddress
                      ? booking.tool?.address ?? en.booking.pickup.addressUnavailable
                      : booking.tool?.city ?? en.booking.pickup.unavailable}
                    {!hasPickupAddress ? (
                      <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">
                        {booking.status === "pending"
                          ? en.booking.pickup.addressUnlocks
                          : en.booking.pickup.unavailable}
                      </span>
                    ) : null}
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          <section className="border border-charcoal/25 bg-bone-light" aria-labelledby="lock-code-status">
            <div className="flex items-center justify-between gap-3 border-b border-charcoal/20 p-5">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 text-forest" />
                <h2 id="lock-code-status" className="text-lg font-semibold tracking-[-0.03em]">
                  {en.lockCode.customerTitle}
                </h2>
              </div>
              <StatusBadge tone={lockCodeTones[lockCodeState]}>
                {en.lockCode.customerStatuses[lockCodeState]}
              </StatusBadge>
            </div>
            <div className="p-5">
              <p className="text-sm leading-6 text-muted-foreground">
                {en.lockCode.customerDescriptions[lockCodeState]}
              </p>
              {booking.lock_code ? (
                <p className="mt-3 text-xs text-muted-foreground">
                  {en.lockCode.validRange(
                    formatDateTime(booking.lock_code.valid_from) ?? "—",
                    formatDateTime(booking.lock_code.valid_until) ?? "—",
                  )}
                </p>
              ) : null}
              {lockCodeState === "active" ? (
                <div className="mt-4">
                  <CustomerLockCodeReveal bookingId={booking.id} />
                </div>
              ) : null}
            </div>
          </section>
        </div>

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
          {bookingCanCancel(booking) ? (
            <div className="border-t border-charcoal/20 p-4">
              <CancelBookingButton bookingId={booking.id} />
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
