import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  RefreshCw,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";

import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { Button } from "@/components/ui/button";
import { PaymentReturnPolling } from "@/app/(workspace)/account/bookings/[id]/payment-return/payment-return-polling";
import { getCustomerBooking } from "@/features/bookings/queries";
import {
  bookingCanCheckout,
  getPaymentReturnState,
  type PaymentReturnState,
} from "@/features/payments/state";
import { en } from "@/i18n/messages/en";
import { formatCurrency } from "@/lib/format";

export const metadata: Metadata = { title: en.checkout.returnTitle };

const statusContent: Record<
  PaymentReturnState,
  {
    description: string;
    icon: typeof CheckCircle2;
    iconClassName: string;
    title: string;
  }
> = {
  failed: {
    description: en.checkout.failedDescription,
    icon: TriangleAlert,
    iconClassName: "text-destructive",
    title: en.checkout.failed,
  },
  paid: {
    description: en.checkout.paidDescription,
    icon: CheckCircle2,
    iconClassName: "text-forest",
    title: en.checkout.paid,
  },
  processing: {
    description: en.checkout.processingDescription,
    icon: Clock3,
    iconClassName: "text-amber-dark",
    title: en.checkout.processing,
  },
};

export default async function PaymentReturnPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await getCustomerBooking(id);
  const state = getPaymentReturnState(booking);
  const content = statusContent[state];
  const StatusIcon = content.icon;
  const bookingPath = `/account/bookings/${booking.id}`;
  const returnPath = `${bookingPath}/payment-return`;

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-start justify-center px-4 py-10 sm:px-6 lg:py-16">
      <section className="w-full max-w-2xl border border-charcoal/25 bg-bone-light">
        <div className="h-1.5 bg-[linear-gradient(90deg,var(--color-amber)_0_30%,var(--color-forest)_30%_100%)]" />
        <div className="p-6 sm:p-8">
          <p className="eyebrow text-muted-foreground">{en.checkout.returnTitle}</p>
          <StatusIcon className={`mt-6 size-10 ${content.iconClassName}`} />
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {content.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            {content.description}
          </p>

          <dl className="mt-7 grid border border-charcoal/20 sm:grid-cols-2">
            <div className="border-b border-charcoal/15 p-4 sm:border-r sm:border-b-0">
              <dt className="eyebrow text-muted-foreground">{en.booking.bookingNumber(booking.id)}</dt>
              <dd className="mt-2 text-sm font-semibold">{booking.tool?.title ?? en.booking.tool}</dd>
            </div>
            <div className="p-4">
              <dt className="eyebrow text-muted-foreground">{en.booking.total}</dt>
              <dd className="mt-2 flex items-center justify-between gap-3 text-sm font-semibold">
                <span className="font-mono">{formatCurrency(booking.total_amount)}</span>
                {booking.payment ? (
                  <PaymentStatusBadge status={booking.payment.status} />
                ) : null}
              </dd>
            </div>
          </dl>

          <PaymentReturnPolling state={state} />

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {state === "failed" && bookingCanCheckout(booking) ? (
              <Button render={<Link href={`${bookingPath}/checkout`} />} size="lg">
                {en.checkout.retry}
              </Button>
            ) : null}
            {state === "processing" ? (
              <Button render={<a href={returnPath} />} size="lg">
                <RefreshCw data-icon="inline-start" />
                {en.checkout.refreshStatus}
              </Button>
            ) : null}
            <Button
              render={<Link href={bookingPath} />}
              size="lg"
              variant={state === "paid" ? "default" : "outline"}
            >
              <ArrowLeft data-icon="inline-start" />
              {en.checkout.backToBooking}
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
