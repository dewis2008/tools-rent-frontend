import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { categorySchema } from "@/features/categories/api";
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

export const toolImageSchema = z.object({
  id: identifierSchema,
  tool_id: identifierSchema,
  is_main: z.boolean(),
  sort_order: z.number().int().nonnegative(),
  created_at: z.string().nullish(),
  url: z.string().url(),
});

export const toolSchema = z.object({
  id: identifierSchema,
  vendor_id: identifierSchema,
  category_id: identifierSchema,
  title: z.string(),
  description: z.string().nullish(),
  price_per_day: moneySchema,
  deposit_amount: moneySchema,
  city: z.string(),
  status: z.enum(["pending", "active", "inactive", "rejected"]),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
  vendor: vendorSchema.nullish(),
  category: categorySchema.nullish(),
  main_image: toolImageSchema.nullish(),
  images: z.array(toolImageSchema).optional().default([]),
  address: z.string().nullish(),
});

const paginationSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

const toolsResponseSchema = z.union([
  z.array(toolSchema).transform((items) => ({
    items,
    pagination: {
      currentPage: 1,
      lastPage: 1,
      perPage: items.length || 1,
      total: items.length,
    },
  })),
  z
    .object({
      data: z.array(toolSchema),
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
    }),
]);

const availabilitySchema = z.object({
  tool_id: identifierSchema,
  start_at: z.string(),
  end_at: z.string(),
  available: z.boolean(),
});

export type Tool = z.infer<typeof toolSchema>;
export type ToolAvailability = z.infer<typeof availabilitySchema>;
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
  auth: "optional" | "required" = "optional",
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
  auth: "optional" | "required" = "optional",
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
