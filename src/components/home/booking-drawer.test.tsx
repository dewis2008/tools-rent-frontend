import { useRef, useState } from "react";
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

  it("triggers onOpenChange(false) when Escape key is pressed", async () => {
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    render(<BookingDrawer activeTool={mockTool} onOpenChange={onOpenChange} />);

    expect(screen.getByRole("dialog", { name: /your booking/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("restores focus to trigger element specified by finalFocus when drawer closes", async () => {
    const user = userEvent.setup();

    function TestWrapper() {
      const [activeTool, setActiveTool] = useState<ToolItem | null>(null);
      const buttonRef = useRef<HTMLButtonElement | null>(null);

      return (
        <div>
          <button
            ref={buttonRef}
            id="test-trigger"
            onClick={() => setActiveTool(mockTool)}
            type="button"
          >
            Open Drawer
          </button>
          <BookingDrawer
            activeTool={activeTool}
            finalFocus={buttonRef}
            onOpenChange={(open) => {
              if (!open) setActiveTool(null);
            }}
          />
        </div>
      );
    }

    render(<TestWrapper />);

    const triggerButton = screen.getByRole("button", { name: "Open Drawer" });
    triggerButton.focus();
    expect(triggerButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog", { name: /your booking/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(triggerButton).toHaveFocus();
  });

  it("restores focus to fallback rent-trigger-{id} element when finalFocus is not explicitly provided", async () => {
    const user = userEvent.setup();

    function TestFallbackWrapper() {
      const [activeTool, setActiveTool] = useState<ToolItem | null>(null);

      return (
        <div>
          <button
            id={`rent-trigger-${mockTool.id}`}
            onClick={() => setActiveTool(mockTool)}
            type="button"
          >
            Rent now
          </button>
          <BookingDrawer
            activeTool={activeTool}
            onOpenChange={(open) => {
              if (!open) setActiveTool(null);
            }}
          />
        </div>
      );
    }

    render(<TestFallbackWrapper />);

    const rentButton = document.getElementById(`rent-trigger-${mockTool.id}`);
    expect(rentButton).toBeInTheDocument();

    rentButton?.focus();
    expect(rentButton).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog", { name: /your booking/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rentButton).toHaveFocus();
  });

  it("renders a fresh booking widget session when switching to a different activeTool", async () => {
    const user = userEvent.setup();
    const secondTool: ToolItem = {
      id: "bosch-jigsaw",
      title: "Bosch Professional Jigsaw",
      pricePerDay: 22,
      vendorName: "BuildCraft Supplies",
    };

    const { rerender } = render(
      <BookingDrawer activeTool={mockTool} onOpenChange={vi.fn()} />
    );

    // Apply promo code on first tool
    const promoInput = screen.getByPlaceholderText("Have a promo code?");
    const applyButton = screen.getByRole("button", { name: "Apply" });
    await user.type(promoInput, "SAVE20");
    await user.click(applyButton);
    expect(screen.getByText("Promo discount (10%)")).toBeInTheDocument();

    // Rerender with second tool
    rerender(<BookingDrawer activeTool={secondTool} onOpenChange={vi.fn()} />);

    expect(screen.getByText("Bosch Professional Jigsaw")).toBeInTheDocument();
    expect(screen.getByText("BuildCraft Supplies")).toBeInTheDocument();
    expect(screen.queryByText("DeWalt 20V Max Drill")).not.toBeInTheDocument();

    // Promo code and discount from first tool are NOT retained
    expect(screen.queryByText("Promo discount (10%)")).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText("Have a promo code?")).toHaveValue("");
  });
});
