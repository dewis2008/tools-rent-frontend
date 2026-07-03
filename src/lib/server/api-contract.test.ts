import { z } from "zod";
import { describe, expect, it } from "vitest";

import {
  ApiContractError,
  paginatedApiResourceSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";

describe("parseApiPayload", () => {
  const schema = z.object({ id: z.string(), name: z.string() });

  it("returns a typed valid payload", () => {
    expect(
      parseApiPayload(schema, { id: "tool-1", name: "Rotary hammer" }, "tool"),
    ).toEqual({ id: "tool-1", name: "Rotary hammer" });
  });

  it("turns contract drift into a named boundary error", () => {
    expect(() =>
      parseApiPayload(schema, { id: 1 }, "tool"),
    ).toThrow(ApiContractError);
  });

  it("normalizes Laravel pagination metadata", () => {
    const collectionSchema = paginatedApiResourceSchema(schema);

    expect(
      parseApiPayload(
        collectionSchema,
        {
          data: [{ id: "tool-1", name: "Rotary hammer" }],
          meta: {
            current_page: 2,
            last_page: 3,
            per_page: 10,
            total: 21,
          },
        },
        "tools",
      ),
    ).toEqual({
      items: [{ id: "tool-1", name: "Rotary hammer" }],
      pagination: { currentPage: 2, lastPage: 3, perPage: 10, total: 21 },
    });
  });
});
