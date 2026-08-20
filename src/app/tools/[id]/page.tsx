import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Clock,
  KeyRound,
  MapPin,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";

import { CategoryNav } from "@/components/home/category-nav";
import { TrustFeaturesBar } from "@/components/home/trust-features-bar";
import { PublicHeader } from "@/components/layout/public-header";
import { ToolBookingCard } from "@/components/tools/tool-booking-card";
import { ToolDetailGallery } from "@/components/tools/tool-detail-gallery";
import { ToolVendorCard } from "@/components/tools/tool-vendor-card";
import {
  checkPublicToolAvailability,
  getPublicTool,
} from "@/features/tools/queries";
import { formatCurrency } from "@/lib/format";
import { LaravelApiError } from "@/lib/server/laravel";

export const dynamic = "force-dynamic";

type ToolDetailSearchParams = {
  end_at?: string;
  start_at?: string;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const tool = await getPublicTool(id);

  return {
    description: tool.description ?? `Rent ${tool.title} from verified local vendors on ToolRent.`,
    title: `${tool.title} - Rent on ToolRent`,
  };
}

export default async function ToolDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<ToolDetailSearchParams>;
}) {
  const { id } = await params;
  const filters = await searchParams;
  const tool = await getPublicTool(id);
  let availability: boolean | null = null;
  let availabilityError: string | null = null;

  if (filters.start_at && filters.end_at) {
    try {
      const result = await checkPublicToolAvailability(
        id,
        filters.start_at,
        filters.end_at,
      );
      availability = result.available;
    } catch (error) {
      if (error instanceof LaravelApiError && error.status === 422) {
        availabilityError = error.message;
      } else {
        throw error;
      }
    }
  }

  const gallery = tool.images && tool.images.length > 0
    ? tool.images
    : tool.main_image
      ? [tool.main_image]
      : [];

  const reservationPath = availability
    ? `/account/bookings/new?${new URLSearchParams({
        end_at: filters.end_at ?? "",
        start_at: filters.start_at ?? "",
        tool_id: String(tool.id),
      }).toString()}`
    : null;

  const vendorName = tool.vendor?.business_name ?? "Verified Vendor";
  const vendorVerified = tool.vendor?.verification_status === "approved" || !tool.vendor;
  const rating = tool.vendor?.rating ?? 4.9;

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 antialiased selection:bg-amber-400 selection:text-black">
      {/* Dark Main Header */}
      <PublicHeader />

      {/* Categories Subnav */}
      <CategoryNav />

      {/* Main Content Area */}
      <main id="main-content">
        {/* Breadcrumb Navigation Bar */}
        <section aria-label="Breadcrumbs" className="border-b border-gray-200 bg-[#F8F9FA] py-3.5">
          <div className="mx-auto flex max-w-[94rem] items-center gap-2 px-4 text-xs text-gray-500 sm:px-6 lg:px-8">
            <Link
              className="inline-flex items-center gap-1 font-semibold text-gray-600 transition-colors hover:text-gray-950"
              href="/"
            >
              <ArrowLeft className="size-3.5" />
              <span>Catalog</span>
            </Link>
            <ChevronRight className="size-3.5 text-gray-400" />
            {tool.category?.name && (
              <>
                <Link
                  className="font-medium text-gray-600 transition-colors hover:text-gray-950"
                  href={`/?category=${encodeURIComponent(tool.category.name.toLowerCase().replace(/\s+/g, "-"))}`}
                >
                  {tool.category.name}
                </Link>
                <ChevronRight className="size-3.5 text-gray-400" />
              </>
            )}
            <span className="truncate font-semibold text-gray-950">
              {tool.title}
            </span>
          </div>
        </section>

        {/* Product Details & Booking Grid */}
        <div className="mx-auto max-w-[94rem] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Visual Gallery, Specifications, Overview & Guides */}
            <div className="space-y-8 lg:col-span-7 xl:col-span-8">
              {/* Product Header */}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 border border-amber-200/60">
                    <Sparkles className="size-3 text-[#F3AA18]" />
                    {tool.category?.name ?? "Equipment"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="size-3 text-emerald-600" />
                    Available for rent
                  </span>
                </div>

                <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl lg:text-4xl">
                  {tool.title}
                </h1>

                {/* Subtitle / Rating & Vendor Row */}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600">
                  <div className="flex items-center gap-1 font-bold text-gray-900">
                    <Star className="size-3.5 fill-amber-400 text-amber-400" />
                    <span>{rating}</span>
                    <span className="font-normal text-gray-500">(18 reviews)</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <MapPin className="size-3.5 text-gray-400" />
                    <span className="font-medium text-gray-900">{tool.city}</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <span>Listed by <strong className="font-semibold text-gray-900">{vendorName}</strong></span>
                    {vendorVerified && (
                      <CheckCircle2 className="size-3.5 fill-blue-600 text-white" />
                    )}
                  </div>
                </div>
              </div>

              {/* Photo Gallery */}
              <ToolDetailGallery
                categoryName={tool.category?.name ?? undefined}
                images={gallery}
                mainImage={tool.main_image}
                title={tool.title}
                vendorVerified={vendorVerified}
              />

              {/* Key Specs & Highlights Grid */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-amber-50 text-[#F3AA18]">
                    <Banknote className="size-4" />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Day rate
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-gray-950">
                    {formatCurrency(tool.price_per_day)}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="size-4" />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Deposit
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-gray-950">
                    {formatCurrency(tool.deposit_amount)}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <MapPin className="size-4" />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Location
                  </p>
                  <p className="mt-0.5 truncate text-base font-extrabold text-gray-950">
                    {tool.city}
                  </p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-2xs">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                    <KeyRound className="size-4" />
                  </div>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Access
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-gray-950">
                    Smart Lockbox
                  </p>
                </div>
              </div>

              {/* Tool Description Section */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3.5">
                  <Wrench className="size-4 text-[#F3AA18]" />
                  <h2 className="text-sm font-bold text-gray-900">Equipment overview &amp; condition</h2>
                </div>
                <div className="mt-4 prose prose-sm max-w-none text-gray-600 leading-relaxed">
                  <p className="whitespace-pre-line text-sm">
                    {tool.description ||
                      "Professional-grade equipment thoroughly inspected and tested before handover. Maintained in optimal working condition for commercial and residential DIY projects."}
                  </p>
                </div>

                {/* What's Included */}
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-900">
                    What&apos;s included with this rental
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Protective transport case / crate</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Standard bits &amp; basic accessories</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>Safety guide &amp; quick operation manual</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-700">
                      <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                      <span>24/7 Breakdown dispatch guarantee</span>
                    </div>
                  </div>
                </div>
              </section>

              {/* How Renting Works Step-by-Step */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
                <div className="flex items-center gap-2 border-b border-gray-100 pb-3.5">
                  <Clock className="size-4 text-[#F3AA18]" />
                  <h2 className="text-sm font-bold text-gray-900">How pickup &amp; return works</h2>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex flex-col items-start rounded-xl bg-gray-50/70 p-3.5">
                    <div className="flex size-7 items-center justify-center rounded-full bg-[#16191E] text-xs font-bold text-[#F3AA18]">
                      1
                    </div>
                    <h3 className="mt-2.5 text-xs font-bold text-gray-950">
                      Reserve online
                    </h3>
                    <p className="mt-1 text-[11px] leading-4 text-gray-500">
                      Select your dates, check live availability, and complete secure Stripe payment.
                    </p>
                  </div>

                  <div className="flex flex-col items-start rounded-xl bg-gray-50/70 p-3.5">
                    <div className="flex size-7 items-center justify-center rounded-full bg-[#16191E] text-xs font-bold text-[#F3AA18]">
                      2
                    </div>
                    <h3 className="mt-2.5 text-xs font-bold text-gray-950">
                      Contactless lockbox
                    </h3>
                    <p className="mt-1 text-[11px] leading-4 text-gray-500">
                      Unlock the exact pickup address and your 6-digit secure lock code from your account dashboard.
                    </p>
                  </div>

                  <div className="flex flex-col items-start rounded-xl bg-gray-50/70 p-3.5">
                    <div className="flex size-7 items-center justify-center rounded-full bg-[#16191E] text-xs font-bold text-[#F3AA18]">
                      3
                    </div>
                    <h3 className="mt-2.5 text-xs font-bold text-gray-950">
                      Use &amp; auto deposit return
                    </h3>
                    <p className="mt-1 text-[11px] leading-4 text-gray-500">
                      Return the tool to the vendor by the scheduled time. Your deposit is released automatically.
                    </p>
                  </div>
                </div>
              </section>

              {/* Vendor Information Card */}
              <ToolVendorCard city={tool.city} vendor={tool.vendor} />

              {/* Rental Rules & Peace of Mind */}
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs sm:p-6">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-900">
                  Rental terms &amp; guarantees
                </h2>
                <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs text-gray-600">
                  <div className="flex items-start gap-2.5">
                    <RotateCcw className="size-4 shrink-0 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-bold text-gray-900">Flexible Cancellation</p>
                      <p className="text-[11px] text-gray-500">
                        Full refund when cancelled at least 24 hours prior to scheduled start time.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert className="size-4 shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <p className="font-bold text-gray-900">Damage Protection</p>
                      <p className="text-[11px] text-gray-500">
                        All rentals include standard wear &amp; tear coverage up to $10,000.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Sticky Booking & Availability Card */}
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="sticky top-24">
                <ToolBookingCard
                  availability={availability}
                  availabilityError={availabilityError}
                  city={tool.city}
                  depositAmount={tool.deposit_amount}
                  initialEndAt={filters.end_at}
                  initialStartAt={filters.start_at}
                  pricePerDay={tool.price_per_day}
                  reservationPath={reservationPath}
                  toolId={tool.id}
                  toolTitle={tool.title}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Trust Guarantees Bottom Bar */}
        <TrustFeaturesBar />
      </main>
    </div>
  );
}
