import { describe, expect, it, vi } from "vitest";

const { getServerEnvMock, laravelRequestMock } = vi.hoisted(() => ({
  getServerEnvMock: vi.fn(() => ({ LARAVEL_PAYMENTS_PATH: "/api/v1/payments" })),
  laravelRequestMock: vi.fn(),
}));

vi.mock("@/config/env", () => ({ getServerEnv: getServerEnvMock }));
vi.mock("@/lib/server/laravel", () => ({ laravelRequest: laravelRequestMock }));

import { paymentSchema, updatePayment } from "@/features/payments/api";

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

describe("updatePayment", () => {
  it("sends a typed PATCH and validates the updated payment", async () => {
    laravelRequestMock.mockResolvedValue({
      amount: "76.00",
      booking_id: 91,
      currency: "EUR",
      customer_id: 4,
      id: 15,
      paid_at: null,
      provider: "stripe",
      provider_payment_id: "pi_123",
      provider_refund_id: null,
      refund_attempts: 2,
      status: "refund_pending",
    });

    await expect(updatePayment("15", { status: "refunded" })).resolves.toMatchObject({
      id: "15",
      refund_attempts: 2,
      status: "refund_pending",
    });
    expect(laravelRequestMock).toHaveBeenCalledWith("/api/v1/payments/15", {
      body: JSON.stringify({ status: "refunded" }),
      method: "PATCH",
    });
  });
});
