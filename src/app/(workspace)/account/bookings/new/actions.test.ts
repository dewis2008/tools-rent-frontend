import { beforeEach, describe, expect, it, vi } from "vitest";

import { createBookingAction } from "@/app/(workspace)/account/bookings/new/actions";
import { requireCustomer } from "@/features/auth/queries";
import { createBooking } from "@/features/bookings/api";

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/features/auth/queries", () => ({ requireCustomer: vi.fn() }));
vi.mock("@/features/bookings/api", () => ({ createBooking: vi.fn() }));

const requireCustomerMock = vi.mocked(requireCustomer);
const createBookingMock = vi.mocked(createBooking);

function formData(values: Record<string, string>): FormData {
  const data = new FormData();

  for (const [key, value] of Object.entries(values)) data.set(key, value);

  return data;
}

beforeEach(() => {
  requireCustomerMock.mockReset().mockResolvedValue({} as Awaited<ReturnType<typeof requireCustomer>>);
  createBookingMock.mockReset().mockResolvedValue({ id: "42" } as Awaited<ReturnType<typeof createBooking>>);
  redirectMock.mockClear();
});

describe("createBookingAction", () => {
  it("authenticates and reports invalid booking windows without creating", async () => {
    const result = await createBookingAction(
      {},
      formData({ end_at: "", start_at: "", tool_id: "" }),
    );

    expect(requireCustomerMock).toHaveBeenCalledWith("/account/bookings/new");
    expect(createBookingMock).not.toHaveBeenCalled();
    expect(result).toMatchObject({ message: expect.any(String) });
    expect(result.fieldErrors).toEqual(expect.objectContaining({
      end_at: expect.any(String),
      start_at: expect.any(String),
      tool_id: expect.any(String),
    }));
  });

  it("creates a validated booking and redirects to its checkout detail", async () => {
    const data = formData({
      end_at: "2026-09-20T12:00",
      start_at: "2026-09-19T12:00",
      tool_id: "7",
    });

    await expect(createBookingAction({}, data)).rejects.toThrow("redirect:/account/bookings/42");
    expect(createBookingMock).toHaveBeenCalledWith({
      end_at: "2026-09-20T12:00",
      start_at: "2026-09-19T12:00",
      tool_id: "7",
    });
  });
});
