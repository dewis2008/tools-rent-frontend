import "server-only";

import { z } from "zod";

import { laravelRequest } from "@/lib/server/laravel";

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
  const payload = await laravelRequest<unknown>(
    process.env.LARAVEL_TOOLS_PATH ?? "/api/tools",
  );

  return toolsResponseSchema.parse(payload);
}

export function toolImageUrl(toolId: string): string {
  return `/api/tool-images/${encodeURIComponent(toolId)}`;
}
