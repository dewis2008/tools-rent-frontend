import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MarketplaceView } from "@/components/home/marketplace-view";
import { TopVendorsCard } from "@/components/home/top-vendors-widget";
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
    city: "Kaunas",
    vendorName: "Alpha Tools",
    vendorVerified: true,
    rating: 4.8,
    reviewCount: 42,
  },
  {
    id: "tool-2",
    title: "Tool 2 Circular Saw",
    pricePerDay: 40,
    city: "Vilnius",
    vendorName: "Beta Supplies",
    vendorVerified: false,
    rating: 4.5,
    reviewCount: 15,
  },
];

describe("MarketplaceView", () => {
  it("keeps a filtered city on the map when no tools match", () => {
    render(<MarketplaceView initialTools={[]} location="Kaunas" />);

    expect(screen.getByText("Kaunas, Lithuania")).toBeInTheDocument();
  });

  it("renders map and top vendors widgets without showing booking content initially", () => {
    render(
      <MarketplaceView
        initialTools={mockTools}
        topVendors={
          <TopVendorsCard
            vendors={[
              {
                active_tools_count: 2,
                business_name: "Alpha Tools",
                id: "vendor-1",
                rating: 4.8,
                verification_status: "approved",
              },
            ]}
          />
        }
        totalCount={2}
      />,
    );

    expect(screen.getByText("Explore in map")).toBeInTheDocument();
    expect(screen.getByText("Kaunas, Lithuania")).toBeInTheDocument();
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
    expect(screen.getByText("Kaunas, Lithuania")).toBeInTheDocument();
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
    expect(screen.getByText("Vilnius, Lithuania")).toBeInTheDocument();
    expect(within(dialog2).getByText("Your booking")).toBeInTheDocument();
    expect(within(dialog2).getByText("Tool 2 Circular Saw")).toBeInTheDocument();
    expect(within(dialog2).getByText("Beta Supplies")).toBeInTheDocument();
    expect(within(dialog2).queryByText("Tool 1 Heavy Drill")).not.toBeInTheDocument();
  });

  it("handles keyboard lifecycle: opens via keyboard, dismisses via Escape, restores focus to the exact trigger, and keeps next session fresh", async () => {
    const user = userEvent.setup();
    render(<MarketplaceView initialTools={mockTools} totalCount={2} />);

    const rentButton1 = document.getElementById("rent-trigger-tool-1");
    const rentButton2 = document.getElementById("rent-trigger-tool-2");
    expect(rentButton1).toBeInTheDocument();
    expect(rentButton2).toBeInTheDocument();

    // 1. Keyboard focus and trigger Rent now on Tool 1
    rentButton1?.focus();
    expect(rentButton1).toHaveFocus();
    await user.keyboard("{Enter}");

    // Dialog opens for Tool 1
    const dialog1 = screen.getByRole("dialog", { name: /your booking/i });
    expect(dialog1).toBeInTheDocument();
    expect(within(dialog1).getByText("Tool 1 Heavy Drill")).toBeInTheDocument();

    // 2. Modify booking state on Tool 1 (apply promo code)
    const promoInput = screen.getByPlaceholderText("Have a promo code?");
    const applyButton = screen.getByRole("button", { name: "Apply" });
    await user.type(promoInput, "DISCOUNT10");
    await user.click(applyButton);
    expect(screen.getByText("Promo discount (10%)")).toBeInTheDocument();

    // 3. Dismiss drawer with Escape key
    await user.keyboard("{Escape}");

    // Drawer closes
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.queryByText("Your booking")).not.toBeInTheDocument();

    // 4. Focus returns to the exact Rent now trigger for Tool 1
    expect(rentButton1).toHaveFocus();

    // 5. Open Tool 2 via keyboard
    rentButton2?.focus();
    expect(rentButton2).toHaveFocus();
    await user.keyboard("{Enter}");

    // Dialog opens for Tool 2
    const dialog2 = screen.getByRole("dialog", { name: /your booking/i });
    expect(dialog2).toBeInTheDocument();
    expect(within(dialog2).getByText("Tool 2 Circular Saw")).toBeInTheDocument();
    expect(within(dialog2).queryByText("Tool 1 Heavy Drill")).not.toBeInTheDocument();

    // 6. Assert fresh booking session (promo from Tool 1 is NOT retained)
    expect(screen.queryByText("Promo discount (10%)")).not.toBeInTheDocument();
    const promoInputTool2 = screen.getByPlaceholderText("Have a promo code?");
    expect(promoInputTool2).toHaveValue("");

    // 7. Dismiss Tool 2 drawer via Escape key
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Focus returns to the exact Rent now trigger for Tool 2
    expect(rentButton2).toHaveFocus();
  });
});
