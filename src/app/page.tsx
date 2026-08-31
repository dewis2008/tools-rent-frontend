import type { Metadata } from "next";
import { Suspense } from "react";

import { CategoryNav } from "@/components/home/category-nav";
import { HeroSection } from "@/components/home/hero-section";
import { MarketplaceView } from "@/components/home/marketplace-view";
import type { ToolItem } from "@/components/home/tool-card";
import { TrustFeaturesBar } from "@/components/home/trust-features-bar";
import {
  TopVendorsLoading,
  TopVendorsWidget,
} from "@/components/home/top-vendors-widget";
import { PublicHeader } from "@/components/layout/public-header";
import { getPublicTools } from "@/features/tools/queries";
import { toolImageUrl } from "@/features/tools/urls";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description:
    "Rent top-quality tools from trusted local vendors. Save money. Get the job done.",
  title: "ToolRent - Get the right tools. Rent it. Do it.",
};

type CatalogSearchParams = {
  category?: string;
  city?: string;
  max_price?: string;
  min_price?: string;
  page?: string;
  query?: string;
  sort?: string;
};

function positiveNumber(value: string | undefined): number | undefined {
  if (!value?.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const filters = await searchParams;

  let loadedTools: ToolItem[] = [];
  let totalCount = 0;
  let catalogError = false;

  try {
    const result = await getPublicTools({
      category: filters.category,
      city: filters.city,
      maxPrice: positiveNumber(filters.max_price),
      minPrice: positiveNumber(filters.min_price),
      page: Math.max(1, Math.floor(positiveNumber(filters.page) ?? 1)),
      pageSize: 12,
      query: filters.query,
    });

    loadedTools = result.items.map((tool) => ({
      id: String(tool.id),
      title: tool.title,
      pricePerDay: Number(tool.price_per_day),
      image: tool.main_image?.id
        ? toolImageUrl(tool.main_image.id)
        : undefined,
      vendorId: tool.vendor_id,
      vendorName: tool.vendor?.business_name ?? "Independent vendor",
      vendorVerified: tool.vendor?.verification_status === "approved",
      city: tool.city,
      mapLatitude: tool.map_latitude,
      mapLongitude: tool.map_longitude,
      rating: tool.vendor?.rating ?? undefined,
    }));
    totalCount = result.pagination.total;
  } catch {
    catalogError = true;
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 antialiased selection:bg-amber-400 selection:text-black">
      {/* Dark Main Header */}
      <PublicHeader location={filters.city ?? loadedTools[0]?.city} />

      {/* Categories Subnav */}
      <CategoryNav />

      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section */}
        <HeroSection initialQuery={filters.query} />

        {/* 3-Column Marketplace View (Filters, Catalog, Map & Booking Widget) */}
        <MarketplaceView
          catalogError={catalogError}
          initialTools={loadedTools}
          location={filters.city}
          topVendors={
            <Suspense fallback={<TopVendorsLoading />}>
              <TopVendorsWidget />
            </Suspense>
          }
          totalCount={totalCount}
        />

        {/* Trust Guarantees Bottom Bar */}
        <TrustFeaturesBar />
      </main>
    </div>
  );
}
