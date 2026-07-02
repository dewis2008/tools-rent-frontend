import { describe, expect, it } from "vitest";

import { bookingRequestSchema } from "@/features/bookings/schema";

describe("bookingRequestSchema", () => {
  it("rejects a return before pickup", () => {
    const result = bookingRequestSchema.safeParse({
      end_at: "2026-07-10T09:00",
      start_at: "2026-07-11T09:00",
      tool_id: "12",
    });

    expect(result.success).toBe(false);
    expect(result.error?.flatten().fieldErrors.end_at).toContain(
      "Return must be after pickup.",
    );
  });
});
