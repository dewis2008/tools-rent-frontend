import "server-only";

import { z } from "zod";

const relativePath = z
  .string()
  .startsWith("/", "must start with /")
  .refine((value) => !value.startsWith("//"), "must be a relative API path");

export const serverEnvSchema = z.object({
  LARAVEL_API_URL: z
    .preprocess((value) => (value === "" ? undefined : value), z.string())
    .default("http://127.0.0.1:8000")
    .pipe(z.url("must be an absolute URL"))
    .refine(
      (value) => ["http:", "https:"].includes(new URL(value).protocol),
      "must use http or https",
    ),
  LARAVEL_LOGIN_PATH: relativePath.default("/api/v1/auth/login"),
  LARAVEL_REGISTER_PATH: relativePath.default("/api/v1/auth/register"),
  LARAVEL_LOGOUT_PATH: relativePath.default("/api/v1/auth/logout"),
  LARAVEL_ME_PATH: relativePath.default("/api/v1/auth/me"),
  LARAVEL_PASSWORD_FORGOT_PATH: relativePath.default(
    "/api/v1/auth/forgot-password",
  ),
  LARAVEL_PASSWORD_RESET_PATH: relativePath.default(
    "/api/v1/auth/reset-password",
  ),
  LARAVEL_EMAIL_VERIFICATION_NOTIFICATION_PATH: relativePath.default(
    "/api/v1/auth/email/verification-notification",
  ),
  LARAVEL_EMAIL_VERIFICATION_PATH: relativePath
    .default("/api/v1/auth/email/verify/:id/:hash")
    .refine(
      (value) => value.includes(":id") && value.includes(":hash"),
      "must contain :id and :hash",
    ),
  LARAVEL_ADMIN_SUMMARY_PATH: relativePath.default("/api/v1/admin/summary"),
  LARAVEL_USERS_PATH: relativePath.default("/api/v1/users"),
  LARAVEL_BOOKINGS_PATH: relativePath.default("/api/v1/bookings"),
  LARAVEL_PAYMENTS_PATH: relativePath.default("/api/v1/payments"),
  LARAVEL_TOOLS_PATH: relativePath.default("/api/v1/tools"),
  LARAVEL_CATEGORIES_PATH: relativePath.default("/api/v1/categories"),
  LARAVEL_VENDORS_PATH: relativePath.default("/api/v1/vendors"),
  LARAVEL_LOCK_CODES_PATH: relativePath.default("/api/v1/lock-codes"),
  LARAVEL_TOOL_IMAGES_PATH: relativePath.default("/api/v1/tool-images"),
  LARAVEL_TOOL_IMAGE_PATH: relativePath
    .default("/api/v1/tool-images/:id/file")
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
