"use client";

import { useState } from "react";

import { BookingWidget } from "@/components/home/booking-widget";
import { FiltersSidebar } from "@/components/home/filters-sidebar";
import { MapWidget } from "@/components/home/map-widget";
import { ToolCatalogSection } from "@/components/home/tool-catalog-section";
import type { ToolItem } from "@/components/home/tool-card";
import { TopVendorsWidget } from "@/components/home/top-vendors-widget";

export function MarketplaceView({
  catalogError = false,
  initialTools = [],
  totalCount = 0,
}: {
  catalogError?: boolean;
  initialTools?: ToolItem[];
  totalCount?: number;
}) {
  const [selectedToolId, setSelectedToolId] = useState(initialTools[0]?.id);
  const selectedTool =
    initialTools.find((tool) => tool.id === selectedToolId) ?? initialTools[0];

  return (
    <div id="catalog" className="mx-auto max-w-[94rem] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 xl:gap-8">
        {/* Left Column: Filters Sidebar (approx 2.5 cols on xl) */}
        <div className="lg:col-span-3 xl:col-span-2">
          <FiltersSidebar />
        </div>

        {/* Center Column: Tool Catalog Grid (approx 6.5 cols on xl) */}
        <div className="lg:col-span-9 xl:col-span-7">
          <ToolCatalogSection
            loadFailed={catalogError}
            onSelectTool={(tool) => setSelectedToolId(tool.id)}
            tools={initialTools}
            totalCount={totalCount}
          />
        </div>

        {/* Right Column: Map, Top Vendors & Booking Widget (approx 3 cols on xl) */}
        <div className="space-y-6 lg:col-span-12 xl:col-span-3">
          <MapWidget />
          <TopVendorsWidget />
          {selectedTool ? (
            <BookingWidget activeTool={selectedTool} />
          ) : (
            <div className="rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-600 shadow-sm">
              Select a tool to start a booking.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
