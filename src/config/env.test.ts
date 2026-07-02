import { describe, expect, it } from "vitest";

import { parseServerEnv } from "@/config/env";

describe("parseServerEnv", () => {
  it("applies safe API path defaults", () => {
    expect(
      parseServerEnv({ LARAVEL_API_URL: "https://api.tools.test" }),
    ).toMatchObject({
      LARAVEL_LOGIN_PATH: "/api/login",
      LARAVEL_LOGOUT_PATH: "/api/logout",
      LARAVEL_TOOL_IMAGE_PATH: "/api/tools/:id/image",
      LARAVEL_TOOLS_PATH: "/api/tools",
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
});
