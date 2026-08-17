import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import BookingDetailPage from "@/app/(workspace)/account/bookings/[id]/page";
import { getCustomerBooking } from "@/features/bookings/queries";
import { en } from "@/i18n/messages/en";
import { formatDateTime } from "@/lib/format";

vi.mock("@/features/bookings/queries", () => ({
  getCustomerBooking: vi.fn(),
}));

const loadBooking = vi.mocked(getCustomerBooking);

describe("customer booking lock-code panel", () => {
  it("renders status and validity without placing a secret in the initial UI", async () => {
    const validFrom = "2026-08-18T09:30:00.000Z";
    const validUntil = "2026-08-18T10:30:00.000Z";
    loadBooking.mockResolvedValue({
      created_at: "2026-08-01T12:00:00.000Z",
      customer_id: "7",
      deposit_amount: 20,
      end_at: "2026-08-18T11:00:00.000Z",
      expires_at: null,
      id: "42",
      lock_code: {
        code: "must-not-render",
        id: "lock-9",
        status: "active",
        valid_from: validFrom,
        valid_until: validUntil,
      },
      payment: null,
      platform_fee: 5,
      rental_price: 50,
      start_at: "2026-08-18T09:00:00.000Z",
      status: "active",
      tool: {
        address: "Workshop 1",
        city: "Vilnius",
        description: "Cordless drill",
        title: "Drill",
      },
      total_amount: 70,
      tool_id: "3",
      vendor: { business_name: "Tool Shed" },
      vendor_amount: 45,
      vendor_id: "2",
    } as unknown as Awaited<ReturnType<typeof getCustomerBooking>>);

    render(
      await BookingDetailPage({ params: Promise.resolve({ id: "42" }) }),
    );

    expect(screen.getByText(en.lockCode.customerTitle)).toBeVisible();
    expect(
      screen.getByText(
        en.lockCode.validRange(
          formatDateTime(validFrom) ?? "—",
          formatDateTime(validUntil) ?? "—",
        ),
      ),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: en.lockCode.reveal }),
    ).toBeVisible();
    expect(screen.queryByText("must-not-render")).not.toBeInTheDocument();
  });
});
