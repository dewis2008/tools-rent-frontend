import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { parseApiPayload } from "@/lib/server/api-contract";
import { laravelRequest } from "@/lib/server/laravel";
import type { ApiCollection } from "@/types/api";

const toolSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  name: z.string(),
  description: z.string().nullish(),
  daily_rate: z
    .union([z.string(), z.number()])
    .transform(Number)
    .pipe(z.number().finite().nonnegative()),
  is_available: z.boolean().optional().default(true),
  updated_at: z.string().nullish(),
});

const toolsResponseSchema = z.union([
  z.array(toolSchema),
  z.object({ data: z.array(toolSchema) }).transform(({ data }) => data),
]);

export type Tool = z.infer<typeof toolSchema>;

export async function listTools(): Promise<Tool[]> {
  const payload = await laravelRequest<ApiCollection<unknown>>(
    getServerEnv().LARAVEL_TOOLS_PATH,
  );

  return parseApiPayload(toolsResponseSchema, payload, "tools collection");
}
