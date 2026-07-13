import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { userSchema } from "@/features/auth/api";
import { bookingRequestSchema, type BookingRequestInput } from "@/features/bookings/schema";
import { paymentSchema } from "@/features/payments/api";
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

const lockCodeSchema = z.object({
  id: identifierSchema,
  status: z.enum(["generated", "sent", "active", "expired", "revoked"]),
  valid_from: z.string(),
  valid_until: z.string(),
});

export const bookingSchema = z.object({
  id: identifierSchema,
  tool_id: identifierSchema,
  customer_id: identifierSchema,
  vendor_id: identifierSchema,
  start_at: z.string(),
  end_at: z.string(),
  status: z.enum(["pending", "paid", "active", "completed", "cancelled"]),
  expires_at: z.string().nullish(),
  rental_price: moneySchema,
  deposit_amount: moneySchema,
  platform_fee: moneySchema,
  vendor_amount: moneySchema,
  total_amount: moneySchema,
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
  tool: toolSchema.nullish(),
  customer: userSchema.nullish(),
  vendor: vendorSchema.nullish(),
  payment: paymentSchema.nullish(),
  lock_code: lockCodeSchema.nullish(),
});

const paginationSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

const bookingsResponseSchema = z
  .object({
    data: z.array(bookingSchema),
    meta: paginationSchema.optional(),
    current_page: z.number().int().positive().optional(),
    last_page: z.number().int().positive().optional(),
    per_page: z.number().int().positive().optional(),
    total: z.number().int().nonnegative().optional(),
  })
  .transform((response) => {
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

export type Booking = z.infer<typeof bookingSchema>;
export type BookingListParameters = {
  customerId?: string;
  dateFrom?: string;
  dateTo?: string;
  direction?: "asc" | "desc";
  page?: number;
  pageSize?: number;
  query?: string;
  sort?: "created_at" | "end_at" | "start_at" | "status" | "total_amount";
  status?: Booking["status"];
  toolId?: string;
  vendorId?: string;
};

export async function listBookings(
  parameters: BookingListParameters = {},
): Promise<Paginated<Booking>> {
  const path = withQuery(getServerEnv().LARAVEL_BOOKINGS_PATH, {
    customer_id: parameters.customerId,
    date_from: parameters.dateFrom,
    date_to: parameters.dateTo,
    page: parameters.page,
    page_size: parameters.pageSize,
    query: parameters.query,
    sort_by: parameters.sort,
    sort_direction: parameters.direction,
    status: parameters.status,
    tool_id: parameters.toolId,
    vendor_id: parameters.vendorId,
  });
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(bookingsResponseSchema, payload, "bookings collection");
}

export async function getBooking(id: string): Promise<Booking> {
  const path = `${getServerEnv().LARAVEL_BOOKINGS_PATH}/${encodeURIComponent(id)}`;
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(bookingSchema, payload, "booking");
}

export async function createBooking(input: BookingRequestInput): Promise<Booking> {
  const validated = bookingRequestSchema.parse(input);
  const payload = await laravelRequest<unknown>(getServerEnv().LARAVEL_BOOKINGS_PATH, {
    body: JSON.stringify(validated),
    method: "POST",
  });

  return parseApiPayload(bookingSchema, payload, "booking");
}

export async function updateBookingStatus(
  id: string,
  status: Extract<Booking["status"], "active" | "cancelled" | "completed">,
): Promise<Booking> {
  const path = `${getServerEnv().LARAVEL_BOOKINGS_PATH}/${encodeURIComponent(id)}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify({ status }),
    method: "PATCH",
  });

  return parseApiPayload(bookingSchema, payload, "updated booking");
}
