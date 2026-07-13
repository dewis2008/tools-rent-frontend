import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { parseApiPayload } from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";

const identifierSchema = z.union([z.string(), z.number()]).transform(String);

export const categorySchema = z.object({
  id: identifierSchema,
  name: z.string(),
  slug: z.string(),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
});

const categoriesResponseSchema = z.union([
  z.array(categorySchema).transform((items) => ({ items, lastPage: 1 })),
  z
    .object({
      data: z.array(categorySchema),
      meta: z.object({ last_page: z.number().int().positive() }).optional(),
      last_page: z.number().int().positive().optional(),
    })
    .transform((response) => ({
      items: response.data,
      lastPage: response.meta?.last_page ?? response.last_page ?? 1,
    })),
]);

export type Category = z.infer<typeof categorySchema>;
export type CreateCategoryInput = Pick<Category, "name" | "slug">;
export type UpdateCategoryInput = Partial<CreateCategoryInput>;

async function getCategoryPage(page: number) {
  const path = withQuery(getServerEnv().LARAVEL_CATEGORIES_PATH, { page });
  const payload = await laravelRequest<unknown>(path, { auth: "optional" });

  return parseApiPayload(
    categoriesResponseSchema,
    payload,
    "categories collection",
  );
}

export async function listCategories(): Promise<Category[]> {
  const firstPage = await getCategoryPage(1);
  const remainingPages = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.lastPage - 1) },
      (_, index) => getCategoryPage(index + 2),
    ),
  );

  return [firstPage, ...remainingPages]
    .flatMap(({ items }) => items)
    .sort((left, right) => left.name.localeCompare(right.name, "en"));
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<Category> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_CATEGORIES_PATH,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );

  return parseApiPayload(categorySchema, payload, "category");
}

export async function updateCategory(
  id: string,
  input: UpdateCategoryInput,
): Promise<Category> {
  const path = `${getServerEnv().LARAVEL_CATEGORIES_PATH}/${encodeURIComponent(id)}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return parseApiPayload(categorySchema, payload, "category");
}

export async function deleteCategory(id: string): Promise<void> {
  const path = `${getServerEnv().LARAVEL_CATEGORIES_PATH}/${encodeURIComponent(id)}`;

  await laravelRequest<void>(path, { method: "DELETE" });
}
