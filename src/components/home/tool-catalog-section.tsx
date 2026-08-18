"use client";

import { useState } from "react";
import { Grid, LayoutList } from "lucide-react";

import { ToolCard, type ToolItem } from "@/components/home/tool-card";

export const DEFAULT_TOOLS: ToolItem[] = [
  {
    id: "dewalt-20v-drill",
    title: "DeWalt 20V Max Drill",
    pricePerDay: 18,
    image: "/images/tools/dewalt-drill.jpg",
    vendorName: "ToolHub LA",
    vendorVerified: true,
    distance: "2.1 mi",
    rating: 4.9,
    reviewCount: 320,
    popular: true,
  },
  {
    id: "24ft-extension-ladder",
    title: "24ft Extension Ladder",
    pricePerDay: 12,
    image: "/images/tools/extension-ladder.jpg",
    vendorName: "LA Ladder Co.",
    vendorVerified: true,
    distance: "3.4 mi",
    rating: 4.8,
    reviewCount: 210,
  },
  {
    id: "karcher-pressure-washer",
    title: "Kärcher Pressure Washer",
    pricePerDay: 25,
    image: "/images/tools/pressure-washer.jpg",
    vendorName: "CleanPro Rentals",
    vendorVerified: true,
    distance: "4.2 mi",
    rating: 4.7,
    reviewCount: 185,
  },
  {
    id: "dewalt-circular-saw",
    title: "DeWalt Circular Saw",
    pricePerDay: 20,
    image: "/images/tools/circular-saw.jpg",
    vendorName: "ProTools Rentals",
    vendorVerified: true,
    distance: "2.7 mi",
    rating: 4.9,
    reviewCount: 410,
  },
  {
    id: "cement-mixer-5-cu-ft",
    title: "Cement Mixer 5 cu ft",
    pricePerDay: 35,
    image: "/images/tools/cement-mixer.jpg",
    vendorName: "BuildBetter",
    vendorVerified: true,
    distance: "6.3 mi",
    rating: 4.6,
    reviewCount: 150,
  },
  {
    id: "makita-orbital-sander",
    title: "Makita Orbital Sander",
    pricePerDay: 15,
    image: "/images/tools/orbital-sander.jpg",
    vendorName: "Socal Tools",
    vendorVerified: true,
    distance: "3.1 mi",
    rating: 4.8,
    reviewCount: 95,
  },
  {
    id: "reciprocating-saw",
    title: "Reciprocating Saw",
    pricePerDay: 17,
    image: "/images/tools/reciprocating-saw.jpg",
    vendorName: "ToolHub LA",
    vendorVerified: true,
    distance: "2.1 mi",
    rating: 4.9,
    reviewCount: 320,
  },
  {
    id: "jobsite-table-saw",
    title: "Jobsite Table Saw",
    pricePerDay: 40,
    image: "/images/tools/table-saw.jpg",
    vendorName: "ProTools Rentals",
    vendorVerified: true,
    distance: "5.8 mi",
    rating: 4.7,
    reviewCount: 88,
  },
];

export function ToolCatalogSection({
  tools = DEFAULT_TOOLS,
  totalCount = 238,
  onSelectTool,
}: {
  tools?: ToolItem[];
  totalCount?: number;
  onSelectTool?: (tool: ToolItem) => void;
}) {
  const [sortBy, setSortBy] = useState("recommended");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Sort tools
  const sortedTools = [...tools].sort((a, b) => {
    if (sortBy === "price-asc") return a.pricePerDay - b.pricePerDay;
    if (sortBy === "price-desc") return b.pricePerDay - a.pricePerDay;
    if (sortBy === "rating") return b.rating - a.rating;
    return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <p className="text-xs font-bold text-gray-700">
          {totalCount} tools found
        </p>

        <div className="flex items-center gap-3">
          {/* Sort selector */}
          <div className="flex items-center gap-1.5 text-xs text-gray-600">
            <span>Sort by</span>
            <select
              aria-label="Sort tools"
              className="rounded-md border border-gray-200 bg-white py-1 pr-7 pl-2 text-xs font-semibold text-gray-800 focus:border-amber-400 focus:outline-none"
              onChange={(e) => setSortBy(e.target.value)}
              value={sortBy}
            >
              <option value="recommended">Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center rounded-md border border-gray-200 bg-white p-0.5">
            <button
              aria-label="Grid view"
              className={`rounded p-1 transition-colors ${
                viewMode === "grid"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-400 hover:text-gray-600"
              }`}
              onClick={() => setViewMode("grid")}
              type="button"
            >
              <Grid className="size-4" />
            </button>
            <button
              aria-label="List view"
              className={`rounded p-1 transition-colors ${
                viewMode === "list"
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-400 hover:text-gray-600"
              }`}
              onClick={() => setViewMode("list")}
              type="button"
            >
              <LayoutList className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Tool Cards */}
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            : "grid grid-cols-1 gap-3"
        }
      >
        {sortedTools.map((tool) => (
          <ToolCard
            key={tool.id}
            onSelect={onSelectTool}
            tool={tool}
          />
        ))}
      </div>
    </div>
  );
}
