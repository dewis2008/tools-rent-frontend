import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { userSchema } from "@/features/auth/api";
import { toolSchema } from "@/features/tools/api";
import { vendorSchema } from "@/features/vendors/api";
import { parseApiPayload } from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";
import type { Paginated } from "@/types/api";

const identifierSchema = z.union([z.string(), z.number()]).transform(String);
const moneySchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite().nonnegative());

const paymentBookingSchema = z.object({
  id: identifierSchema,
  tool_id: identifierSchema,
  customer_id: identifierSchema,
  vendor_id: identifierSchema,
  start_at: z.string(),
  end_at: z.string(),
  status: z.enum(["pending", "paid", "active", "completed", "cancelled"]),
  total_amount: moneySchema,
});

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
  booking: paymentBookingSchema.nullish(),
  customer: userSchema.nullish(),
  tool: toolSchema.nullish(),
  vendor: vendorSchema.nullish(),
});

const stripeIntentResponseSchema = z.object({
  client_secret: z.string().min(1),
  payment: paymentSchema,
});

export type Payment = z.infer<typeof paymentSchema>;
export type StripeIntentResult = z.infer<typeof stripeIntentResponseSchema>;
export type UpdatePaymentInput = {
  status: Extract<Payment["status"], "failed" | "paid" | "pending" | "refunded">;
};
export type PaymentListParameters = {
  currency?: string;
  maxAmount?: number;
  minAmount?: number;
  page?: number;
  pageSize?: number;
  provider?: string;
  query?: string;
  status?: Payment["status"];
};

const paginationSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

const paymentsResponseSchema = z
  .object({
    data: z.array(paymentSchema),
    meta: paginationSchema.optional(),
    current_page: z.number().int().positive().optional(),
    last_page: z.number().int().positive().optional(),
    per_page: z.number().int().positive().optional(),
    total: z.number().int().nonnegative().optional(),
  })
  .transform((response): Paginated<Payment> => {
    const pagination = response.meta ?? response;

    return {
      items: response.data,
      pagination: {
        currentPage: pagination.current_page ?? 1,
        lastPage: pagination.last_page ?? 1,
        perPage: pagination.per_page ?? (response.data.length || 1),
        total: pagination.total ?? response.data.length,
      },
    };
  });

export async function listPayments(
  parameters: PaymentListParameters = {},
): Promise<Paginated<Payment>> {
  const path = withQuery(getServerEnv().LARAVEL_PAYMENTS_PATH, {
    currency: parameters.currency,
    max_amount: parameters.maxAmount,
    min_amount: parameters.minAmount,
    page: parameters.page,
    page_size: parameters.pageSize,
    provider: parameters.provider,
    query: parameters.query,
    status: parameters.status,
  });
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(paymentsResponseSchema, payload, "payments collection");
}

export async function getPayment(id: string): Promise<Payment> {
  const path = `${getServerEnv().LARAVEL_PAYMENTS_PATH}/${encodeURIComponent(id)}`;
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(paymentSchema, payload, "payment");
}

export async function updatePayment(
  id: string,
  input: UpdatePaymentInput,
): Promise<Payment> {
  const path = `${getServerEnv().LARAVEL_PAYMENTS_PATH}/${encodeURIComponent(id)}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return parseApiPayload(paymentSchema, payload, "updated payment");
}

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
