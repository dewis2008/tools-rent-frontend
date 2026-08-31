import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPublicTools } from "@/features/tools/queries";
import { getPublicVendorProfile } from "@/features/vendors/queries";
import PublicVendorPage from "@/app/vendors/[id]/page";

vi.mock("@/components/layout/public-header", () => ({ PublicHeader: () => null }));
vi.mock("@/components/home/category-nav", () => ({ CategoryNav: () => null }));
vi.mock("@/features/tools/queries", () => ({ getPublicTools: vi.fn() }));
vi.mock("@/features/vendors/queries", () => ({ getPublicVendorProfile: vi.fn() }));

const getPublicToolsMock = vi.mocked(getPublicTools);
const getPublicVendorProfileMock = vi.mocked(getPublicVendorProfile);

const vendor = {
  active_tools_count: 1,
  business_name: "Reliable Tool Hire",
  id: "12",
  rating: 4.8,
  verification_status: "approved" as const,
};

const pagination = {
  currentPage: 1,
  lastPage: 1,
  perPage: 12,
  total: 1,
};

beforeEach(() => {
  getPublicVendorProfileMock.mockReset().mockResolvedValue(vendor);
  getPublicToolsMock.mockReset().mockResolvedValue({
    items: [
      {
        category: null,
        category_id: "3",
        city: "Vilnius",
        deposit_amount: 40,
        description: "Drill",
        id: "tool-1",
        images: [],
        main_image: null,
        map_latitude: null,
        map_longitude: null,
        price_per_day: 18,
        status: "active",
        title: "Cordless drill",
        updated_at: null,
        created_at: null,
        vendor,
        vendor_id: "12",
        address: null,
      },
    ],
    pagination,
  });
});

describe("PublicVendorPage", () => {
  it("renders real vendor inventory with a tool detail CTA", async () => {
    render(
      await PublicVendorPage({
        params: Promise.resolve({ id: "12" }),
        searchParams: Promise.resolve({}),
      }),
    );

    expect(screen.getByRole("heading", { name: "Reliable Tool Hire" })).toBeInTheDocument();
    expect(screen.getByText("Cordless drill")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View tool" })).toHaveAttribute(
      "href",
      "/tools/tool-1",
    );
  });

  it("keeps the vendor visible when its inventory is empty", async () => {
    getPublicToolsMock.mockResolvedValueOnce({ items: [], pagination: { ...pagination, total: 0 } });

    render(
      await PublicVendorPage({
        params: Promise.resolve({ id: "12" }),
        searchParams: Promise.resolve({}),
      }),
    );

    expect(screen.getByRole("heading", { name: "Reliable Tool Hire" })).toBeInTheDocument();
    expect(screen.getByText("No tools currently available")).toBeInTheDocument();
  });

  it("keeps the vendor profile when inventory loading fails", async () => {
    getPublicToolsMock.mockRejectedValueOnce(new Error("inventory unavailable"));

    render(
      await PublicVendorPage({
        params: Promise.resolve({ id: "12" }),
        searchParams: Promise.resolve({}),
      }),
    );

    expect(screen.getByRole("heading", { name: "Reliable Tool Hire" })).toBeInTheDocument();
    expect(screen.getByText("Inventory temporarily unavailable")).toBeInTheDocument();
  });
});
