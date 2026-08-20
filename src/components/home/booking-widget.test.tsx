import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { BookingWidget } from "@/components/home/booking-widget";
import type { ToolItem } from "@/components/home/tool-card";

const tool: ToolItem = {
  id: "dewalt-20v-drill",
  title: "DeWalt 20V Max Drill",
  pricePerDay: 18,
  image: "/images/tools/dewalt-drill.jpg",
  vendorName: "ToolHub LA",
  vendorVerified: true,
};

describe("BookingWidget", () => {
  it("renders selected tool information and initial pricing breakdown", () => {
    render(<BookingWidget activeTool={tool} />);

    expect(screen.getByText("Your booking")).toBeInTheDocument();
    expect(screen.getByText("DeWalt 20V Max Drill")).toBeInTheDocument();
    expect(screen.getByText("ToolHub LA")).toBeInTheDocument();
    expect(screen.getByText("$18.00 x 3 days")).toBeInTheDocument();
    expect(screen.getByText("$80.25")).toBeInTheDocument();
  });

  it("updates total price when switching between delivery and pickup", async () => {
    const user = userEvent.setup();
    render(<BookingWidget activeTool={tool} />);

    const pickupRadio = screen.getByRole("radio", { name: /pickup/i });
    await user.click(pickupRadio);

    // Delivery was $15, so total changes from $80.25 to $65.25
    expect(screen.getByText("$65.25")).toBeInTheDocument();
  });

  it("applies promo code discount when promo is submitted", async () => {
    const user = userEvent.setup();
    render(<BookingWidget activeTool={tool} />);

    const promoInput = screen.getByPlaceholderText("Have a promo code?");
    const applyButton = screen.getByRole("button", { name: "Apply" });

    await user.type(promoInput, "SAVE10");
    await user.click(applyButton);

    expect(screen.getByText("Promo discount (10%)")).toBeInTheDocument();
  });
});
