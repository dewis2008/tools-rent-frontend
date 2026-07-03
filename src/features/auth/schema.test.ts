import { describe, expect, it } from "vitest";

import { registerSchema } from "@/features/auth/schema";

const validBase = {
  email: "customer@example.com",
  name: "Customer Example",
  password: "password-one",
  password_confirmation: "password-one",
  phone: "",
};

describe("registerSchema", () => {
  it("requires matching passwords", () => {
    const result = registerSchema.safeParse({
      ...validBase,
      password_confirmation: "password-two",
      role: "customer",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.password_confirmation).toContain(
      "Passwords do not match.",
    );
  });

  it("accepts the customer role", () => {
    const result = registerSchema.safeParse({ ...validBase, role: "customer" });

    expect(result.success).toBe(true);
    expect(result.data?.role).toBe("customer");
  });

  it("accepts the vendor role", () => {
    const result = registerSchema.safeParse({ ...validBase, role: "vendor" });

    expect(result.success).toBe(true);
    expect(result.data?.role).toBe("vendor");
  });

  it("rejects the admin role", () => {
    const result = registerSchema.safeParse({ ...validBase, role: "admin" });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.role).toBeDefined();
  });

  it("requires a role", () => {
    const result = registerSchema.safeParse({
      email: validBase.email,
      name: validBase.name,
      password: validBase.password,
      password_confirmation: validBase.password_confirmation,
      phone: "",
      role: undefined,
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.role).toBeDefined();
  });
});
