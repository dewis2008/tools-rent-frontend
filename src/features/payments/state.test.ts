import { describe, expect, it } from "vitest";

import type { Booking } from "@/features/bookings/api";
import {
  bookingCanCheckout,
  getPaymentReturnState,
} from "@/features/payments/state";

const pendingBooking = {
  customer_id: "4",
  deposit_amount: 40,
  end_at: "2026-07-12T17:00:00.000000Z",
  expires_at: "2026-07-02T10:15:00.000000Z",
  id: "91",
  platform_fee: 3.6,
  rental_price: 36,
  start_at: "2026-07-10T09:00:00.000000Z",
  status: "pending",
  tool_id: "12",
  total_amount: 76,
  vendor_amount: 32.4,
  vendor_id: "2",
} satisfies Booking;

describe("payment state", () => {
  it("allows an unexpired pending booking without a payment to checkout", () => {
    expect(
      bookingCanCheckout(
        pendingBooking,
        Date.parse("2026-07-02T10:00:00.000000Z"),
      ),
    ).toBe(true);
  });

  it("blocks an expired booking from checkout", () => {
    expect(
      bookingCanCheckout(
        pendingBooking,
        Date.parse("2026-07-02T10:15:00.000000Z"),
      ),
    ).toBe(false);
  });

  it("recognizes paid and failed payment outcomes", () => {
    expect(
      getPaymentReturnState({ ...pendingBooking, status: "paid" }),
    ).toBe("paid");
    expect(
      getPaymentReturnState({ ...pendingBooking, status: "cancelled" }),
    ).toBe("failed");
  });
});
