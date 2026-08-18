import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import HowItWorksPage from "@/app/how-it-works/page";

vi.mock("@/components/layout/public-header", () => ({
  PublicHeader: () => <header data-testid="public-header">PublicHeader</header>,
}));

describe("HowItWorksPage", () => {
  it("renders breadcrumbs, page hero, and core sections", () => {
    render(<HowItWorksPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Rent tools locally with total confidence/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText("The ToolRent Marketplace")).toBeInTheDocument();
    expect(screen.getByText("No membership fees")).toBeInTheDocument();
    expect(screen.getByText("$10,000 equipment coverage")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /How ToolRent works/i })
    ).toBeInTheDocument();
  });
});
