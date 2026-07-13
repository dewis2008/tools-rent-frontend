import { describe, expect, it } from "vitest";

import {
  adminCategoryCreateSchema,
  adminToolModerationSchema,
  adminUserUpdateSchema,
} from "@/features/admin/schema";

describe("admin mutation schemas", () => {
  it("normalizes identifiers and validates user mutation fields", () => {
    expect(
      adminUserUpdateSchema.parse({
        email: "admin@example.com",
        id: 42,
        name: "Admin User",
        phone: "",
        role: "admin",
        status: "active",
      }),
    ).toMatchObject({ id: "42", phone: undefined });
  });

  it("only accepts safe category slugs", () => {
    expect(adminCategoryCreateSchema.safeParse({ name: "Power tools", slug: "power-tools" }).success).toBe(true);
    expect(adminCategoryCreateSchema.safeParse({ name: "Power tools", slug: "Power Tools" }).success).toBe(false);
  });

  it("only permits supported moderation states", () => {
    expect(adminToolModerationSchema.safeParse({ id: "9", status: "active" }).success).toBe(true);
    expect(adminToolModerationSchema.safeParse({ id: "9", status: "pending" }).success).toBe(false);
  });
});
