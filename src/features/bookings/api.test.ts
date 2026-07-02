import { describe, expect, it } from "vitest";

import { bookingSchema } from "@/features/bookings/api";

describe("bookingSchema", () => {
  it("parses server-calculated booking amounts", () => {
    expect(
      bookingSchema.parse({
        created_at: "2026-07-02T10:00:00.000000Z",
        customer_id: 4,
        deposit_amount: "40.00",
        end_at: "2026-07-12T17:00:00.000000Z",
        expires_at: "2026-07-02T10:15:00.000000Z",
        id: 91,
        platform_fee: "3.60",
        rental_price: "36.00",
        start_at: "2026-07-10T09:00:00.000000Z",
        status: "pending",
        tool_id: 12,
        total_amount: "76.00",
        updated_at: "2026-07-02T10:00:00.000000Z",
        vendor_amount: "32.40",
        vendor_id: 2,
      }),
    ).toMatchObject({
      customer_id: "4",
      deposit_amount: 40,
      id: "91",
      rental_price: 36,
      status: "pending",
      total_amount: 76,
      vendor_id: "2",
    });
  });
});
