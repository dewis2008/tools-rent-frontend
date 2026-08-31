import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { categorySchema } from "@/features/categories/api";
import { vendorSummarySchema } from "@/features/vendors/api";
import {
  apiIdentifierSchema,
  paginatedApiResourceSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";
import type { ApiIdentifier, Paginated } from "@/types/api";

const moneySchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite().nonnegative());

const latitudeSchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite().min(-90).max(90));

const longitudeSchema = z
  .union([z.string(), z.number()])
  .transform(Number)
  .pipe(z.number().finite().min(-180).max(180));

export const toolImageSchema = z.object({
  id: apiIdentifierSchema,
  tool_id: apiIdentifierSchema,
  is_main: z.boolean(),
  sort_order: z.number().int().nonnegative(),
  created_at: z.string().nullish(),
  url: z.string().url(),
});

export const toolSchema = z.object({
  id: apiIdentifierSchema,
  vendor_id: apiIdentifierSchema,
  category_id: apiIdentifierSchema,
  title: z.string(),
  description: z.string().nullish(),
  price_per_day: moneySchema,
  deposit_amount: moneySchema,
  city: z.string(),
  map_latitude: latitudeSchema.nullish(),
  map_longitude: longitudeSchema.nullish(),
  status: z.enum(["pending", "active", "inactive", "rejected"]),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
  vendor: vendorSummarySchema.nullish(),
  category: categorySchema.nullish(),
  main_image: toolImageSchema.nullish(),
  images: z.array(toolImageSchema).optional().default([]),
  address: z.string().nullish(),
});

const toolsResponseSchema = paginatedApiResourceSchema(toolSchema);

const availabilitySchema = z.object({
  tool_id: apiIdentifierSchema,
  start_at: z.string(),
  end_at: z.string(),
  available: z.boolean(),
});

export type Tool = z.infer<typeof toolSchema>;
export type ToolAvailability = z.infer<typeof availabilitySchema>;
export type CreateToolInput = {
  address?: null | string;
  category_id: ApiIdentifier;
  city: string;
  deposit_amount?: number;
  description?: null | string;
  price_per_day: number;
  map_latitude?: null | number;
  map_longitude?: null | number;
  status?: Tool["status"];
  title: string;
  vendor_id: ApiIdentifier;
};
export type UpdateToolInput = Partial<CreateToolInput>;
export type ToolListParameters = {
  category?: string;
  city?: string;
  direction?: "asc" | "desc";
  maxPrice?: number;
  minPrice?: number;
  page?: number;
  pageSize?: number;
  query?: string;
  sort?: "city" | "created_at" | "price" | "status" | "title";
  status?: Tool["status"];
  vendorId?: string;
};

export async function listTools(
  parameters: ToolListParameters = {},
  auth: "none" | "optional" | "required" = "optional",
): Promise<Paginated<Tool>> {
  const path = withQuery(getServerEnv().LARAVEL_TOOLS_PATH, {
    category: parameters.category,
    city: parameters.city,
    sort_direction: parameters.direction,
    max_price: parameters.maxPrice,
    min_price: parameters.minPrice,
    page: parameters.page,
    page_size: parameters.pageSize,
    query: parameters.query,
    sort_by: parameters.sort,
    status: parameters.status,
    vendor_id: parameters.vendorId,
  });
  const payload = await laravelRequest<unknown>(path, { auth });

  return parseApiPayload(toolsResponseSchema, payload, "tools collection");
}

export async function getTool(
  id: string,
  auth: "none" | "optional" | "required" = "optional",
): Promise<Tool> {
  const path = `${getServerEnv().LARAVEL_TOOLS_PATH}/${encodeURIComponent(id)}`;
  const payload = await laravelRequest<unknown>(path, { auth });

  return parseApiPayload(toolSchema, payload, "tool");
}

export async function getToolAvailability(
  id: string,
  startAt: string,
  endAt: string,
): Promise<ToolAvailability> {
  const path = withQuery(
    `${getServerEnv().LARAVEL_TOOLS_PATH}/${encodeURIComponent(id)}/availability`,
    { end_at: endAt, start_at: startAt },
  );
  const payload = await laravelRequest<unknown>(path, { auth: "optional" });

  return parseApiPayload(availabilitySchema, payload, "tool availability");
}

export async function createTool(input: CreateToolInput): Promise<Tool> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_TOOLS_PATH,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );

  return parseApiPayload(toolSchema, payload, "tool");
}

export async function updateTool(
  id: ApiIdentifier,
  input: UpdateToolInput,
): Promise<Tool> {
  const path = `${getServerEnv().LARAVEL_TOOLS_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return parseApiPayload(toolSchema, payload, "tool");
}

export async function deleteTool(id: ApiIdentifier): Promise<void> {
  const path = `${getServerEnv().LARAVEL_TOOLS_PATH}/${encodeURIComponent(String(id))}`;

  await laravelRequest<void>(path, { method: "DELETE" });
}
