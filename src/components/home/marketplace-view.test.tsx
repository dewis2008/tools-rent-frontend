import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MarketplaceView } from "@/components/home/marketplace-view";
import type { ToolItem } from "@/components/home/tool-card";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(),
}));

const mockTools: ToolItem[] = [
  {
    id: "tool-1",
    title: "Tool 1 Heavy Drill",
    pricePerDay: 25,
    vendorName: "Alpha Tools",
    vendorVerified: true,
    rating: 4.8,
    reviewCount: 42,
  },
  {
    id: "tool-2",
    title: "Tool 2 Circular Saw",
    pricePerDay: 40,
    vendorName: "Beta Supplies",
    vendorVerified: false,
    rating: 4.5,
    reviewCount: 15,
  },
];

describe("MarketplaceView", () => {
  it("renders map and top vendors widgets without showing booking content initially", () => {
    render(<MarketplaceView initialTools={mockTools} totalCount={2} />);

    expect(screen.getByText("Explore in map")).toBeInTheDocument();
    expect(screen.getByText("Top rated vendors")).toBeInTheDocument();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Your booking")).not.toBeInTheDocument();
  });

  it("opens booking drawer when clicking Rent now on Tool 1, closes on dismiss, and opens fresh for Tool 2", async () => {
    const user = userEvent.setup();
    render(<MarketplaceView initialTools={mockTools} totalCount={2} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Your booking")).not.toBeInTheDocument();

    const rentButtons = screen.getAllByRole("button", { name: /rent now/i });
    expect(rentButtons).toHaveLength(2);

    // 1. Click "Rent now" on Tool 1 -> opens drawer with Tool 1
    await user.click(rentButtons[0]);

    const dialog1 = screen.getByRole("dialog", { name: /your booking/i });
    expect(dialog1).toBeInTheDocument();
    expect(within(dialog1).getByText("Your booking")).toBeInTheDocument();
    expect(within(dialog1).getByText("Tool 1 Heavy Drill")).toBeInTheDocument();
    expect(within(dialog1).getByText("Alpha Tools")).toBeInTheDocument();

    // 2. Dismiss drawer via close button
    const closeButton = screen.getByRole("button", { name: /close/i });
    await user.click(closeButton);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Your booking")).not.toBeInTheDocument();

    // 3. Click "Rent now" on Tool 2 -> opens fresh drawer with Tool 2
    await user.click(rentButtons[1]);

    const dialog2 = screen.getByRole("dialog", { name: /your booking/i });
    expect(dialog2).toBeInTheDocument();
    expect(within(dialog2).getByText("Your booking")).toBeInTheDocument();
    expect(within(dialog2).getByText("Tool 2 Circular Saw")).toBeInTheDocument();
    expect(within(dialog2).getByText("Beta Supplies")).toBeInTheDocument();
    expect(within(dialog2).queryByText("Tool 1 Heavy Drill")).not.toBeInTheDocument();
  });
});

