import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ToolVendorCard } from "@/components/tools/tool-vendor-card";

describe("ToolVendorCard", () => {
  it("links to the real vendor profile without fabricated metrics", () => {
    render(
      <ToolVendorCard
        city="Vilnius"
        vendor={{
          business_name: "Reliable Tool Hire",
          id: "12",
          rating: 4.8,
          verification_status: "approved",
        }}
      />,
    );

    expect(screen.getByRole("link", { name: "Reliable Tool Hire" })).toHaveAttribute(
      "href",
      "/vendors/12",
    );
    expect(screen.getByRole("link", { name: "View inventory" })).toHaveAttribute(
      "href",
      "/vendors/12",
    );
    expect(screen.getByText("4.8")).toBeInTheDocument();
    expect(screen.queryByText(/reviews|response|inspected/i)).not.toBeInTheDocument();
  });
});
