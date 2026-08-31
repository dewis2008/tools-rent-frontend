import type { Metadata } from "next";
import Link from "next/link";

import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { CategoryNav } from "@/components/home/category-nav";
import {
  TopVendorsCard,
  TopVendorsList,
} from "@/components/home/top-vendors-widget";
import { PublicHeader } from "@/components/layout/public-header";
import { listPublicVendors } from "@/features/vendors/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description: "Browse the highest-rated verified tool rental vendors on ToolRent.",
  title: "Top Rated Vendors - ToolRent",
};

function pageNumber(value: string | undefined): number {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export default async function VendorsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const page = pageNumber((await searchParams).page);
  let vendors: Awaited<ReturnType<typeof listPublicVendors>>["items"] = [];
  let pagination: Awaited<ReturnType<typeof listPublicVendors>>["pagination"] | null = null;

  try {
    const result = await listPublicVendors({ page, pageSize: 12 });
    vendors = result.items;
    pagination = result.pagination;
  } catch {
    // The page keeps its navigation shell and reports the unavailable state below.
  }

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 antialiased selection:bg-amber-400 selection:text-black">
      <PublicHeader />
      <CategoryNav />
      <main id="main-content">
        <section className="border-b border-gray-200 bg-[#F8F9FA] py-10 sm:py-14">
          <div className="mx-auto max-w-[94rem] px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
              <Link className="transition-colors hover:text-gray-900" href="/">
                Home
              </Link>
              <span>/</span>
              <span className="text-gray-900">Vendors</span>
            </div>
            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-5xl">
              Top rated vendors
            </h1>
            <p className="mt-3 max-w-2xl text-base text-gray-600 sm:text-lg">
              Find verified local vendors with active tools ready to rent.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
          {pagination ? (
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
              {vendors.length > 0 ? (
                <TopVendorsList vendors={vendors} />
              ) : (
                <p className="py-8 text-center text-sm text-gray-500" role="status">
                  No rated vendors yet.
                </p>
              )}
              <CatalogPagination
                createHref={(nextPage) => `/vendors?page=${nextPage}`}
                pagination={pagination}
              />
            </div>
          ) : (
            <TopVendorsCard error vendors={[]} />
          )}
        </section>
      </main>
    </div>
  );
}
