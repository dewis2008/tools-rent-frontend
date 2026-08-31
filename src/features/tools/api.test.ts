import { describe, expect, it } from "vitest";

import { toolSchema } from "@/features/tools/api";

describe("toolSchema", () => {
  it("parses the Laravel tools resource contract", () => {
    expect(
      toolSchema.parse({
        category: {
          created_at: "2026-07-01T08:00:00.000000Z",
          id: 4,
          name: "Power Tools",
          slug: "power-tools",
          updated_at: "2026-07-01T08:00:00.000000Z",
        },
        category_id: 4,
        city: "Vilnius",
        map_latitude: "54.6872000",
        map_longitude: "25.2797000",
        created_at: "2026-07-01T08:00:00.000000Z",
        deposit_amount: "40.00",
        description: "18V kit with two batteries.",
        id: 12,
        main_image: {
          created_at: "2026-07-01T08:00:00.000000Z",
          id: 81,
          is_main: true,
          sort_order: 0,
          tool_id: 12,
          url: "http://localhost:8000/api/v1/tool-images/81/file",
        },
        price_per_day: "18.00",
        status: "active",
        title: "Cordless Hammer Drill",
        updated_at: "2026-07-01T08:00:00.000000Z",
        vendor_id: 2,
      }),
    ).toMatchObject({
      category_id: "4",
      id: "12",
      map_latitude: 54.6872,
      map_longitude: 25.2797,
      main_image: { id: "81", tool_id: "12" },
      price_per_day: 18,
      title: "Cordless Hammer Drill",
      vendor_id: "2",
    });
  });
});
