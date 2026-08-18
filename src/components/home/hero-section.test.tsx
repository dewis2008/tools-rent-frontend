import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HeroSection } from "@/components/home/hero-section";

describe("HeroSection", () => {
  it("renders headline, subtitle, search input and popular tags", () => {
    render(<HeroSection />);

    expect(screen.getByText("Get the right tools.")).toBeInTheDocument();
    expect(screen.getByText("Rent it. Do it.")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("What are you working on?")
    ).toBeInTheDocument();
    expect(screen.getByText("Trusted by thousands")).toBeInTheDocument();
    expect(screen.getByText("Drill")).toBeInTheDocument();
    expect(screen.getByText("Pressure Washer")).toBeInTheDocument();
  });
});
