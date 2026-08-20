import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ToolDetailGallery } from "@/components/tools/tool-detail-gallery";

describe("ToolDetailGallery", () => {
  it("renders main image, category badge, and vendor badge", () => {
    render(
      <ToolDetailGallery
        categoryName="Power Tools"
        images={[{ id: "1", is_main: true }, { id: "2" }]}
        mainImage={{ id: "1" }}
        title="Cordless Hammer Drill"
        vendorVerified={true}
      />,
    );

    expect(screen.getByText("Power Tools")).toBeInTheDocument();
    expect(screen.getByText("Verified Vendor")).toBeInTheDocument();
    expect(screen.getByText("1 / 2")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Photo thumbnails" })).toBeInTheDocument();
  });

  it("handles thumbnail selection and next/prev navigation", async () => {
    const user = userEvent.setup();
    render(
      <ToolDetailGallery
        categoryName="Power Tools"
        images={[{ id: "1", is_main: true }, { id: "2" }]}
        mainImage={{ id: "1" }}
        title="Cordless Hammer Drill"
      />,
    );

    const nextButton = screen.getByRole("button", { name: "Next photo" });
    await user.click(nextButton);

    expect(screen.getByText("2 / 2")).toBeInTheDocument();

    const prevButton = screen.getByRole("button", { name: "Previous photo" });
    await user.click(prevButton);

    expect(screen.getByText("1 / 2")).toBeInTheDocument();
  });

  it("handles empty image array gracefully with fallback indicator", () => {
    render(
      <ToolDetailGallery
        images={[]}
        mainImage={null}
        title="Tool Without Images"
      />,
    );

    expect(screen.getByText("No photo available")).toBeInTheDocument();
  });
});
