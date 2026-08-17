import { beforeEach, describe, expect, it, vi } from "vitest";

import { transitionVendorBookingAction } from "@/app/(workspace)/vendor/bookings/[id]/actions";
import { getVendorBooking } from "@/features/bookings/queries";
import { updateBookingStatus } from "@/features/bookings/api";

const { revalidatePathMock } = vi.hoisted(() => ({ revalidatePathMock: vi.fn() }));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/bookings/queries", () => ({ getVendorBooking: vi.fn() }));
vi.mock("@/features/bookings/api", () => ({ updateBookingStatus: vi.fn() }));

const getBookingMock = vi.mocked(getVendorBooking);
const updateStatusMock = vi.mocked(updateBookingStatus);

function makeBooking(overrides: Record<string, unknown> = {}) {
  const now = Date.now();

  return {
    end_at: new Date(now + 60 * 60 * 1000).toISOString(),
    id: "42",
    start_at: new Date(now - 60 * 60 * 1000).toISOString(),
    status: "paid",
    ...overrides,
  } as Awaited<ReturnType<typeof getVendorBooking>>;
}

beforeEach(() => {
  getBookingMock.mockReset().mockResolvedValue(makeBooking());
  updateStatusMock.mockReset().mockResolvedValue(makeBooking({ status: "active" }));
  revalidatePathMock.mockReset();
});

describe("transitionVendorBookingAction", () => {
  it("rejects transitions that are not allowed by the booking state", async () => {
    const formData = new FormData();
    formData.set("status", "completed");

    await expect(transitionVendorBookingAction("42", {}, formData)).resolves.toMatchObject({ ok: false });
    expect(updateStatusMock).not.toHaveBeenCalled();
  });

  it("transitions an eligible paid booking and revalidates vendor views", async () => {
    const formData = new FormData();
    formData.set("status", "active");

    await expect(transitionVendorBookingAction("42", {}, formData)).resolves.toMatchObject({ ok: true });
    expect(updateStatusMock).toHaveBeenCalledWith("42", "active");
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor/bookings/42");
  });
});
