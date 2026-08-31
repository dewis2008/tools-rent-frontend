import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  TopVendorsCard,
  TopVendorsLoading,
} from "@/components/home/top-vendors-widget";

const vendors = [
  {
    active_tools_count: 6,
    business_name: "Reliable Tool Hire",
    id: "12",
    rating: 4.8,
    verification_status: "approved" as const,
  },
  {
    active_tools_count: 2,
    business_name: "City Workshop Rentals",
    id: "13",
    rating: 4.5,
    verification_status: "approved" as const,
  },
];

describe("TopVendorsCard", () => {
  it("renders real vendor fields and a working view-all link", () => {
    render(<TopVendorsCard vendors={vendors} />);

    expect(screen.getByText("Reliable Tool Hire")).toBeInTheDocument();
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.getByText("6 active tools")).toBeInTheDocument();
    expect(screen.queryByText("ToolHub LA")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View all" })).toHaveAttribute(
      "href",
      "/vendors",
    );
  });

  it("keeps the card useful when there are no vendors or the API fails", () => {
    const { rerender } = render(<TopVendorsCard vendors={[]} />);

    expect(screen.getByText("No rated vendors yet.")).toBeInTheDocument();

    rerender(<TopVendorsCard error vendors={[]} />);

    expect(
      screen.getByText("Vendors are temporarily unavailable."),
    ).toBeInTheDocument();
  });

  it("shows a structural loading skeleton without mock vendor content", () => {
    render(<TopVendorsLoading />);

    expect(
      screen.getByRole("status", { name: "Loading top rated vendors" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("ToolHub LA")).not.toBeInTheDocument();
  });
});
