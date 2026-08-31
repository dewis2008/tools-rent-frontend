import Link from "next/link";
import { CheckCircle2, MapPin, Star, Store } from "lucide-react";

import type { VendorSummary } from "@/features/vendors/api";

export function ToolVendorCard({
  vendor,
  city,
}: {
  city: string;
  vendor?: VendorSummary | null;
}) {
  const businessName = vendor?.business_name ?? "Vendor details unavailable";
  const isVerified = vendor?.verification_status === "approved";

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
              {vendor ? (
                <Link
                  className="text-base font-extrabold text-gray-950 transition-colors hover:text-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
                  href={`/vendors/${vendor.id}`}
                >
                  {businessName}
                </Link>
              ) : (
                <h3 className="text-base font-extrabold text-gray-950">{businessName}</h3>
              )}
              {isVerified && (
                <span title="Verified equipment vendor">
                  <CheckCircle2 className="size-4 fill-blue-600 text-white" />
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-600">
              {vendor?.rating !== null && vendor?.rating !== undefined ? (
                <>
                  <div className="flex items-center gap-1 font-semibold text-gray-900">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span>{vendor.rating.toFixed(1)}</span>
                  </div>
                  <span>•</span>
                </>
              ) : (
                <span className="text-gray-500">No rating yet</span>
              )}
              <div className="flex items-center gap-1">
                <MapPin className="size-3.5 text-gray-400" />
                <span>{city}</span>
              </div>
            </div>
          </div>
        </div>

        {vendor && (
          <Link
            className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-800 shadow-2xs transition-colors hover:border-gray-300 hover:bg-gray-50"
            href={`/vendors/${vendor.id}`}
          >
            View inventory
          </Link>
        )}
      </div>

      <div className="mt-5 rounded-xl bg-gray-50/80 p-3 text-xs text-gray-700">
        <p className="font-semibold text-gray-900">Rental information</p>
        <p className="mt-1 leading-5 text-gray-600">
          Daily rate and refundable deposit are shown on this listing. Check dates and book from the tool page.
        </p>
      </div>
    </div>
  );
}
