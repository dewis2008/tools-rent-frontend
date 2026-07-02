"use client";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { ReactNode } from "react";

import { publicEnv } from "@/config/public-env";

const publishableKey = publicEnv.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripe = publishableKey ? loadStripe(publishableKey) : null;

export const stripeIsConfigured = Boolean(publishableKey);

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
    <Elements
      options={{
        appearance: {
          labels: "above",
          theme: "stripe",
          variables: {
            borderRadius: "2px",
            colorBackground: "#f7f2e8",
            colorDanger: "#a54334",
            colorPrimary: "#d99000",
            colorText: "#252925",
            colorTextSecondary: "#696d66",
            fontFamily: "Geist, sans-serif",
            spacingUnit: "4px",
          },
        },
        clientSecret,
        loader: "auto",
      }}
      stripe={stripe}
    >
      {children}
    </Elements>
  );
}
