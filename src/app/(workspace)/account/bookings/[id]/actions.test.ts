import { beforeEach, describe, expect, it, vi } from "vitest";

import { cancelBookingAction } from "@/app/(workspace)/account/bookings/[id]/actions";
import { requireCustomer } from "@/features/auth/queries";
import { getBooking, updateBookingStatus } from "@/features/bookings/api";
import { LaravelApiError } from "@/lib/server/laravel";

const { revalidatePathMock } = vi.hoisted(() => ({ revalidatePathMock: vi.fn() }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/auth/queries", () => ({ requireCustomer: vi.fn() }));
vi.mock("@/features/bookings/api", () => ({ getBooking: vi.fn(), updateBookingStatus: vi.fn() }));

const auth = vi.mocked(requireCustomer);
const load = vi.mocked(getBooking);
const update = vi.mocked(updateBookingStatus);
const customer = { id: "7" } as Awaited<ReturnType<typeof requireCustomer>>;

function makeBooking(status: string, overrides: Record<string, unknown> = {}) {
  return { customer_id: "7", end_at: new Date(Date.now() + 60_000).toISOString(), expires_at: new Date(Date.now() + 60_000).toISOString(), id: "42", status, ...overrides } as Awaited<ReturnType<typeof getBooking>>;
}

function apiError(kind: "validation" | "conflict" | "forbidden" | "not_found") {
  return new LaravelApiError({ code: kind === "validation" ? "validation_failed" : kind, kind, message: "Cannot cancel booking.", status: kind === "validation" ? 422 : kind === "conflict" ? 409 : kind === "forbidden" ? 403 : 404 });
}

beforeEach(() => {
  auth.mockReset().mockResolvedValue(customer);
  load.mockReset();
  update.mockReset().mockResolvedValue(makeBooking("cancelled"));
  revalidatePathMock.mockReset();
});

describe("cancelBookingAction", () => {
  it("cancels owned pending bookings and revalidates all account consumers", async () => {
    load.mockResolvedValue(makeBooking("pending"));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: true });
    expect(update).toHaveBeenCalledWith("42", "cancelled");
    expect(revalidatePathMock).toHaveBeenCalledWith("/account");
    expect(revalidatePathMock).toHaveBeenCalledWith("/account/bookings");
    expect(revalidatePathMock).toHaveBeenCalledWith("/account/bookings/42");
  });

  it("cancels owned paid and active bookings", async () => {
    for (const status of ["paid", "active"]) {
      load.mockResolvedValue(makeBooking(status));
      await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: true });
      expect(update).toHaveBeenCalledWith("42", "cancelled");
      update.mockClear();
    }
  });

  it("rejects completed bookings", async () => {
    load.mockResolvedValue(makeBooking("completed"));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: false });
    expect(update).not.toHaveBeenCalled();
  });

  it("rejects expired and foreign pending bookings", async () => {
    load.mockResolvedValue(makeBooking("pending", { expires_at: new Date(Date.now() - 1).toISOString() }));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: false });
    load.mockResolvedValue(makeBooking("pending", { customer_id: "8" }));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: false });
    expect(update).not.toHaveBeenCalled();
  });

  it("resolves cancelled bookings idempotently", async () => {
    load.mockResolvedValue(makeBooking("cancelled"));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: true });
    expect(update).not.toHaveBeenCalled();
  });

  it("returns backend validation feedback and reconciles a concurrent conflict", async () => {
    load.mockResolvedValue(makeBooking("pending"));
    update.mockRejectedValueOnce(apiError("validation"));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: false, message: "Cannot cancel booking." });

    load.mockResolvedValueOnce(makeBooking("pending")).mockResolvedValueOnce(makeBooking("cancelled"));
    update.mockRejectedValueOnce(apiError("conflict"));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: true });
  });

  it("returns unavailable state for forbidden and missing access", async () => {
    load.mockRejectedValueOnce(apiError("forbidden")).mockRejectedValueOnce(apiError("not_found"));
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: false });
    await expect(cancelBookingAction("42")).resolves.toMatchObject({ ok: false });
  });
});
