import { describe, expect, it } from "vitest";

import {
  forgotPasswordSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/features/auth/schema";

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

describe("forgotPasswordSchema", () => {
  it("accepts a valid email", () => {
    const result = forgotPasswordSchema.safeParse({
      email: "customer@example.com",
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = forgotPasswordSchema.safeParse({ email: "not-an-email" });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.email).toBeDefined();
  });
});

const validResetBase = {
  email: "customer@example.com",
  token: "valid-reset-token",
  password: "password-one",
  password_confirmation: "password-one",
};

describe("resetPasswordSchema", () => {
  it("accepts a valid reset payload", () => {
    const result = resetPasswordSchema.safeParse(validResetBase);

    expect(result.success).toBe(true);
  });

  it("requires matching passwords", () => {
    const result = resetPasswordSchema.safeParse({
      ...validResetBase,
      password_confirmation: "password-two",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.password_confirmation).toContain(
      "Passwords do not match.",
    );
  });

  it("requires a token", () => {
    const result = resetPasswordSchema.safeParse({
      ...validResetBase,
      token: "",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.token).toBeDefined();
  });

  it("requires a minimum password length", () => {
    const result = resetPasswordSchema.safeParse({
      ...validResetBase,
      password: "short",
      password_confirmation: "short",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.password).toBeDefined();
  });
});
