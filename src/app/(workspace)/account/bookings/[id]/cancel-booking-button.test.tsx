import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CancelBookingButton } from "@/app/(workspace)/account/bookings/[id]/cancel-booking-button";
import { cancelBookingAction } from "@/app/(workspace)/account/bookings/[id]/actions";

vi.mock("@/app/(workspace)/account/bookings/[id]/actions", () => ({ cancelBookingAction: vi.fn() }));
const action = vi.mocked(cancelBookingAction);
afterEach(() => action.mockReset());

describe("CancelBookingButton", () => {
  it("requires confirmation and exposes success or error feedback", async () => {
    action.mockResolvedValueOnce({ message: "Booking cancelled.", ok: true });
    const user = userEvent.setup();
    render(<CancelBookingButton bookingId="42" />);
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    await user.click(screen.getByRole("button", { name: "Yes, cancel booking" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Booking cancelled.");

    action.mockResolvedValueOnce({ message: "Cannot cancel booking.", ok: false });
    render(<CancelBookingButton bookingId="42" />);
    await user.click(screen.getAllByRole("button", { name: "Cancel booking" })[1]);
    await user.click(screen.getAllByRole("button", { name: "Yes, cancel booking" })[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot cancel booking.");
  });

  it("prevents a second submission while pending", async () => {
    let resolve!: (value: { message: string; ok: boolean }) => void;
    action.mockReturnValue(new Promise((done) => { resolve = done; }));
    const user = userEvent.setup();
    render(<CancelBookingButton bookingId="42" />);
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    const confirm = screen.getByRole("button", { name: "Yes, cancel booking" });
    await user.click(confirm);
    expect(confirm).toBeDisabled();
    await user.click(confirm);
    expect(action).toHaveBeenCalledTimes(1);
    resolve({ message: "Booking cancelled.", ok: true });
  });
});
