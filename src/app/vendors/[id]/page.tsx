import type { Metadata } from "next";
import Link from "next/link";

import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { ToolCatalogSection } from "@/components/home/tool-catalog-section";
import type { ToolItem } from "@/components/home/tool-card";
import { CategoryNav } from "@/components/home/category-nav";
import { PublicHeader } from "@/components/layout/public-header";
import { getPublicTools } from "@/features/tools/queries";
import { toolImageUrl } from "@/features/tools/urls";
import { getPublicVendorProfile } from "@/features/vendors/queries";

export const dynamic = "force-dynamic";

function pageNumber(value: string | undefined): number {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const vendor = await getPublicVendorProfile((await params).id);

  return {
    description: `Browse tools available to rent from ${vendor.business_name}.`,
    title: `${vendor.business_name} - ToolRent`,
  };
}

export default async function PublicVendorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const page = pageNumber((await searchParams).page);
  const vendor = await getPublicVendorProfile(id);
  let inventory: Awaited<ReturnType<typeof getPublicTools>> | null = null;
  let inventoryError = false;

  try {
    inventory = await getPublicTools({
      page,
      pageSize: 12,
      vendorId: vendor.id,
    });
  } catch {
    inventoryError = true;
  }

  const tools: ToolItem[] =
    inventory?.items.map((tool) => ({
      id: String(tool.id),
      image: tool.main_image?.id ? toolImageUrl(tool.main_image.id) : undefined,
      pricePerDay: tool.price_per_day,
      rating: vendor.rating ?? undefined,
      title: tool.title,
      vendorId: String(vendor.id),
      vendorName: vendor.business_name,
      vendorVerified: true,
    })) ?? [];

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 antialiased selection:bg-amber-400 selection:text-black">
      <PublicHeader />
      <CategoryNav />
      <main id="main-content">
        <section aria-label="Breadcrumbs" className="border-b border-gray-200 bg-[#F8F9FA] py-3.5">
          <div className="mx-auto flex max-w-[94rem] items-center gap-2 px-4 text-xs text-gray-500 sm:px-6 lg:px-8">
            <Link className="font-semibold transition-colors hover:text-gray-950" href="/">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link className="font-semibold transition-colors hover:text-gray-950" href="/vendors">
              Vendors
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate font-semibold text-gray-950">{vendor.business_name}</span>
          </div>
        </section>

        <section className="mx-auto max-w-[94rem] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs sm:p-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-gray-900 text-lg font-black text-white shadow-xs">
                  {getInitials(vendor.business_name)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
                      {vendor.business_name}
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      Verified vendor
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-600">
                    <span>
                      {vendor.rating !== null && vendor.rating !== undefined
                        ? `${vendor.rating.toFixed(1)} rating`
                        : "No rating yet"}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span>{vendor.active_tools_count} active tools</span>
                  </div>
                </div>
              </div>
              <Link
                className="inline-flex items-center justify-center rounded-lg bg-[#F3AA18] px-4 py-2 text-sm font-bold text-gray-950 transition-colors hover:bg-[#d99000]"
                href="#inventory"
              >
                View tools
              </Link>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <section className="min-w-0" id="inventory">
              <div className="mb-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-amber-700">Vendor inventory</p>
                <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-gray-950">Tools available to rent</h2>
              </div>

              {inventoryError ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                  <h2 className="text-base font-bold text-gray-900">Inventory temporarily unavailable</h2>
                  <p className="mt-2 text-sm text-gray-600" role="status">
                    We couldn&apos;t load this vendor&apos;s tools. Please try again shortly.
                  </p>
                </div>
              ) : inventory ? (
                <>
                  <ToolCatalogSection
                    emptyDescription="This vendor does not have any active tools available to rent right now."
                    emptyTitle="No tools currently available"
                    tools={tools}
                    totalCount={inventory.pagination.total}
                  />
                  <CatalogPagination
                    createHref={(nextPage) => `/vendors/${vendor.id}?page=${nextPage}`}
                    pagination={inventory.pagination}
                  />
                </>
              ) : null}
            </section>

            <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs">
              <h2 className="text-sm font-extrabold text-gray-950">Rental information</h2>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="font-semibold text-gray-900">Daily rate</dt>
                  <dd className="mt-1 text-gray-600">Shown on each tool listing.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-900">Refundable deposit</dt>
                  <dd className="mt-1 text-gray-600">Shown before you reserve a tool.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-900">Availability</dt>
                  <dd className="mt-1 text-gray-600">Check your dates on the tool detail page.</dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>
      </main>
    </div>
  );
}
