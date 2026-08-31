import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { userSchema } from "@/features/auth/api";
import {
  apiIdentifierSchema,
  paginatedApiResourceSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";
import type { ApiIdentifier, Paginated } from "@/types/api";

const decimalSchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite());

export const vendorSchema = z.object({
  id: apiIdentifierSchema,
  user_id: apiIdentifierSchema,
  business_name: z.string(),
  company_code: z.string().nullish(),
  vat_code: z.string().nullish(),
  verification_status: z.enum(["pending", "approved", "rejected"]),
  rating: decimalSchema.nullish(),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
  user: userSchema.nullish(),
});

export const vendorSummarySchema = z.object({
  id: apiIdentifierSchema,
  business_name: z.string(),
  rating: decimalSchema.nullish(),
  verification_status: z.enum(["pending", "approved", "rejected"]),
});

export const publicVendorSummarySchema = vendorSummarySchema.extend({
  verification_status: z.literal("approved"),
});

export const publicVendorSchema = publicVendorSummarySchema.extend({
  active_tools_count: z.number().int().nonnegative(),
});

const vendorsResponseSchema = paginatedApiResourceSchema(vendorSchema);
const publicVendorsResponseSchema = paginatedApiResourceSchema(
  publicVendorSchema.extend({ rating: decimalSchema }),
);

export type Vendor = z.infer<typeof vendorSchema>;
export type VendorSummary = z.infer<typeof vendorSummarySchema>;
export type PublicVendorSummary = z.infer<typeof publicVendorSummarySchema>;
export type PublicVendorProfile = z.infer<typeof publicVendorSchema>;
export type PublicVendor = z.infer<typeof publicVendorsResponseSchema> extends Paginated<infer Item>
  ? Item
  : never;
const vendorPayoutStatusSchema = z.object({
  account_id: z.string().nullable(),
  account_status: z.string(),
  transfers_status: z.string(),
  ready_for_payouts: z.boolean(),
  pending_payouts: z.number().int().nonnegative().optional(),
});
const vendorPayoutStatusResponseSchema = z.object({ data: vendorPayoutStatusSchema });
const vendorPayoutOnboardingResponseSchema = z.object({
  data: z.object({ account_id: z.string(), url: z.string().url() }),
});
export type VendorPayoutStatus = z.infer<typeof vendorPayoutStatusSchema>;
export type VendorListParameters = {
  direction?: "asc" | "desc";
  maxRating?: number;
  minRating?: number;
  page?: number;
  pageSize?: number;
  query?: string;
  sort?: "business_name" | "created_at" | "rating" | "verification_status";
  userStatus?: NonNullable<Vendor["user"]>["status"];
  verificationStatus?: Vendor["verification_status"];
};
export type CreateVendorInput = {
  business_name: string;
  company_code?: null | string;
  vat_code?: null | string;
};
export type UpdateVendorInput = Partial<CreateVendorInput> & {
  rating?: null | number;
  verification_status?: Vendor["verification_status"];
};

export async function listVendors(
  parameters: VendorListParameters = {},
): Promise<Paginated<Vendor>> {
  const path = withQuery(getServerEnv().LARAVEL_VENDORS_PATH, {
    max_rating: parameters.maxRating,
    min_rating: parameters.minRating,
    page: parameters.page,
    page_size: parameters.pageSize,
    query: parameters.query,
    sort_by: parameters.sort,
    sort_direction: parameters.direction,
    user_status: parameters.userStatus,
    verification_status: parameters.verificationStatus,
  });
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(
    vendorsResponseSchema,
    payload,
    "vendor profile collection",
  );
}

export async function listPublicVendors(
  parameters: Pick<VendorListParameters, "page" | "pageSize"> = {},
): Promise<Paginated<PublicVendor>> {
  const path = withQuery(`${getServerEnv().LARAVEL_VENDORS_PATH}/public`, {
    page: parameters.page,
    page_size: parameters.pageSize,
  });
  const payload = await laravelRequest<unknown>(path, { auth: "none" });

  return parseApiPayload(
    publicVendorsResponseSchema,
    payload,
    "public vendor collection",
  );
}

export async function getPublicVendor(
  id: ApiIdentifier,
): Promise<PublicVendorProfile> {
  const path = `${getServerEnv().LARAVEL_VENDORS_PATH}/public/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path, { auth: "none" });

  return parseApiPayload(publicVendorSchema, payload, "public vendor profile");
}

export async function getMyVendorProfile(): Promise<Vendor | null> {
  const payload = await laravelRequest<unknown>(
    `${getServerEnv().LARAVEL_VENDORS_PATH}/me`,
  );

  if (payload === null || payload === undefined) {
    return null;
  }

  return parseApiPayload(vendorSchema, payload, "vendor profile");
}

export async function getMyVendorPayoutStatus(): Promise<VendorPayoutStatus> {
  const payload = await laravelRequest<unknown>('/api/v1/vendors/me/payouts');

  return parseApiPayload(
    vendorPayoutStatusResponseSchema,
    payload,
    "vendor payout status",
  ).data;
}

export async function createVendorPayoutOnboardingLink(): Promise<string> {
  const payload = await laravelRequest<unknown>('/api/v1/vendors/me/payouts/onboarding-link', {
    method: "POST",
  });

  return parseApiPayload(
    vendorPayoutOnboardingResponseSchema,
    payload,
    "vendor payout onboarding link",
  ).data.url;
}

export async function getVendor(id: ApiIdentifier): Promise<Vendor> {
  const path = `${getServerEnv().LARAVEL_VENDORS_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(vendorSchema, payload, "vendor profile");
}

export async function createVendor(
  input: CreateVendorInput,
): Promise<Vendor> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_VENDORS_PATH,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );

  return parseApiPayload(vendorSchema, payload, "vendor profile");
}

export async function updateVendor(
  id: ApiIdentifier,
  input: UpdateVendorInput,
): Promise<Vendor> {
  const path = `${getServerEnv().LARAVEL_VENDORS_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return parseApiPayload(vendorSchema, payload, "vendor profile");
}

export async function deleteVendor(id: ApiIdentifier): Promise<void> {
  const path = `${getServerEnv().LARAVEL_VENDORS_PATH}/${encodeURIComponent(String(id))}`;

  await laravelRequest<void>(path, { method: "DELETE" });
}
