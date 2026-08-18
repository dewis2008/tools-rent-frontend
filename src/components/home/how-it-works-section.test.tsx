import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { HowItWorksSection } from "@/components/home/how-it-works-section";

describe("HowItWorksSection", () => {
  it("renders main heading, badge, and default renter steps", () => {
    render(<HowItWorksSection />);

    expect(screen.getByRole("heading", { level: 2, name: /How ToolRent works/i })).toBeInTheDocument();
    expect(screen.getByText("Simple, Fast & Protected")).toBeInTheDocument();

    // Renter steps
    expect(screen.getByText("Search & Compare")).toBeInTheDocument();
    expect(screen.getByText("Reserve & Protect")).toBeInTheDocument();
    expect(screen.getByText("Quick Handover / Lock Code")).toBeInTheDocument();
    expect(screen.getByText("Do the Job & Return")).toBeInTheDocument();
  });

  it("switches to vendor steps when clicking the vendor toggle button", async () => {
    const user = userEvent.setup();
    render(<HowItWorksSection />);

    const vendorButton = screen.getByRole("button", { name: /For Tool Owners/i });
    await user.click(vendorButton);

    expect(screen.getByText("List Your Equipment")).toBeInTheDocument();
    expect(screen.getByText("Accept Verified Bookings")).toBeInTheDocument();
    expect(screen.getByText("Secure Handover & Lockbox")).toBeInTheDocument();
    expect(screen.getByText("Direct Payouts & Protection")).toBeInTheDocument();
  });

  it("renders value guarantees banner and allows expanding FAQ items", async () => {
    const user = userEvent.setup();
    render(<HowItWorksSection />);

    expect(screen.getByText("$10,000 Damage Cover")).toBeInTheDocument();
    expect(screen.getByText("100% Verified Members")).toBeInTheDocument();

    // First FAQ is open by default
    expect(
      screen.getByText(/When you reserve a tool, a temporary deposit pre-authorization/i)
    ).toBeInTheDocument();

    // Click on another FAQ
    const faqButton = screen.getByRole("button", {
      name: /Can I choose job-site delivery instead of picking up\?/i,
    });
    await user.click(faqButton);

    expect(
      screen.getByText(/Vendors offering delivery display a 'Delivery available' badge/i)
    ).toBeInTheDocument();
  });

  it("renders smart lockbox tech spotlight and CTA buttons", () => {
    render(<HowItWorksSection isStandalonePage />);

    expect(screen.getByText("Pickup & return on your own schedule")).toBeInTheDocument();
    expect(screen.getByText("Contactless Smart Lockbox Tech")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Explore Available Tools/i })).toHaveAttribute(
      "href",
      "/#catalog"
    );
    expect(screen.getByRole("link", { name: /Become a Tool Vendor/i })).toHaveAttribute(
      "href",
      "/vendor"
    );
  });
});
