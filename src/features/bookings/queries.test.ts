import { beforeEach, describe, expect, it, vi } from "vitest";

const { getBookingMock, notFoundMock, requireCustomerMock } = vi.hoisted(() => ({
  getBookingMock: vi.fn(),
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
  requireCustomerMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({ notFound: notFoundMock }));
vi.mock("@/features/auth/queries", () => ({
  requireCustomer: requireCustomerMock,
  requireVendor: vi.fn(),
}));
vi.mock("@/features/bookings/api", () => ({
  getBooking: getBookingMock,
  listBookings: vi.fn(),
}));

import { getCustomerBooking } from "@/features/bookings/queries";
import { LaravelApiError } from "@/lib/server/laravel";

beforeEach(() => {
  getBookingMock.mockReset();
  notFoundMock.mockClear();
  requireCustomerMock.mockReset().mockResolvedValue(undefined);
});

describe("getCustomerBooking", () => {
  it("turns a missing booking into Next.js notFound", async () => {
    getBookingMock.mockRejectedValue(
      new LaravelApiError({
        code: "not_found",
        kind: "not_found",
        message: "Booking not found.",
        status: 404,
      }),
    );

    await expect(getCustomerBooking("missing")).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalledOnce();
  });
});
