import Link from "next/link";
import { CheckCircle2, Star } from "lucide-react";

type VendorInfo = {
  id: string;
  name: string;
  rating: number;
  reviews: number;
  distance: string;
  iconBg: string;
  iconColor: string;
  initials: string;
};

const VENDORS: VendorInfo[] = [
  {
    id: "1",
    name: "ToolHub LA",
    rating: 4.9,
    reviews: 320,
    distance: "2.1 mi",
    iconBg: "bg-gray-900",
    iconColor: "text-white",
    initials: "TH",
  },
  {
    id: "2",
    name: "ProTools Rentals",
    rating: 4.9,
    reviews: 410,
    distance: "2.7 mi",
    iconBg: "bg-amber-950",
    iconColor: "text-amber-400",
    initials: "PT",
  },
  {
    id: "3",
    name: "CleanPro Rentals",
    rating: 4.7,
    reviews: 185,
    distance: "4.2 mi",
    iconBg: "bg-emerald-900",
    iconColor: "text-emerald-400",
    initials: "CP",
  },
  {
    id: "4",
    name: "BuildBetter",
    rating: 4.6,
    reviews: 150,
    distance: "6.3 mi",
    iconBg: "bg-slate-900",
    iconColor: "text-sky-400",
    initials: "BB",
  },
];

export function TopVendorsWidget() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <h2 className="text-sm font-bold text-gray-900">Top rated vendors</h2>
        <Link
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          href="/vendors"
        >
          View all
        </Link>
      </div>

      <div className="mt-2.5 space-y-3">
        {VENDORS.map((vendor) => (
          <div
            className="group flex items-center gap-3 transition-colors"
            key={vendor.id}
          >
            {/* Vendor Logo Avatar */}
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${vendor.iconBg} ${vendor.iconColor} text-xs font-black shadow-xs`}
            >
              {vendor.initials}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="truncate text-xs font-bold text-gray-900 group-hover:text-amber-600">
                  {vendor.name}
                </span>
                <CheckCircle2 className="size-3.5 shrink-0 fill-blue-600 text-white" />
              </div>
              <div className="flex items-center gap-1 text-[11px] text-gray-500">
                <Star className="size-3 fill-amber-400 text-amber-400" />
                <span>
                  {vendor.rating} ({vendor.reviews})
                </span>
                <span>•</span>
                <span>{vendor.distance}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
