import { describe, expect, it } from "vitest";

import { paymentSchema } from "@/features/payments/api";

describe("paymentSchema", () => {
  it("parses the Laravel payment resource contract", () => {
    expect(
      paymentSchema.parse({
        amount: "76.00",
        booking_id: 91,
        created_at: "2026-07-02T10:00:00.000000Z",
        currency: "EUR",
        customer_id: 4,
        id: 15,
        paid_at: null,
        provider: "stripe",
        provider_payment_id: "pi_123",
        provider_refund_id: null,
        refund_attempts: 0,
        status: "pending",
        updated_at: "2026-07-02T10:00:00.000000Z",
      }),
    ).toMatchObject({
      amount: 76,
      booking_id: "91",
      currency: "EUR",
      id: "15",
      status: "pending",
    });
  });
});
