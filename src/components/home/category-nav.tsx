"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Award,
  Building2,
  Drill,
  Sparkles,
  TrendingUp,
  Trees,
  Wrench,
  UtilityPole,
} from "lucide-react";

import { cn } from "@/lib/utils";

const CATEGORIES = [
  { id: "power-tools", label: "Power Tools", icon: Drill },
  { id: "hand-tools", label: "Hand Tools", icon: Wrench },
  { id: "ladders", label: "Ladders", icon: UtilityPole },
  { id: "outdoor", label: "Outdoor", icon: Trees },
  { id: "construction", label: "Construction", icon: Building2 },
  { id: "cleaning", label: "Cleaning", icon: Sparkles },
  { id: "trending", label: "Trending", icon: TrendingUp },
  { id: "brands", label: "Brands", icon: Award },
];

export function CategoryNav() {
  const searchParams = useSearchParams();
  const activeCategory = searchParams?.get("category") ?? null;

  return (
    <nav
      aria-label="Categories navigation"
      className="border-b border-gray-200 bg-white shadow-xs"
    >
      <div className="mx-auto flex max-w-[94rem] items-center justify-start gap-1 overflow-x-auto px-4 py-2.5 sm:justify-between sm:px-6 lg:px-8">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategory === cat.id;

          return (
            <Link
              className={cn(
                "group flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold text-gray-600 transition-all hover:bg-gray-50 hover:text-gray-900",
                isActive && "bg-amber-50 text-gray-950 font-bold"
              )}
              href={isActive ? "/" : `/?category=${encodeURIComponent(cat.id)}`}
              key={cat.id}
            >
              <Icon
                className={cn(
                  "size-4 text-gray-500 transition-colors group-hover:text-gray-900",
                  isActive && "text-[#F3AA18]"
                )}
              />
              <span className="whitespace-nowrap">{cat.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
