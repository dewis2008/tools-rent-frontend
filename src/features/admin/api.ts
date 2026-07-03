import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { parseApiPayload } from "@/lib/server/api-contract";
import { laravelRequest } from "@/lib/server/laravel";

export const adminSummarySchema = z.object({
  active_bookings: z.number().int().nonnegative(),
  bookings: z.number().int().nonnegative(),
  categories: z.number().int().nonnegative(),
  payments: z.number().int().nonnegative(),
  pending_tools: z.number().int().nonnegative(),
  pending_vendors: z.number().int().nonnegative(),
  tools: z.number().int().nonnegative(),
  users: z.number().int().nonnegative(),
  vendors: z.number().int().nonnegative(),
});

export type AdminSummary = z.infer<typeof adminSummarySchema>;

export async function getAdminSummary(): Promise<AdminSummary> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_ADMIN_SUMMARY_PATH,
  );

  return parseApiPayload(adminSummarySchema, payload, "admin summary");
}
