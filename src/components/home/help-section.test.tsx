import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { HelpSection } from "@/components/home/help-section";

describe("HelpSection", () => {
  it("renders main heading, badge, search input, and core topic categories", () => {
    render(<HelpSection />);

    expect(
      screen.getByRole("heading", { level: 2, name: /Help Center & FAQs/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Support & Knowledge Base")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/Search help topics, FAQs, guides/i)
    ).toBeInTheDocument();

    // Core topic cards
    expect(
      screen.getByRole("heading", { level: 4, name: "Renting & Booking" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "Lockbox & Contactless Pickup" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "Deposits & Payments" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "$10,000 Damage Guarantee" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "Listing Tools & Vendors" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 4, name: "Safety & Equipment Check" })
    ).toBeInTheDocument();
  });

  it("filters topics and FAQs when typing in the search bar", async () => {
    const user = userEvent.setup();
    render(<HelpSection />);

    const searchInput = screen.getByPlaceholderText(/Search help topics, FAQs, guides/i);
    await user.type(searchInput, "lockbox");

    expect(screen.getByText("Lockbox & Contactless Pickup")).toBeInTheDocument();
    expect(screen.getByText("How does contactless lockbox pickup work?")).toBeInTheDocument();
  });

  it("filters FAQs by category tabs and allows toggling accordion items", async () => {
    const user = userEvent.setup();
    render(<HelpSection />);

    // Default shows the first FAQ open
    expect(screen.getByText(/How do I book a tool on ToolRent\?/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Search for the tool or category you need, select your desired rental/i)
    ).toBeInTheDocument();

    // Click on Deposits category tab
    const depositsTab = screen.getByRole("button", { name: /^Deposits & Protection$/i });
    await user.click(depositsTab);

    // Check that deposit FAQs are displayed
    expect(
      screen.getByText(/When is my security deposit released\?/i)
    ).toBeInTheDocument();
  });

  it("handles support request ticket form submission successfully", async () => {
    const user = userEvent.setup();
    render(<HelpSection />);

    const nameInput = screen.getByLabelText(/Your Full Name/i);
    const emailInput = screen.getByLabelText(/Email Address/i);
    const messageInput = screen.getByLabelText(/How can we help you\?/i);
    const submitButton = screen.getByRole("button", { name: /Send Request/i });

    await user.type(nameInput, "John Doe");
    await user.type(emailInput, "john@example.com");
    await user.type(messageInput, "I need assistance with my lock code for tomorrow.");
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/Request Received \(Ticket #TR-84920\)/i)).toBeInTheDocument();
      expect(screen.getByText(/Thank you, John Doe/i)).toBeInTheDocument();
    });
  });
});
