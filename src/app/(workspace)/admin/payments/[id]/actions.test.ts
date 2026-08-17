import { beforeEach, describe, expect, it, vi } from "vitest";

import { retryRefundAction } from "@/app/(workspace)/admin/payments/[id]/actions";
import { requireAdmin } from "@/features/auth/queries";
import { updatePayment } from "@/features/payments/api";
import { LaravelApiError } from "@/lib/server/laravel";

const { revalidatePathMock } = vi.hoisted(() => ({
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/auth/queries", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/payments/api", () => ({ updatePayment: vi.fn() }));

const requireAdminMock = vi.mocked(requireAdmin);
const updatePaymentMock = vi.mocked(updatePayment);

beforeEach(() => {
  requireAdminMock.mockReset();
  updatePaymentMock.mockReset();
  revalidatePathMock.mockReset();
  requireAdminMock.mockResolvedValue({ role: "admin", status: "active" } as Awaited<ReturnType<typeof requireAdmin>>);
});

describe("retryRefundAction", () => {
  it("requires an admin, retries the refund, and revalidates every consumer", async () => {
    updatePaymentMock.mockResolvedValue({ status: "refund_pending" } as Awaited<ReturnType<typeof updatePayment>>);

    await expect(retryRefundAction("15", "91")).resolves.toEqual({
      message: "Refund retry scheduled.",
      ok: true,
    });
    expect(requireAdminMock).toHaveBeenCalledOnce();
    expect(updatePaymentMock).toHaveBeenCalledWith("15", { status: "refunded" });
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/payments/15");
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/payments");
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/bookings/91");
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/bookings");
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin");
  });

  it("preserves backend errors", async () => {
    updatePaymentMock.mockRejectedValue(
      new LaravelApiError({
        code: "conflict",
        kind: "conflict",
        message: "Refund attempts exhausted.",
        status: 409,
      }),
    );

    await expect(retryRefundAction("15", "91")).resolves.toEqual({
      message: "Refund attempts exhausted.",
      ok: false,
    });
    expect(revalidatePathMock).not.toHaveBeenCalled();
  });

  it("does not send the retry when the admin guard rejects access", async () => {
    requireAdminMock.mockRejectedValue(new Error("redirect"));

    await expect(retryRefundAction("15", "91")).rejects.toThrow("redirect");
    expect(updatePaymentMock).not.toHaveBeenCalled();
  });
});
