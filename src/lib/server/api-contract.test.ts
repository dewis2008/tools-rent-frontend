import { z } from "zod";
import { describe, expect, it } from "vitest";

import {
  ApiContractError,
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
});
