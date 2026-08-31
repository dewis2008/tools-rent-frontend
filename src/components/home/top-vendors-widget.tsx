import Link from "next/link";
import { CheckCircle2, Star } from "lucide-react";

import { listPublicVendors, type PublicVendor } from "@/features/vendors/api";

function getInitials(name: string): string {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return initials || "TR";
}

function VendorRow({ vendor }: { vendor: PublicVendor }) {
  const toolLabel = vendor.active_tools_count === 1 ? "active tool" : "active tools";

  return (
    <Link
      className="group flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      href={`/vendors/${vendor.id}`}
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-900 text-xs font-black text-white shadow-xs">
        {getInitials(vendor.business_name)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1">
          <span className="truncate text-xs font-bold text-gray-900 transition-colors group-hover:text-amber-600">
            {vendor.business_name}
          </span>
          {vendor.verification_status === "approved" && (
            <CheckCircle2
              aria-label="Verified vendor"
              className="size-3.5 shrink-0 fill-blue-600 text-white"
            />
          )}
        </div>
        <div className="flex items-center gap-1 text-[11px] text-gray-500">
          <Star aria-hidden="true" className="size-3 fill-amber-400 text-amber-400" />
          <span>{vendor.rating.toFixed(1)}</span>
          <span aria-hidden="true">•</span>
          <span>
            {vendor.active_tools_count} {toolLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}

export function TopVendorsList({ vendors }: { vendors: PublicVendor[] }) {
  return (
    <div className="space-y-3">
      {vendors.map((vendor) => (
        <VendorRow key={vendor.id} vendor={vendor} />
      ))}
    </div>
  );
}

export function TopVendorsLoading() {
  return (
    <div
      aria-label="Loading top rated vendors"
      className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs"
      role="status"
    >
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <div className="h-4 w-32 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-12 animate-pulse rounded bg-gray-200" />
      </div>
      <div className="mt-2.5 space-y-3">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="flex items-center gap-3" key={index}>
            <div className="size-9 animate-pulse rounded-lg bg-gray-200" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TopVendorsCard({
  error = false,
  vendors,
}: {
  error?: boolean;
  vendors: PublicVendor[];
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <h2 className="text-sm font-bold text-gray-900">Top rated vendors</h2>
        <Link
          className="rounded-sm text-xs font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          href="/vendors"
        >
          View all
        </Link>
      </div>

      <div className="mt-2.5">
        {error ? (
          <p className="py-3 text-xs text-gray-500" role="status">
            Vendors are temporarily unavailable.
          </p>
        ) : vendors.length > 0 ? (
          <TopVendorsList vendors={vendors} />
        ) : (
          <p className="py-3 text-xs text-gray-500" role="status">
            No rated vendors yet.
          </p>
        )}
      </div>
    </div>
  );
}

export async function TopVendorsWidget() {
  let vendors: PublicVendor[] = [];
  let error = false;

  try {
    vendors = (await listPublicVendors({ pageSize: 4 })).items;
  } catch {
    error = true;
  }

  return <TopVendorsCard error={error} vendors={vendors} />;
}
