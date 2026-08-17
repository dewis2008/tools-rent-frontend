import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  activateLockCodeAction,
} from "@/app/(workspace)/vendor/bookings/[id]/lock-code/actions";
import { requireVendor } from "@/features/auth/queries";
import { getVendorBooking } from "@/features/bookings/queries";
import { updateLockCode } from "@/features/lock-codes/api";

vi.mock("@/features/auth/queries", () => ({
  requireVendor: vi.fn(),
}));
vi.mock("@/features/bookings/queries", () => ({
  getVendorBooking: vi.fn(),
}));
vi.mock("@/features/lock-codes/api", () => ({
  updateLockCode: vi.fn(),
}));
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

const requireVendorMock = vi.mocked(requireVendor);
const getVendorBookingMock = vi.mocked(getVendorBooking);
const updateLockCodeMock = vi.mocked(updateLockCode);

function makeBooking(overrides: Record<string, unknown> = {}) {
  const now = Date.now();

  return {
    lock_code: {
      id: "9",
      status: "sent",
      valid_from: new Date(now - 1_000).toISOString(),
      valid_until: new Date(now + 60_000).toISOString(),
    },
    status: "active",
    ...overrides,
  } as Awaited<ReturnType<typeof getVendorBooking>>;
}

describe("activateLockCodeAction", () => {
  beforeEach(() => {
    requireVendorMock.mockResolvedValue({} as Awaited<ReturnType<typeof requireVendor>>);
    getVendorBookingMock.mockReset();
    updateLockCodeMock.mockReset();
    updateLockCodeMock.mockResolvedValue({} as Awaited<ReturnType<typeof updateLockCode>>);
  });

  it("keeps activation disabled before the booking is active", async () => {
    getVendorBookingMock.mockResolvedValue(makeBooking({ status: "paid" }));

    await expect(activateLockCodeAction("42", "9")).resolves.toMatchObject({
      ok: false,
    });
    expect(updateLockCodeMock).not.toHaveBeenCalled();
  });

  it("keeps activation disabled before the validity interval starts", async () => {
    getVendorBookingMock.mockResolvedValue(
      makeBooking({
        lock_code: {
          ...makeBooking().lock_code,
          valid_from: new Date(Date.now() + 60_000).toISOString(),
        },
      }),
    );

    await expect(activateLockCodeAction("42", "9")).resolves.toMatchObject({
      ok: false,
    });
    expect(updateLockCodeMock).not.toHaveBeenCalled();
  });

  it("activates only the current, eligible lock code", async () => {
    getVendorBookingMock.mockResolvedValue(makeBooking());

    await expect(activateLockCodeAction("42", "9")).resolves.toMatchObject({
      ok: true,
    });
    expect(updateLockCodeMock).toHaveBeenCalledWith("9", { status: "active" });
  });
});
