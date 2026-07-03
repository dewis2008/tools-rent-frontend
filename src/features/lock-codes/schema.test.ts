import { describe, expect, it } from "vitest";

import { lockCodeFormSchema } from "@/features/lock-codes/schema";

const validInput = {
  code: "482910",
  valid_from: "2026-07-10T09:00",
  valid_until: "2026-07-12T18:00",
};

describe("lockCodeFormSchema", () => {
  it("accepts a valid lock code form input", () => {
    const result = lockCodeFormSchema.safeParse(validInput);

    expect(result.success).toBe(true);
  });

  it("requires a code", () => {
    const result = lockCodeFormSchema.safeParse({ ...validInput, code: "" });

    expect(result.success).toBe(false);
  });

  it("rejects a code longer than 20 characters", () => {
    const result = lockCodeFormSchema.safeParse({
      ...validInput,
      code: "A".repeat(21),
    });

    expect(result.success).toBe(false);
  });

  it("rejects a validity window that ends before it starts", () => {
    const result = lockCodeFormSchema.safeParse({
      ...validInput,
      valid_from: "2026-07-12T18:00",
      valid_until: "2026-07-10T09:00",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.valid_until).toBeDefined();
  });
});
