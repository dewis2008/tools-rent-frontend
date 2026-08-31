import { describe, expect, it } from "vitest";

import { findNearestToolCity } from "@/components/home/location-utils";

describe("findNearestToolCity", () => {
  it("chooses the city nearest to the browser GPS position", () => {
    expect(
      findNearestToolCity(54.9, 23.91),
    ).toBe("Kaunas");
  });
});
