import { describe, expect, it } from "vitest";

import type { Booking } from "@/features/bookings/api";
import {
  bookingCanCancel,
  customerPickupAddressIsAvailable,
  getCustomerBookingState,
  getCustomerLockCodeState,
} from "@/features/bookings/customer-state";

const booking = {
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

const payment = {
  amount: 76,
  booking_id: "91",
  created_at: null,
  currency: "EUR",
  customer_id: "4",
  id: "22",
  paid_at: "2026-07-02T10:05:00Z",
  provider: "stripe",
  provider_payment_id: "pi_22",
  provider_refund_id: null,
  refund_attempts: 0,
  status: "paid",
  updated_at: null,
} satisfies NonNullable<Booking["payment"]>;

describe("customer booking state", () => {
  it.each([
    ["paid", { status: "paid" }],
    ["active", { status: "active" }],
    ["completed", { status: "completed" }],
    ["cancelled", { status: "cancelled" }],
    [
      "refund_pending",
      {
        payment: { ...payment, status: "refund_pending" },
        status: "completed",
      },
    ],
    [
      "refund_failed",
      {
        payment: { ...payment, refund_attempts: 1, status: "refund_failed" },
        status: "cancelled",
      },
    ],
  ] satisfies Array<[string, Partial<Booking>]>) (
    "returns the %s customer state",
    (state, values) => {
      expect(getCustomerBookingState({ ...booking, ...values })).toBe(state);
    },
  );

  it("unlocks the pickup address after payment without coupling it to refund state", () => {
    expect(customerPickupAddressIsAvailable(booking)).toBe(false);
    expect(
      customerPickupAddressIsAvailable({ ...booking, status: "paid" }),
    ).toBe(true);
    expect(
      customerPickupAddressIsAvailable({
        ...booking,
        payment,
      }),
    ).toBe(true);
    expect(
      customerPickupAddressIsAvailable({
        ...booking,
        payment: { ...payment, status: "refund_pending" },
        status: "completed",
      }),
    ).toBe(true);
  });

  it("keeps lock-code availability independent from payment", () => {
    expect(getCustomerLockCodeState(booking)).toBe("none");
    expect(
      getCustomerLockCodeState({
        ...booking,
        lock_code: {
          id: "8",
          status: "active",
          valid_from: "2026-07-10T09:00:00Z",
          valid_until: "2026-07-12T17:00:00Z",
        },
      }),
    ).toBe("active");
  });

  it.each(["pending", "paid", "active"] as const)(
    "allows cancelling a %s booking before its end",
    (status) => {
      expect(
        bookingCanCancel(
          { ...booking, expires_at: "2026-07-11T10:00:00Z", status },
          Date.parse("2026-07-11T09:00:00Z"),
        ),
      ).toBe(true);
    },
  );

  it("rejects completed and ended active bookings", () => {
    expect(bookingCanCancel({ ...booking, status: "completed" })).toBe(false);
    expect(
      bookingCanCancel(
        { ...booking, status: "active" },
        Date.parse(booking.end_at),
      ),
    ).toBe(false);
  });
});
