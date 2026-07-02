import "server-only";

import { z } from "zod";

const relativePath = z
  .string()
  .startsWith("/", "must start with /")
  .refine((value) => !value.startsWith("//"), "must be a relative API path");

export const serverEnvSchema = z.object({
  LARAVEL_API_URL: z
    .url("must be an absolute URL")
    .refine(
      (value) => ["http:", "https:"].includes(new URL(value).protocol),
      "must use http or https",
    ),
  LARAVEL_LOGIN_PATH: relativePath.default("/api/login"),
  LARAVEL_LOGOUT_PATH: relativePath.default("/api/logout"),
  LARAVEL_TOOLS_PATH: relativePath.default("/api/tools"),
  LARAVEL_TOOL_IMAGE_PATH: relativePath
    .default("/api/tools/:id/image")
    .refine((value) => value.includes(":id"), "must contain :id"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | undefined;

export function parseServerEnv(
  source: NodeJS.ProcessEnv | Record<string, string | undefined>,
): ServerEnv {
  const result = serverEnvSchema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
      .join("; ");

    throw new Error(`Invalid server environment: ${details}`);
  }

  return result.data;
}

export function getServerEnv(): ServerEnv {
  cachedEnv ??= parseServerEnv(process.env);

  return cachedEnv;
}
