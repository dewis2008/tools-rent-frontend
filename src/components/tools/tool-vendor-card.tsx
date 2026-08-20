import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Store,
} from "lucide-react";

import type { Vendor } from "@/features/vendors/api";

export function ToolVendorCard({
  vendor,
  city,
}: {
  city: string;
  vendor?: Vendor | null;
}) {
  const businessName = vendor?.business_name ?? "Verified Equipment Partner";
  const isVerified = vendor?.verification_status === "approved" || !vendor;
  const rating = vendor?.rating ?? 4.9;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Vendor Avatar / Icon */}
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gray-900 text-[#F3AA18] shadow-xs">
            <Store className="size-6" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-extrabold text-gray-950">
                {businessName}
              </h3>
              {isVerified && (
                <span title="Verified equipment vendor">
                  <CheckCircle2 className="size-4 fill-blue-600 text-white" />
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
              <div className="flex items-center gap-1 font-semibold text-gray-900">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                <span>{rating}</span>
                <span className="font-normal text-gray-500">(18 reviews)</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <MapPin className="size-3.5 text-gray-400" />
                <span>{city}</span>
              </div>
            </div>
          </div>
        </div>

        <Link
          className="hidden rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-800 shadow-2xs transition-colors hover:border-gray-300 hover:bg-gray-50 sm:inline-flex"
          href={`/?query=${encodeURIComponent(businessName)}`}
        >
          View inventory
        </Link>
      </div>

      {/* Vendor Reliability Highlights */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-xl bg-gray-50/80 p-3 text-xs sm:grid-cols-2">
        <div className="flex items-center gap-2 text-gray-700">
          <Clock className="size-3.5 text-gray-400" />
          <span>Average response: <strong className="font-semibold text-gray-900">&lt; 15 mins</strong></span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          <span>Equipment inspected &amp; cleaned</span>
        </div>
      </div>
    </div>
  );
}
