"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, ChevronLeft, ChevronRight, ImageIcon, Sparkles } from "lucide-react";

import { toolImageUrl } from "@/features/tools/urls";
import { cn } from "@/lib/utils";

export interface ToolGalleryImage {
  id: string | number;
  is_main?: boolean;
  url?: string;
}

export interface ToolDetailGalleryProps {
  categoryName?: string;
  images: ToolGalleryImage[];
  mainImage?: ToolGalleryImage | null;
  title: string;
  vendorVerified?: boolean;
}

export function ToolDetailGallery({
  categoryName,
  images,
  mainImage,
  title,
  vendorVerified,
}: ToolDetailGalleryProps) {
  const allImages = images.length > 0
    ? images
    : mainImage
      ? [mainImage]
      : [];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  const activeImage = allImages[selectedIndex] ?? null;
  const isCurrentFailed = !activeImage || !!imageErrors[selectedIndex];

  const handlePrev = () => {
    if (allImages.length <= 1) return;
    setSelectedIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const handleNext = () => {
    if (allImages.length <= 1) return;
    setSelectedIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <section aria-label="Tool photo gallery" className="flex flex-col gap-3">
      {/* Main Image Container */}
      <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-xs sm:aspect-[16/10]">
        {/* Category & Verified Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
          {categoryName ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-gray-800 shadow-xs backdrop-blur-xs">
              <Sparkles className="size-3 text-[#F3AA18]" />
              {categoryName}
            </span>
          ) : null}
          {vendorVerified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50/90 px-2.5 py-1 text-xs font-semibold text-blue-700 shadow-xs backdrop-blur-xs">
              <CheckCircle2 className="size-3.5 fill-blue-600 text-white" />
              Verified Vendor
            </span>
          ) : null}
        </div>

        {/* Main Display */}
        {isCurrentFailed ? (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-gray-400">
            <ImageIcon aria-hidden="true" className="size-16 stroke-1" />
            <span className="text-xs font-medium">No photo available</span>
          </div>
        ) : (
          <Image
            alt={`${title} - Photo ${selectedIndex + 1}`}
            className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.02]"
            fill
            onError={() =>
              setImageErrors((prev) => ({ ...prev, [selectedIndex]: true }))
            }
            priority
            sizes="(min-width: 1280px) 50vw, (min-width: 768px) 60vw, 100vw"
            src={activeImage.url ?? toolImageUrl(String(activeImage.id))}
            unoptimized
          />
        )}

        {/* Prev / Next Controls (if more than 1 image) */}
        {allImages.length > 1 && (
          <>
            <button
              aria-label="Previous photo"
              className="absolute top-1/2 left-3 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md backdrop-blur-xs transition-transform hover:scale-105 hover:bg-white active:scale-95"
              onClick={handlePrev}
              type="button"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              aria-label="Next photo"
              className="absolute top-1/2 right-3 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-gray-700 shadow-md backdrop-blur-xs transition-transform hover:scale-105 hover:bg-white active:scale-95"
              onClick={handleNext}
              type="button"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}

        {/* Image Counter Pill */}
        {allImages.length > 1 && (
          <div className="absolute right-3 bottom-3 z-10 rounded-md bg-gray-950/70 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
            {selectedIndex + 1} / {allImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails Row */}
      {allImages.length > 1 && (
        <div
          aria-label="Photo thumbnails"
          className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="region"
        >
          {allImages.map((image, idx) => {
            const isSelected = idx === selectedIndex;
            const isFailed = !!imageErrors[idx];

            return (
              <button
                aria-label={`View photo ${idx + 1}`}
                aria-pressed={isSelected}
                className={cn(
                  "relative aspect-[4/3] h-16 shrink-0 overflow-hidden rounded-lg border-2 bg-gray-50 transition-all sm:h-20",
                  isSelected
                    ? "border-[#F3AA18] ring-2 ring-[#F3AA18]/30 shadow-xs"
                    : "border-gray-200 opacity-70 hover:border-gray-300 hover:opacity-100",
                )}
                key={image.id ?? idx}
                onClick={() => setSelectedIndex(idx)}
                type="button"
              >
                {isFailed ? (
                  <span className="flex size-full items-center justify-center text-gray-300">
                    <ImageIcon className="size-5" />
                  </span>
                ) : (
                  <Image
                    alt=""
                    className="object-contain p-1"
                    fill
                    onError={() =>
                      setImageErrors((prev) => ({ ...prev, [idx]: true }))
                    }
                    sizes="80px"
                    src={image.url ?? toolImageUrl(String(image.id))}
                    unoptimized
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
