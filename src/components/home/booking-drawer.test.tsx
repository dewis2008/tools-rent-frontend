import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { BookingDrawer } from "@/components/home/booking-drawer";
import type { ToolItem } from "@/components/home/tool-card";

const mockTool: ToolItem = {
  id: "dewalt-20v-drill",
  title: "DeWalt 20V Max Drill",
  pricePerDay: 18,
  image: "/images/tools/dewalt-drill.jpg",
  vendorName: "ToolHub LA",
  vendorVerified: true,
  distance: "2.1 mi",
  rating: 4.9,
  reviewCount: 320,
};

describe("BookingDrawer", () => {
  it("does not render booking content or dialog when activeTool is null", () => {
    const onOpenChange = vi.fn();
    render(<BookingDrawer activeTool={null} onOpenChange={onOpenChange} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Your booking")).not.toBeInTheDocument();
    expect(screen.queryByText("DeWalt 20V Max Drill")).not.toBeInTheDocument();
  });

  it("renders accessible dialog with title, selected tool title, vendor name, and price breakdown when activeTool is provided", () => {
    const onOpenChange = vi.fn();
    render(<BookingDrawer activeTool={mockTool} onOpenChange={onOpenChange} />);

    expect(
      screen.getByRole("dialog", { name: /your booking/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Your booking")).toBeInTheDocument();
    expect(screen.getByText("DeWalt 20V Max Drill")).toBeInTheDocument();
    expect(screen.getByText("ToolHub LA")).toBeInTheDocument();
    expect(screen.getByText("Price breakdown")).toBeInTheDocument();
    expect(screen.getByText("$80.25")).toBeInTheDocument();
  });

  it("triggers onOpenChange(false) when close button is clicked", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    render(<BookingDrawer activeTool={mockTool} onOpenChange={onOpenChange} />);

    const closeButton = screen.getByRole("button", { name: /close/i });
    await user.click(closeButton);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
