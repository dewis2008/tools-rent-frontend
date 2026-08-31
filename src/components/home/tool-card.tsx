"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Heart, ImageIcon, Star } from "lucide-react";
import { useState } from "react";

export type ToolItem = {
  id: string;
  title: string;
  pricePerDay: number;
  image?: string;
  vendorId?: string;
  vendorName: string;
  vendorVerified?: boolean;
  city?: string;
  mapLatitude?: number | null;
  mapLongitude?: number | null;
  distance?: string;
  rating?: number;
  reviewCount?: number;
  popular?: boolean;
};

export function ToolCard({
  tool,
  onSelect,
}: {
  tool: ToolItem;
  onSelect?: (tool: ToolItem) => void;
}) {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Image Container with Badges */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-gray-50">
        {tool.popular && (
          <span className="absolute top-2 left-2 z-10 rounded-full bg-[#F3AA18] px-2 py-0.5 text-[10px] font-bold text-gray-950 shadow-xs">
            Popular
          </span>
        )}

        <button
          aria-label={isFavorite ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 z-10 flex size-7 items-center justify-center rounded-full bg-white/80 text-gray-600 shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-red-500"
          onClick={(e) => {
            e.preventDefault();
            setIsFavorite(!isFavorite);
          }}
          type="button"
        >
          <Heart
            className={`size-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`}
          />
        </button>

        <Link className="relative block size-full" href={`/tools/${tool.id}`}>
          {tool.image ? (
            <Image
              alt={tool.title}
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
              src={tool.image}
            />
          ) : (
            <span className="flex size-full items-center justify-center text-gray-300">
              <ImageIcon aria-hidden="true" className="size-10" />
            </span>
          )}
        </Link>
      </div>

      {/* Content Section */}
      <div className="mt-3 flex flex-1 flex-col justify-between">
        <div>
          {/* Price */}
          <div className="flex items-baseline gap-1">
            <span className="text-base font-extrabold text-gray-950">
              ${tool.pricePerDay}
            </span>
            <span className="text-xs text-gray-500">/ day</span>
          </div>

          {/* Title */}
          <h3 className="mt-1 line-clamp-1 text-sm font-bold text-gray-900 transition-colors group-hover:text-amber-600">
            <Link href={`/tools/${tool.id}`}>{tool.title}</Link>
          </h3>

          {/* Vendor */}
          <div className="mt-1 flex items-center gap-1 text-xs text-gray-600">
            {tool.vendorId ? (
              <Link
                className="truncate transition-colors hover:text-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                href={`/vendors/${tool.vendorId}`}
              >
                {tool.vendorName}
              </Link>
            ) : (
              <span className="truncate">{tool.vendorName}</span>
            )}
            {tool.vendorVerified && (
              <CheckCircle2 className="size-3.5 shrink-0 fill-blue-600 text-white" />
            )}
          </div>

          {/* Distance & Rating */}
          {(tool.distance || tool.rating !== undefined) && (
            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-gray-500">
              {tool.distance && <span>{tool.distance} away</span>}
              {tool.distance && tool.rating !== undefined && <span>•</span>}
              {tool.rating !== undefined && (
                <span className="flex items-center gap-0.5">
                  <Star className="size-3 fill-amber-400 text-amber-400" />
                  {tool.rating}
                  {tool.reviewCount !== undefined && ` (${tool.reviewCount})`}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="mt-3 pt-2">
          {onSelect ? (
            <button
              id={`rent-trigger-${tool.id}`}
              className="w-full rounded-lg bg-[#F3AA18] py-1.5 text-xs font-bold text-gray-950 transition-colors hover:bg-[#d99000] active:scale-[0.98]"
              onClick={() => onSelect(tool)}
              type="button"
            >
              Rent now
            </button>
          ) : (
            <Link
              className="flex w-full items-center justify-center rounded-lg bg-[#F3AA18] py-1.5 text-xs font-bold text-gray-950 transition-colors hover:bg-[#d99000] active:scale-[0.98]"
              href={`/tools/${tool.id}`}
            >
              View tool
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
