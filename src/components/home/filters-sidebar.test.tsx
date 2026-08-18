import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FiltersSidebar } from "@/components/home/filters-sidebar";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("FiltersSidebar", () => {
  it("renders location slider, sections, and delivery toggle", async () => {
    const user = userEvent.setup();
    render(<FiltersSidebar />);

    expect(screen.getByText("Filters")).toBeInTheDocument();
    expect(screen.getByText("Location")).toBeInTheDocument();
    expect(screen.getByText("Within 25 miles")).toBeInTheDocument();
    expect(screen.getByText("Delivery available")).toBeInTheDocument();

    const deliverySwitch = screen.getByRole("switch");
    expect(deliverySwitch).toHaveAttribute("aria-checked", "true");
    await user.click(deliverySwitch);
    expect(deliverySwitch).toHaveAttribute("aria-checked", "false");
  });
});
