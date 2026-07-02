import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { userSchema } from "@/features/auth/api";
import { parseApiPayload } from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";

const identifierSchema = z.union([z.string(), z.number()]).transform(String);
const decimalSchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite());

export const vendorSchema = z.object({
  id: identifierSchema,
  user_id: identifierSchema,
  business_name: z.string(),
  company_code: z.string().nullish(),
  vat_code: z.string().nullish(),
  verification_status: z.enum(["pending", "approved", "rejected"]),
  rating: decimalSchema.nullish(),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
  user: userSchema.nullish(),
});

const vendorsResponseSchema = z.union([
  z.array(vendorSchema),
  z.object({ data: z.array(vendorSchema) }).transform(({ data }) => data),
]);

export type Vendor = z.infer<typeof vendorSchema>;

export async function getMyVendorProfile(): Promise<Vendor | null> {
  const path = withQuery(getServerEnv().LARAVEL_VENDORS_PATH, { page_size: 1 });
  const payload = await laravelRequest<unknown>(path);
  const vendors = parseApiPayload(
    vendorsResponseSchema,
    payload,
    "vendor profile collection",
  );

  return vendors[0] ?? null;
}
