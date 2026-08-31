import { describe, expect, it } from "vitest";

import { publicVendorSchema } from "@/features/vendors/api";

describe("publicVendorSchema", () => {
  it("accepts the narrow public vendor resource", () => {
    expect(
      publicVendorSchema.parse({
        active_tools_count: 6,
        business_name: "Reliable Tool Hire",
        id: 12,
        rating: "4.8",
        verification_status: "approved",
      }),
    ).toMatchObject({
      active_tools_count: 6,
      business_name: "Reliable Tool Hire",
      id: "12",
      rating: 4.8,
    });
  });
});
