"use client";

import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export function StripePaymentForm({ bookingId }: { bookingId: string }) {
  const elements = useElements();
  const router = useRouter();
  const stripe = useStripe();
  const [isReady, setIsReady] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!stripe || !elements) return;

    setErrorMessage(null);
    setIsSubmitting(true);

    const result = await stripe.confirmPayment({
      confirmParams: {
        return_url: `${window.location.origin}/account/bookings/${bookingId}/payment-return`,
      },
      elements,
      redirect: "if_required",
    });

    if (result.error) {
      setErrorMessage(
        result.error.message ?? "Stripe could not confirm this payment.",
      );
      setIsSubmitting(false);
      return;
    }

    const query = result.paymentIntent?.id
      ? `?payment_intent=${encodeURIComponent(result.paymentIntent.id)}`
      : "";

    router.replace(
      `/account/bookings/${bookingId}/payment-return${query}`,
    );
    router.refresh();
  }

  return (
    <form aria-busy={isSubmitting} className="mt-5" onSubmit={handleSubmit}>
      <div className="border border-charcoal/25 bg-bone p-4">
        <PaymentElement
          onReady={() => setIsReady(true)}
          options={{ layout: "tabs" }}
        />
      </div>

      {errorMessage ? (
        <p
          className="mt-3 border border-destructive/35 bg-destructive/8 p-3 text-sm text-destructive"
          role="alert"
        >
          {errorMessage}
        </p>
      ) : null}

      <span aria-live="polite" className="sr-only">
        {isSubmitting ? en.checkout.processing : ""}
      </span>

      <Button
        className="mt-4 h-11 w-full"
        disabled={!stripe || !isReady || isSubmitting}
        size="lg"
        type="submit"
      >
        <LockKeyhole data-icon="inline-start" />
        {isSubmitting ? en.checkout.processing : en.checkout.completePayment}
      </Button>
    </form>
  );
}
