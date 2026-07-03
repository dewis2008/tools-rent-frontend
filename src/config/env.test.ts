import { describe, expect, it } from "vitest";

import { parseServerEnv } from "@/config/env";

describe("parseServerEnv", () => {
  it("uses the conventional local Laravel URL when none is configured", () => {
    expect(parseServerEnv({})).toMatchObject({
      LARAVEL_API_URL: "http://127.0.0.1:8000",
    });
  });

  it("applies safe API path defaults", () => {
    expect(
      parseServerEnv({ LARAVEL_API_URL: "https://api.tools.test" }),
    ).toMatchObject({
      LARAVEL_CATEGORIES_PATH: "/api/v1/categories",
      LARAVEL_BOOKINGS_PATH: "/api/v1/bookings",
      LARAVEL_ADMIN_SUMMARY_PATH: "/api/v1/admin/summary",
      LARAVEL_EMAIL_VERIFICATION_NOTIFICATION_PATH:
        "/api/v1/auth/email/verification-notification",
      LARAVEL_EMAIL_VERIFICATION_PATH:
        "/api/v1/auth/email/verify/:id/:hash",
      LARAVEL_LOGIN_PATH: "/api/v1/auth/login",
      LARAVEL_LOCK_CODES_PATH: "/api/v1/lock-codes",
      LARAVEL_LOGOUT_PATH: "/api/v1/auth/logout",
      LARAVEL_ME_PATH: "/api/v1/auth/me",
      LARAVEL_PASSWORD_FORGOT_PATH: "/api/v1/auth/forgot-password",
      LARAVEL_PASSWORD_RESET_PATH: "/api/v1/auth/reset-password",
      LARAVEL_PAYMENTS_PATH: "/api/v1/payments",
      LARAVEL_REGISTER_PATH: "/api/v1/auth/register",
      LARAVEL_TOOL_IMAGE_PATH: "/api/v1/tool-images/:id/file",
      LARAVEL_TOOL_IMAGES_PATH: "/api/v1/tool-images",
      LARAVEL_TOOLS_PATH: "/api/v1/tools",
      LARAVEL_USERS_PATH: "/api/v1/users",
      LARAVEL_VENDORS_PATH: "/api/v1/vendors",
    });
  });

  it("rejects external request paths", () => {
    expect(() =>
      parseServerEnv({
        LARAVEL_API_URL: "https://api.tools.test",
        LARAVEL_TOOLS_PATH: "https://other.test/tools",
      }),
    ).toThrow("Invalid server environment");
  });

  it("requires the tool image identifier placeholder", () => {
    expect(() =>
      parseServerEnv({
        LARAVEL_API_URL: "https://api.tools.test",
        LARAVEL_TOOL_IMAGE_PATH: "/api/tools/image",
      }),
    ).toThrow("must contain :id");
  });

  it("requires both email verification placeholders", () => {
    expect(() =>
      parseServerEnv({
        LARAVEL_API_URL: "https://api.tools.test",
        LARAVEL_EMAIL_VERIFICATION_PATH: "/api/auth/email/verify/:id",
      }),
    ).toThrow("must contain :id and :hash");
  });
});
