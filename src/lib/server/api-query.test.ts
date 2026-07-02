import { describe, expect, it } from "vitest";

import { withQuery } from "@/lib/server/api-query";

describe("withQuery", () => {
  it("serializes API filters and omits empty values", () => {
    expect(
      withQuery("/api/v1/tools", {
        city: "Vilnius",
        max_price: undefined,
        page: 2,
        query: "rotary hammer",
      }),
    ).toBe("/api/v1/tools?city=Vilnius&page=2&query=rotary+hammer");
  });
});
