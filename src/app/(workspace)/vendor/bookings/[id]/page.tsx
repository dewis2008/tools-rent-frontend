import type { Metadata } from "next";
import {
  ArrowLeft,
  CalendarRange,
  Clock3,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { BookingActions } from "@/app/(workspace)/vendor/bookings/[id]/booking-actions";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { getVendorBooking } from "@/features/bookings/queries";
import { getVendorBookingActions } from "@/features/bookings/vendor-state";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: en.vendor.rentals.title };

function nextStep(status: "active" | "cancelled" | "completed" | "paid" | "pending") {
  if (status === "pending") return en.vendor.rentals.awaitPayment;
  if (status === "paid") return en.vendor.rentals.awaitStart;
  if (status === "active") return en.vendor.rentals.awaitReturn;

  return en.vendor.rentals.recordClosed;
}

export default async function VendorBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await getVendorBooking(id);
  const actions = getVendorBookingActions(booking);

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link
        className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal"
        href="/vendor/bookings"
      >
        <ArrowLeft className="size-3.5" /> {en.navigation.rentals}
      </Link>

      <header className="mt-5 flex flex-col justify-between gap-4 border-b border-charcoal/25 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-forest">{en.vendor.rentals.eyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.booking.bookingNumber(booking.id)}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {booking.tool?.title ?? en.booking.tool}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {booking.payment ? (
            <PaymentStatusBadge status={booking.payment.status} />
          ) : null}
          <BookingStatusBadge status={booking.status} />
        </div>
      </header>

      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <section className="border border-charcoal/25 bg-bone-light">
            <div className="flex items-center gap-2 border-b border-charcoal/20 bg-charcoal px-4 py-3 text-bone">
              <CalendarRange className="size-4 text-amber" />
              <h2 className="text-sm font-semibold">{en.vendor.rentals.history}</h2>
            </div>
            <div className="grid sm:grid-cols-3">
              <div className="border-b border-charcoal/15 p-4 sm:border-r sm:border-b-0">
                <p className="eyebrow text-muted-foreground">{en.booking.created}</p>
                <p className="mt-2 text-sm font-semibold">{formatDateTime(booking.created_at) ?? "—"}</p>
              </div>
              <div className="border-b border-charcoal/15 p-4 sm:border-r sm:border-b-0">
                <p className="eyebrow text-muted-foreground">{en.booking.start}</p>
                <p className="mt-2 text-sm font-semibold">{formatDateTime(booking.start_at)}</p>
              </div>
              <div className="p-4">
                <p className="eyebrow text-muted-foreground">{en.booking.end}</p>
                <p className="mt-2 text-sm font-semibold">{formatDateTime(booking.end_at)}</p>
              </div>
            </div>
          </section>

          <section className="grid border border-charcoal/25 bg-bone-light md:grid-cols-2">
            <div className="border-b border-charcoal/20 p-5 md:border-r md:border-b-0">
              <div className="flex items-center gap-2">
                <UserRound className="size-4 text-forest" />
                <h2 className="text-sm font-semibold">{en.vendor.rentals.contact}</h2>
              </div>
              <p className="mt-5 text-lg font-semibold">{booking.customer?.name ?? "—"}</p>
              <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                {booking.customer?.email ? (
                  <a className="flex items-center gap-2 hover:text-charcoal" href={`mailto:${booking.customer.email}`}>
                    <Mail className="size-3.5 text-forest" /> {booking.customer.email}
                  </a>
                ) : null}
                {booking.customer?.phone ? (
                  <a className="flex items-center gap-2 hover:text-charcoal" href={`tel:${booking.customer.phone}`}>
                    <Phone className="size-3.5 text-forest" /> {booking.customer.phone}
                  </a>
                ) : null}
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2">
                <MapPin className="size-4 text-forest" />
                <h2 className="text-sm font-semibold">{en.tool.pickup}</h2>
              </div>
              <p className="mt-5 text-lg font-semibold">{booking.tool?.city ?? "—"}</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {booking.tool?.address ?? "Pickup address unavailable"}
              </p>
            </div>
          </section>

          {booking.lock_code ? (
            <section className="flex items-center justify-between gap-4 border border-charcoal/25 bg-bone-light p-4">
              <div className="flex items-center gap-3">
                <KeyRound className="size-5 text-forest" />
                <div>
                  <p className="text-sm font-semibold">Access code configured</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Valid {formatDateTime(booking.lock_code.valid_from)} – {formatDateTime(booking.lock_code.valid_until)}
                  </p>
                </div>
              </div>
              <span className="eyebrow text-muted-foreground">{booking.lock_code.status}</span>
            </section>
          ) : null}
        </div>

        <aside className="space-y-5">
          <section className="border border-charcoal/25 bg-bone-light">
            <div className="flex items-center gap-2 border-b border-charcoal/20 px-4 py-3">
              <ReceiptText className="size-4 text-forest" />
              <h2 className="text-sm font-semibold">Price summary</h2>
            </div>
            <dl className="space-y-3 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{en.booking.rentalPrice}</dt>
                <dd className="font-mono">{formatCurrency(booking.rental_price)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Platform fee</dt>
                <dd className="font-mono">−{formatCurrency(booking.platform_fee)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-charcoal/20 pt-3 text-base font-semibold">
                <dt>{en.vendor.rentals.payout}</dt>
                <dd className="font-mono">{formatCurrency(booking.vendor_amount)}</dd>
              </div>
            </dl>
          </section>

          <BookingActions actions={actions} bookingId={booking.id} />

          {actions.length === 0 ? (
            <div className="flex gap-2 border border-charcoal/20 bg-charcoal/[0.035] p-4 text-xs leading-5 text-muted-foreground">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-dark" />
              <p>{nextStep(booking.status)}</p>
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
