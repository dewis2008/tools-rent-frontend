"use client";

import { useRef, useState } from "react";

import { BookingDrawer } from "@/components/home/booking-drawer";
import { FiltersSidebar } from "@/components/home/filters-sidebar";
import { MapWidget } from "@/components/home/map-widget";
import { ToolCatalogSection } from "@/components/home/tool-catalog-section";
import type { ToolItem } from "@/components/home/tool-card";
import { TopVendorsWidget } from "@/components/home/top-vendors-widget";

export function MarketplaceView({
  catalogError = false,
  initialTools = [],
  location,
  totalCount = 0,
}: {
  catalogError?: boolean;
  initialTools?: ToolItem[];
  location?: string;
  totalCount?: number;
}) {
  const [selectedTool, setSelectedTool] = useState<ToolItem | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const mapLocation = selectedTool?.city ?? location ?? initialTools[0]?.city;

  const handleSelectTool = (tool: ToolItem) => {
    triggerRef.current =
      typeof document !== "undefined"
        ? document.getElementById(`rent-trigger-${tool.id}`)
        : null;
    setSelectedTool(tool);
  };

  return (
    <div id="catalog" className="mx-auto max-w-[94rem] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 xl:gap-8">
        {/* Left Column: Filters Sidebar (approx 2.5 cols on xl) */}
        <div className="lg:col-span-3 xl:col-span-2">
          <FiltersSidebar initialTools={initialTools} location={mapLocation} />
        </div>

        {/* Center Column: Tool Catalog Grid (approx 6.5 cols on xl) */}
        <div className="lg:col-span-9 xl:col-span-7">
          <ToolCatalogSection
            loadFailed={catalogError}
            onSelectTool={handleSelectTool}
            tools={initialTools}
            totalCount={totalCount}
          />
        </div>

        {/* Right Column: Map & Top Vendors (approx 3 cols on xl) */}
        <div className="space-y-6 lg:col-span-12 xl:col-span-3">
          <MapWidget
            location={mapLocation}
            selectedToolId={selectedTool?.id}
            tools={initialTools}
          />
          <TopVendorsWidget />
        </div>
      </div>

      <BookingDrawer
        activeTool={selectedTool}
        finalFocus={triggerRef}
        onOpenChange={(open) => {
          if (!open) setSelectedTool(null);
        }}
      />
    </div>
  );
}
