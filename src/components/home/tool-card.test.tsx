import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ToolCard, type ToolItem } from "@/components/home/tool-card";

const mockTool: ToolItem = {
  id: "dewalt-drill-test",
  title: "DeWalt 20V Max Drill",
  pricePerDay: 18,
  image: "/images/tools/dewalt-drill.jpg",
  vendorName: "ToolHub LA",
  vendorVerified: true,
  distance: "2.1 mi",
  rating: 4.9,
  reviewCount: 320,
  popular: true,
};

describe("ToolCard", () => {
  it("renders tool details, price, vendor and handles rent selection", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();

    render(<ToolCard onSelect={onSelect} tool={mockTool} />);

    expect(screen.getByText("Popular")).toBeInTheDocument();
    expect(screen.getByText("$18")).toBeInTheDocument();
    expect(screen.getByText("DeWalt 20V Max Drill")).toBeInTheDocument();
    expect(screen.getByText("ToolHub LA")).toBeInTheDocument();
    expect(screen.getByText(/2.1 mi away/)).toBeInTheDocument();

    const rentButton = screen.getByRole("button", { name: /rent now/i });
    await user.click(rentButton);

    expect(onSelect).toHaveBeenCalledWith(mockTool);
  });

  it("links the vendor profile and tool detail when no booking drawer is provided", () => {
    render(<ToolCard tool={{ ...mockTool, vendorId: "vendor-12" }} />);

    expect(screen.getByRole("link", { name: "ToolHub LA" })).toHaveAttribute(
      "href",
      "/vendors/vendor-12",
    );
    expect(screen.getByRole("link", { name: "View tool" })).toHaveAttribute(
      "href",
      "/tools/dewalt-drill-test",
    );
  });
});
