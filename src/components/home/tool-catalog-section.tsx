"use client";

import { useState } from "react";
import { Grid, LayoutList } from "lucide-react";

import { ToolCard, type ToolItem } from "@/components/home/tool-card";

export function ToolCatalogSection({
  emptyDescription = "No tools are available for the current filters.",
  emptyTitle = "No tools found",
  loadFailed = false,
  tools = [],
  totalCount = 0,
  onSelectTool,
}: {
  emptyDescription?: string;
  emptyTitle?: string;
  loadFailed?: boolean;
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
    if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
    return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <p className="text-xs font-bold text-gray-700">
          {totalCount} tools found
        </p>

        {sortedTools.length > 0 && (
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
        )}
      </div>

      {/* Grid of Tool Cards */}
      {sortedTools.length > 0 ? (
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
      ) : (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <h2 className="text-base font-bold text-gray-900">
            {loadFailed ? "Tools are temporarily unavailable" : emptyTitle}
          </h2>
          <p className="mt-2 text-sm text-gray-600" role="status">
            {loadFailed
              ? "We couldn't load the catalog. Please try again shortly."
              : emptyDescription}
          </p>
        </div>
      )}
    </div>
  );
}
