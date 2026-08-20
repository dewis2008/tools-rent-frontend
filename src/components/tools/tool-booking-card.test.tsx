import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ToolBookingCard } from "@/components/tools/tool-booking-card";

describe("ToolBookingCard", () => {
  it("renders price, deposit, date inputs, and check availability button", () => {
    render(
      <ToolBookingCard
        availability={null}
        availabilityError={null}
        city="Vilnius"
        depositAmount={100}
        initialEndAt="2026-08-22T10:00"
        initialStartAt="2026-08-20T10:00"
        pricePerDay={25}
        reservationPath={null}
        toolId="1"
        toolTitle="Cordless Hammer Drill"
      />,
    );

    expect(screen.getAllByText(/25,00\s*€/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/100,00\s*€/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByLabelText(/Pickup/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Return/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Check availability" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Choose an available window first" }),
    ).toBeDisabled();
  });

  it("displays available status and reservation button when available", () => {
    render(
      <ToolBookingCard
        availability={true}
        availabilityError={null}
        city="Vilnius"
        depositAmount={100}
        initialEndAt="2026-08-22T10:00"
        initialStartAt="2026-08-20T10:00"
        pricePerDay={25}
        reservationPath="/account/bookings/new?tool_id=1&start_at=2026-08-20T10:00&end_at=2026-08-22T10:00"
        toolId="1"
        toolTitle="Cordless Hammer Drill"
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Available for this window");
    const reserveButton = screen.getByRole("button", { name: /Reserve this tool/i });
    expect(reserveButton).toBeInTheDocument();
  });

  it("displays unavailable status and error message when not available or errored", () => {
    render(
      <ToolBookingCard
        availability={false}
        availabilityError="The tool is already booked for these dates."
        city="Vilnius"
        depositAmount={100}
        initialEndAt="2026-08-22T10:00"
        initialStartAt="2026-08-20T10:00"
        pricePerDay={25}
        reservationPath={null}
        toolId="1"
        toolTitle="Cordless Hammer Drill"
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent("Unavailable for this window");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The tool is already booked for these dates.",
    );
  });

  it("toggles fulfillment between vendor pickup and site delivery", async () => {
    const user = userEvent.setup();
    render(
      <ToolBookingCard
        availability={null}
        availabilityError={null}
        city="Vilnius"
        depositAmount={100}
        initialEndAt="2026-08-21T10:00"
        initialStartAt="2026-08-20T10:00"
        pricePerDay={25}
        reservationPath={null}
        toolId="1"
        toolTitle="Cordless Hammer Drill"
      />,
    );

    const deliveryButton = screen.getByRole("button", {
      name: /Job-site Delivery/i,
    });
    await user.click(deliveryButton);

    expect(screen.getByText("Site delivery fee")).toBeInTheDocument();
    expect(screen.getByText(/15,00\s*€/)).toBeInTheDocument();
  });
});
