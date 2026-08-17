import { beforeEach, describe, expect, it, vi } from "vitest";

import { prepareCheckoutAction } from "@/app/(workspace)/account/bookings/[id]/checkout/actions";
import { getCustomerBooking } from "@/features/bookings/queries";
import {
  createPayment,
  createStripePaymentIntent,
} from "@/features/payments/api";
import { bookingCanCheckout } from "@/features/payments/state";

vi.mock("@/features/bookings/queries", () => ({ getCustomerBooking: vi.fn() }));
vi.mock("@/features/payments/api", () => ({
  createPayment: vi.fn(),
  createStripePaymentIntent: vi.fn(),
}));
vi.mock("@/features/payments/state", () => ({ bookingCanCheckout: vi.fn() }));

const getBookingMock = vi.mocked(getCustomerBooking);
const createPaymentMock = vi.mocked(createPayment);
const createIntentMock = vi.mocked(createStripePaymentIntent);
const canCheckoutMock = vi.mocked(bookingCanCheckout);

function makeBooking(overrides: Record<string, unknown> = {}) {
  return {
    id: "42",
    payment: {
      id: "91",
      provider: "stripe",
      status: "pending",
    },
    status: "pending",
    ...overrides,
  } as Awaited<ReturnType<typeof getCustomerBooking>>;
}

beforeEach(() => {
  getBookingMock.mockReset().mockResolvedValue(makeBooking());
  createPaymentMock.mockReset();
  createIntentMock.mockReset().mockResolvedValue({
    client_secret: "pi_e2e_secret",
    payment: { id: "91" },
  } as Awaited<ReturnType<typeof createStripePaymentIntent>>);
  canCheckoutMock.mockReset().mockReturnValue(true);
});

describe("prepareCheckoutAction", () => {
  it("prepares a Stripe intent for an eligible booking", async () => {
    await expect(prepareCheckoutAction("42")).resolves.toEqual({
      clientSecret: "pi_e2e_secret",
      ok: true,
      paymentId: "91",
    });

    expect(createIntentMock).toHaveBeenCalledWith("91");
  });

  it("creates a missing payment before preparing its intent", async () => {
    const booking = makeBooking({ payment: null });
    getBookingMock.mockResolvedValueOnce(booking);
    createPaymentMock.mockResolvedValue({ id: "92", provider: "stripe", status: "pending" } as Awaited<ReturnType<typeof createPayment>>);

    await prepareCheckoutAction("42");

    expect(createPaymentMock).toHaveBeenCalledWith("42");
    expect(createIntentMock).toHaveBeenCalledWith("92");
  });

  it("does not call payment providers for an ineligible booking", async () => {
    canCheckoutMock.mockReturnValue(false);

    await expect(prepareCheckoutAction("42")).resolves.toMatchObject({ ok: false });
    expect(createPaymentMock).not.toHaveBeenCalled();
    expect(createIntentMock).not.toHaveBeenCalled();
  });
});
