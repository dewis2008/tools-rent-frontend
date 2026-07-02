"use client";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { ReactNode } from "react";

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripe = publishableKey ? loadStripe(publishableKey) : null;

export function StripeElementsProvider({
  children,
  clientSecret,
}: {
  children: ReactNode;
  clientSecret: string;
}) {
  if (!stripe) {
    throw new Error("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is not configured.");
  }

  return (
    <Elements options={{ clientSecret }} stripe={stripe}>
      {children}
    </Elements>
  );
}
