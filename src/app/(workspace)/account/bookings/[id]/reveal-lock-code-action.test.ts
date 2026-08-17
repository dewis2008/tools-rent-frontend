import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { revealCustomerLockCodeAction } from "@/app/(workspace)/account/bookings/[id]/reveal-lock-code-action";
import { requireCustomer } from "@/features/auth/queries";
import { getBooking } from "@/features/bookings/api";
import { revealLockCode } from "@/features/lock-codes/api";
import { en } from "@/i18n/messages/en";
import { LaravelApiError } from "@/lib/server/laravel";

vi.mock("@/features/auth/queries", () => ({ requireCustomer: vi.fn() }));
vi.mock("@/features/bookings/api", () => ({ getBooking: vi.fn() }));
vi.mock("@/features/lock-codes/api", () => ({ revealLockCode: vi.fn() }));

const authenticate = vi.mocked(requireCustomer);
const loadBooking = vi.mocked(getBooking);
const reveal = vi.mocked(revealLockCode);
const now = "2026-08-18T10:00:00.000Z";
const unavailable = { message: en.lockCode.revealUnavailable, ok: false };
const customer = { id: "7" } as Awaited<ReturnType<typeof requireCustomer>>;

function makeBooking(overrides: Record<string, unknown> = {}) {
  return {
    customer_id: "7",
    end_at: "2026-08-18T11:00:00.000Z",
    id: "42",
    lock_code: {
      id: "lock-9",
      status: "active",
      valid_from: "2026-08-18T09:30:00.000Z",
      valid_until: "2026-08-18T10:30:00.000Z",
    },
    start_at: "2026-08-18T09:00:00.000Z",
    status: "active",
    ...overrides,
  } as Awaited<ReturnType<typeof getBooking>>;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  authenticate.mockReset().mockResolvedValue(customer);
  loadBooking.mockReset().mockResolvedValue(makeBooking());
  reveal.mockReset().mockResolvedValue({ code: "7842" });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("revealCustomerLockCodeAction", () => {
  it("authenticates, reloads the owned booking, and uses its embedded lock-code id", async () => {
    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual({
      code: "7842",
      ok: true,
    });

    expect(authenticate).toHaveBeenCalledWith("/account/bookings/42");
    expect(loadBooking).toHaveBeenCalledWith("42");
    expect(reveal).toHaveBeenCalledWith("lock-9");
  });

  it("does not load a booking when customer authentication fails", async () => {
    authenticate.mockRejectedValueOnce(new Error("NEXT_REDIRECT"));

    await expect(revealCustomerLockCodeAction("42")).rejects.toThrow(
      "NEXT_REDIRECT",
    );
    expect(loadBooking).not.toHaveBeenCalled();
    expect(reveal).not.toHaveBeenCalled();
  });

  it("treats the rental start as inclusive", async () => {
    loadBooking.mockResolvedValue(
      makeBooking({ start_at: now }),
    );

    await expect(revealCustomerLockCodeAction("42")).resolves.toMatchObject({
      ok: true,
    });
  });

  it("treats the rental end as exclusive", async () => {
    loadBooking.mockResolvedValue(makeBooking({ end_at: now }));

    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );
    expect(reveal).not.toHaveBeenCalled();
  });

  it("treats the lock-code start as inclusive", async () => {
    loadBooking.mockResolvedValue(
      makeBooking({
        lock_code: {
          ...makeBooking().lock_code,
          valid_from: now,
        },
      }),
    );

    await expect(revealCustomerLockCodeAction("42")).resolves.toMatchObject({
      ok: true,
    });
  });

  it("treats the lock-code end as exclusive", async () => {
    loadBooking.mockResolvedValue(
      makeBooking({
        lock_code: {
          ...makeBooking().lock_code,
          valid_until: now,
        },
      }),
    );

    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );
    expect(reveal).not.toHaveBeenCalled();
  });

  it("keeps early, inactive, and unrelated lock codes unavailable", async () => {
    loadBooking.mockResolvedValueOnce(
      makeBooking({ start_at: "2026-08-18T10:00:00.001Z" }),
    );
    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );

    for (const status of ["generated", "sent", "expired", "revoked"] as const) {
      loadBooking.mockResolvedValueOnce(
        makeBooking({ lock_code: { ...makeBooking().lock_code, status } }),
      );
      await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
        unavailable,
      );
    }

    loadBooking.mockResolvedValueOnce(makeBooking({ customer_id: "8" }));
    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );
    expect(reveal).not.toHaveBeenCalled();
  });

  it("requires an active booking and collapses forbidden responses", async () => {
    loadBooking.mockResolvedValueOnce(makeBooking({ status: "paid" }));
    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );

    loadBooking.mockRejectedValueOnce(
      new LaravelApiError({
        code: "forbidden",
        kind: "forbidden",
        message: "Forbidden detail that must not reach the customer.",
        status: 403,
      }),
    );
    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );

    loadBooking.mockResolvedValueOnce(makeBooking());
    reveal.mockRejectedValueOnce(
      new LaravelApiError({
        code: "forbidden",
        kind: "forbidden",
        message: "Forbidden detail that must not reach the customer.",
        status: 403,
      }),
    );
    await expect(revealCustomerLockCodeAction("42")).resolves.toEqual(
      unavailable,
    );
  });
});
