import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ToolCatalogSection } from "@/components/home/tool-catalog-section";

describe("ToolCatalogSection", () => {
  it("shows an honest empty catalog", () => {
    render(<ToolCatalogSection tools={[]} totalCount={0} />);

    expect(screen.getByText("0 tools found")).toBeInTheDocument();
    expect(
      screen.getByText("No tools are available for the current filters."),
    ).toBeInTheDocument();
  });

  it("shows a catalog error without fallback listings", () => {
    render(<ToolCatalogSection loadFailed tools={[]} totalCount={0} />);

    expect(
      screen.getByText("We couldn't load the catalog. Please try again shortly."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("supports a vendor-specific empty state", () => {
    render(
      <ToolCatalogSection
        emptyDescription="This vendor has no active listings."
        emptyTitle="No tools currently available"
        tools={[]}
        totalCount={0}
      />,
    );

    expect(screen.getByText("No tools currently available")).toBeInTheDocument();
    expect(screen.getByText("This vendor has no active listings.")).toBeInTheDocument();
  });
});
