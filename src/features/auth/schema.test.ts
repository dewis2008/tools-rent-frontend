import { describe, expect, it } from "vitest";

import { registerSchema } from "@/features/auth/schema";

describe("registerSchema", () => {
  it("requires matching passwords", () => {
    const result = registerSchema.safeParse({
      email: "customer@example.com",
      name: "Customer Example",
      password: "password-one",
      password_confirmation: "password-two",
      phone: "",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.password_confirmation).toContain(
      "Passwords do not match.",
    );
  });
});
