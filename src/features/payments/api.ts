import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { parseApiPayload } from "@/lib/server/api-contract";
import { laravelRequest } from "@/lib/server/laravel";

const identifierSchema = z.union([z.string(), z.number()]).transform(String);
const moneySchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite().nonnegative());

export const paymentSchema = z.object({
  id: identifierSchema,
  booking_id: identifierSchema,
  customer_id: identifierSchema,
  provider: z.string(),
  provider_payment_id: z.string().nullish(),
  provider_refund_id: z.string().nullish(),
  refund_attempts: z.number().int().nonnegative(),
  status: z.enum([
    "pending",
    "paid",
    "failed",
    "refund_pending",
    "refund_failed",
    "refunded",
  ]),
  amount: moneySchema,
  currency: z.string().length(3),
  paid_at: z.string().nullish(),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
});

const stripeIntentResponseSchema = z.object({
  client_secret: z.string().min(1),
  payment: paymentSchema,
});

export type Payment = z.infer<typeof paymentSchema>;
export type StripeIntentResult = z.infer<typeof stripeIntentResponseSchema>;

export async function createPayment(bookingId: string): Promise<Payment> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_PAYMENTS_PATH,
    {
      body: JSON.stringify({ booking_id: bookingId, provider: "stripe" }),
      method: "POST",
    },
  );

  return parseApiPayload(paymentSchema, payload, "payment");
}

export async function createStripePaymentIntent(
  paymentId: string,
): Promise<StripeIntentResult> {
  const path = `${getServerEnv().LARAVEL_PAYMENTS_PATH}/${encodeURIComponent(paymentId)}/stripe-payment-intent`;
  const payload = await laravelRequest<unknown>(path, { method: "POST" });

  return parseApiPayload(
    stripeIntentResponseSchema,
    payload,
    "Stripe payment intent",
  );
}
