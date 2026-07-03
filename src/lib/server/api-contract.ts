import "server-only";

import { z } from "zod";

import type { Paginated } from "@/types/api";

export const apiIdentifierSchema = z
  .union([z.string(), z.number()])
  .transform(String);

const paginationMetadataSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().positive(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
});

export function paginatedApiResourceSchema<T extends z.ZodType>(
  itemSchema: T,
) {
  return z.union([
    z.array(itemSchema).transform(
      (items): Paginated<z.output<T>> => ({
        items,
        pagination: {
          currentPage: 1,
          lastPage: 1,
          perPage: items.length || 1,
          total: items.length,
        },
      }),
    ),
    z
      .object({
        data: z.array(itemSchema),
        meta: paginationMetadataSchema.optional(),
        current_page: z.number().int().positive().optional(),
        last_page: z.number().int().positive().optional(),
        per_page: z.number().int().positive().optional(),
        total: z.number().int().nonnegative().optional(),
      })
      .transform((response): Paginated<z.output<T>> => {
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
}

export class ApiContractError extends Error {
  constructor(resource: string, cause: z.ZodError) {
    super(`The API returned an invalid ${resource}.`, { cause });
    this.name = "ApiContractError";
  }
}

export function parseApiPayload<T>(
  schema: z.ZodType<T>,
  payload: unknown,
  resource: string,
): T {
  const result = schema.safeParse(payload);

  if (!result.success) {
    throw new ApiContractError(resource, result.error);
  }

  return result.data;
}
