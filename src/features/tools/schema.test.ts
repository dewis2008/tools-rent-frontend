import { describe, expect, it } from "vitest";

import {
  mapToolValidationErrors,
  toToolCreatePayload,
  toToolUpdatePayload,
  toolFormSchema,
} from "@/features/tools/schema";

const validInput = {
  address: "Vilniaus g. 1",
  category_id: "4",
  city: "Vilnius",
  deposit_amount: "40",
  description: "18V kit with two batteries.",
  price_per_day: "18.50",
  title: "Cordless Hammer Drill",
};

describe("toolFormSchema", () => {
  it("accepts a complete tool form input", () => {
    const result = toolFormSchema.safeParse(validInput);

    expect(result.success).toBe(true);
  });

  it("requires a title of at least 2 characters", () => {
    const result = toolFormSchema.safeParse({ ...validInput, title: "D" });

    expect(result.success).toBe(false);
  });

  it("requires a category selection", () => {
    const result = toolFormSchema.safeParse({ ...validInput, category_id: "" });

    expect(result.success).toBe(false);
  });

  it("requires a day rate", () => {
    const result = toolFormSchema.safeParse({
      ...validInput,
      price_per_day: "",
    });

    expect(result.success).toBe(false);
  });

  it("requires a city", () => {
    const result = toolFormSchema.safeParse({ ...validInput, city: "  " });

    expect(result.success).toBe(false);
  });

  it("allows optional description and address to be omitted", () => {
    const withoutOptional = { ...validInput };
    delete (withoutOptional as Partial<typeof validInput>).description;
    delete (withoutOptional as Partial<typeof validInput>).address;
    const result = toolFormSchema.safeParse(withoutOptional);

    expect(result.success).toBe(true);
  });
});

describe("toToolCreatePayload", () => {
  it("coerces string fields to numbers and injects the vendor id", () => {
    const payload = toToolCreatePayload(validInput, "2");

    expect(payload).toMatchObject({
      address: "Vilniaus g. 1",
      category_id: 4,
      city: "Vilnius",
      deposit_amount: 40,
      description: "18V kit with two batteries.",
      price_per_day: 18.5,
      title: "Cordless Hammer Drill",
      vendor_id: "2",
    });
  });

  it("drops empty optional fields", () => {
    const payload = toToolCreatePayload(
      { ...validInput, address: "  ", description: "" },
      "2",
    );

    expect(payload.address).toBeUndefined();
    expect(payload.description).toBeUndefined();
  });
});

describe("toToolUpdatePayload", () => {
  it("omits the vendor id", () => {
    const payload = toToolUpdatePayload(validInput);

    expect(payload).not.toHaveProperty("vendor_id");
    expect(payload.category_id).toBe(4);
    expect(payload.price_per_day).toBe(18.5);
  });
});

describe("mapToolValidationErrors", () => {
  it("maps backend field errors to the form fields", () => {
    const mapped = mapToolValidationErrors({
      price_per_day: ["The price per day must be a number."],
      unrelated_field: ["ignored"],
    });

    expect(mapped.price_per_day).toBe("The price per day must be a number.");
    expect(mapped).not.toHaveProperty("unrelated_field");
  });

  it("returns an empty object when there are no errors", () => {
    expect(mapToolValidationErrors(undefined)).toEqual({});
  });
});
