"use client";

import { CreditCard, ShieldCheck, TriangleAlert } from "lucide-react";
import { useState, useTransition } from "react";

import { prepareCheckoutAction } from "@/app/(workspace)/account/bookings/[id]/checkout/actions";
import { StripePaymentForm } from "@/app/(workspace)/account/bookings/[id]/checkout/stripe-payment-form";
import {
  StripeElementsProvider,
  stripeIsConfigured,
} from "@/components/payments/stripe-elements-provider";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export function CheckoutPanel({ bookingId }: { bookingId: string }) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function prepareCheckout() {
    setErrorMessage(null);

    startTransition(async () => {
      const result = await prepareCheckoutAction(bookingId);

      if (!result.ok) {
        setErrorMessage(result.message);
        return;
      }

      setClientSecret(result.clientSecret);
    });
  }

  if (!stripeIsConfigured) {
    return (
      <div className="border border-amber/45 bg-amber/10 p-4" role="status">
        <div className="flex gap-3">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-amber-dark" />
          <div>
            <h2 className="text-sm font-semibold">Stripe configuration required</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              {en.checkout.configurationMissing}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (clientSecret) {
    return (
      <StripeElementsProvider clientSecret={clientSecret}>
        <div>
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-forest" />
            <h2 className="text-sm font-semibold">{en.checkout.cardDetails}</h2>
          </div>
          <StripePaymentForm bookingId={bookingId} />
        </div>
      </StripeElementsProvider>
    );
  }

  return (
    <div>
      <div className="flex gap-3 border border-forest/25 bg-forest/8 p-4">
        <ShieldCheck className="mt-0.5 size-5 shrink-0 text-forest" />
        <p className="text-sm leading-6 text-muted-foreground">
          {en.checkout.stripeNote}
        </p>
      </div>

      {errorMessage ? (
        <p
          className="mt-3 border border-destructive/35 bg-destructive/8 p-3 text-sm text-destructive"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <Button
        className="mt-4 h-11 w-full"
        disabled={isPending}
        onClick={prepareCheckout}
        size="lg"
      >
        <CreditCard data-icon="inline-start" />
        {isPending ? en.checkout.preparing : en.checkout.prepare}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.checkout.preparing : ""}
      </span>
    </div>
  );
}
