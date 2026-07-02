import { describe, expect, it } from "vitest";

import type { Booking } from "@/features/bookings/api";
import { getVendorBookingActions } from "@/features/bookings/vendor-state";

const booking = {
  customer_id: "4",
  deposit_amount: 40,
  end_at: "2026-07-12T17:00:00.000000Z",
  id: "91",
  platform_fee: 3.6,
  rental_price: 36,
  start_at: "2026-07-10T09:00:00.000000Z",
  status: "paid",
  tool_id: "12",
  total_amount: 76,
  vendor_amount: 32.4,
  vendor_id: "2",
} satisfies Booking;

describe("getVendorBookingActions", () => {
  it("allows handover only inside the paid rental window", () => {
    expect(
      getVendorBookingActions(
        booking,
        Date.parse("2026-07-11T09:00:00.000000Z"),
      ),
    ).toEqual(["active", "cancelled"]);
    expect(
      getVendorBookingActions(
        booking,
        Date.parse("2026-07-09T09:00:00.000000Z"),
      ),
    ).toEqual(["cancelled"]);
  });

  it("allows completion only after an active rental ends", () => {
    const active = { ...booking, status: "active" } satisfies Booking;

    expect(
      getVendorBookingActions(
        active,
        Date.parse("2026-07-12T17:00:00.000000Z"),
      ),
    ).toEqual(["completed"]);
  });

  it("does not offer transitions for closed bookings", () => {
    expect(
      getVendorBookingActions({ ...booking, status: "completed" }),
    ).toEqual([]);
  });
});
