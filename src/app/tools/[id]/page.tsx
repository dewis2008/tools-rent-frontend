import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, MapPin, ShieldCheck, Store } from "lucide-react";
import Link from "next/link";

import { PublicHeader } from "@/components/layout/public-header";
import { ToolImage } from "@/components/tools/tool-image";
import { Button } from "@/components/ui/button";
import {
  checkPublicToolAvailability,
  getPublicTool,
} from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";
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
    description: tool.description ?? undefined,
    title: tool.title,
  };
}

export default async function ToolDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<ToolDetailSearchParams>;
}) {
  const [{ id }, filters] = await Promise.all([params, searchParams]);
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

  const gallery = tool.images.length > 0 ? tool.images : [tool.main_image].filter(Boolean);
  const reservationPath = availability
    ? `/account/bookings/new?${new URLSearchParams({
        end_at: filters.end_at ?? "",
        start_at: filters.start_at ?? "",
        tool_id: tool.id,
      }).toString()}`
    : null;

  return (
    <main className="min-h-screen bg-bone">
      <PublicHeader />

      <div className="mx-auto max-w-[90rem] px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
        <Link
          className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground hover:text-charcoal"
          href="/tools"
        >
          <ArrowLeft className="size-3.5" /> {en.tool.back}
        </Link>

        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(22rem,0.75fr)] xl:gap-10">
          <section aria-label={en.tool.gallery}>
            <ToolImage
              className="aspect-[16/10] w-full"
              imageId={tool.main_image?.id ?? gallery[0]?.id}
              name={tool.title}
            />
            {gallery.length > 1 ? (
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-5">
                {gallery.slice(0, 5).map((image) => (
                  <ToolImage
                    className="aspect-[4/3]"
                    imageId={image?.id}
                    key={image?.id}
                    name={tool.title}
                  />
                ))}
              </div>
            ) : null}
          </section>

          <section>
            <p className="eyebrow text-forest">
              {tool.category?.name ?? en.tool.category}
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-5xl">
              {tool.title}
            </h1>
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              {tool.description}
            </p>

            <dl className="mt-7 grid grid-cols-2 border-t border-l border-charcoal/25 bg-bone-light">
              <div className="border-r border-b border-charcoal/25 p-4">
                <dt className="eyebrow text-muted-foreground">{en.tool.dayRate}</dt>
                <dd className="mt-2 text-xl font-semibold">
                  {formatCurrency(tool.price_per_day)}
                  <span className="ml-1 text-xs font-normal text-muted-foreground">
                    {en.common.day}
                  </span>
                </dd>
              </div>
              <div className="border-r border-b border-charcoal/25 p-4">
                <dt className="eyebrow text-muted-foreground">{en.tool.deposit}</dt>
                <dd className="mt-2 text-xl font-semibold">
                  {formatCurrency(tool.deposit_amount)}
                </dd>
              </div>
              <div className="border-r border-b border-charcoal/25 p-4">
                <dt className="eyebrow text-muted-foreground">{en.tool.city}</dt>
                <dd className="mt-2 flex items-center gap-2 text-sm font-semibold">
                  <MapPin className="size-4 text-forest" /> {tool.city}
                </dd>
              </div>
              <div className="border-r border-b border-charcoal/25 p-4">
                <dt className="eyebrow text-muted-foreground">{en.tool.vendor}</dt>
                <dd className="mt-2 flex items-center gap-2 text-sm font-semibold">
                  <Store className="size-4 text-forest" />
                  {tool.vendor?.business_name ?? "Verified vendor"}
                </dd>
              </div>
            </dl>

            <form className="mt-6 border border-charcoal/25 bg-bone-light p-4" method="get">
              <div className="flex items-center gap-2 border-b border-charcoal/15 pb-3">
                <CalendarDays className="size-4 text-forest" />
                <h2 className="text-sm font-semibold">{en.tool.availability}</h2>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold">
                  {en.tool.start}
                  <input
                    className="mt-1.5 h-10 w-full border border-charcoal/25 bg-bone px-3 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35"
                    defaultValue={filters.start_at}
                    name="start_at"
                    required
                    type="datetime-local"
                  />
                </label>
                <label className="text-xs font-semibold">
                  {en.tool.end}
                  <input
                    className="mt-1.5 h-10 w-full border border-charcoal/25 bg-bone px-3 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35"
                    defaultValue={filters.end_at}
                    name="end_at"
                    required
                    type="datetime-local"
                  />
                </label>
              </div>
              <Button className="mt-3 w-full" type="submit">
                {en.tool.availability}
              </Button>

              {availability !== null ? (
                <div
                  className={`mt-3 border p-3 text-sm font-semibold ${
                    availability
                      ? "border-forest/35 bg-forest/10 text-forest"
                      : "border-amber/50 bg-amber/12 text-charcoal"
                  }`}
                  role="status"
                >
                  {availability ? en.tool.available : en.tool.notAvailable}
                </div>
              ) : null}
              {availabilityError ? (
                <p className="mt-3 border border-destructive/35 bg-destructive/8 p-3 text-sm text-destructive" role="alert">
                  {availabilityError}
                </p>
              ) : null}
            </form>

            {reservationPath ? (
              <Button className="mt-3 w-full" render={<Link href={reservationPath} />} size="lg">
                {en.tool.reserveAvailable}
              </Button>
            ) : (
              <Button className="mt-3 w-full" disabled size="lg">
                {en.tool.reserveUnavailable}
              </Button>
            )}
            <div className="mt-4 flex gap-2 text-xs leading-5 text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest" />
              <p>{en.tool.addressProtected} {en.tool.rateNote}</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
