import type { Metadata } from "next";
import { ArrowRight, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { PublicHeader } from "@/components/layout/public-header";
import { ToolImage } from "@/components/tools/tool-image";
import { Button } from "@/components/ui/button";
import { listCategories } from "@/features/categories/api";
import { getPublicTools } from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";
import { formatCurrency, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description: en.catalog.intro,
  title: en.common.browseTools,
};

type CatalogSearchParams = {
  category?: string;
  city?: string;
  max_price?: string;
  min_price?: string;
  page?: string;
  query?: string;
  sort?: string;
};

function positiveNumber(value: string | undefined): number | undefined {
  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function selectedSort(value: string | undefined) {
  return ["newest", "price-asc", "price-desc"].includes(value ?? "")
    ? value
    : "newest";
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const filters = await searchParams;
  const sort = selectedSort(filters.sort);
  const page = Math.max(1, Math.floor(positiveNumber(filters.page) ?? 1));
  const [categories, result] = await Promise.all([
    listCategories(),
    getPublicTools({
      category: filters.category,
      city: filters.city,
      direction: sort === "price-asc" ? "asc" : "desc",
      maxPrice: positiveNumber(filters.max_price),
      minPrice: positiveNumber(filters.min_price),
      page,
      pageSize: 12,
      query: filters.query,
      sort: sort === "newest" ? "created_at" : "price",
    }),
  ]);
  const hasFilters = Object.entries(filters).some(
    ([key, value]) => key !== "page" && Boolean(value),
  );
  const createPageHref = (nextPage: number) => {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
      if (value && key !== "page") {
        query.set(key, value);
      }
    }

    query.set("page", String(nextPage));

    return `/tools?${query.toString()}`;
  };

  return (
    <main className="min-h-screen bg-bone">
      <PublicHeader />

      <section className="workshop-grid border-b border-charcoal/25">
        <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
          <p className="eyebrow text-forest">{en.catalog.eyebrow}</p>
          <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_32rem] lg:items-end">
            <h1 className="max-w-4xl text-5xl font-semibold leading-[0.94] tracking-[-0.065em] sm:text-7xl">
              {en.catalog.title}
            </h1>
            <p className="max-w-xl text-base leading-7 text-muted-foreground lg:justify-self-end">
              {en.catalog.intro}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <form
          className="grid gap-2 border border-charcoal/25 bg-bone-light p-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          method="get"
        >
          <label className="relative md:col-span-2 lg:col-span-1 xl:col-span-2">
            <span className="sr-only">{en.catalog.query}</span>
            <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <input
              className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35"
              defaultValue={filters.query}
              name="query"
              placeholder={en.catalog.queryPlaceholder}
              type="search"
            />
          </label>
          <label>
            <span className="sr-only">{en.catalog.category}</span>
            <select
              className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35"
              defaultValue={filters.category ?? ""}
              name="category"
            >
              <option value="">{en.catalog.allCategories}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">{en.catalog.city}</span>
            <input
              className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35"
              defaultValue={filters.city}
              name="city"
              placeholder={en.catalog.allCities}
            />
          </label>
          <label>
            <span className="sr-only">{en.catalog.minPrice}</span>
            <input
              className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35"
              defaultValue={filters.min_price}
              min="0"
              name="min_price"
              placeholder="Min €"
              step="1"
              type="number"
            />
          </label>
          <label>
            <span className="sr-only">{en.catalog.maxPrice}</span>
            <input
              className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35"
              defaultValue={filters.max_price}
              min="0"
              name="max_price"
              placeholder="Max €"
              step="1"
              type="number"
            />
          </label>
          <label className="relative">
            <span className="sr-only">{en.catalog.sort}</span>
            <SlidersHorizontal className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <select
              className="h-9 w-full border border-charcoal/25 bg-bone pr-2 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35"
              defaultValue={sort}
              name="sort"
            >
              <option value="newest">{en.catalog.sortNewest}</option>
              <option value="price-asc">{en.catalog.sortPriceAsc}</option>
              <option value="price-desc">{en.catalog.sortPriceDesc}</option>
            </select>
          </label>
          <Button className="h-9" type="submit">
            {en.catalog.filter}
          </Button>
        </form>

        <div className="mt-5 flex items-center justify-between gap-4 border-b border-charcoal/20 pb-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {en.catalog.count(formatNumber(result.pagination.total))}
          </p>
          {hasFilters ? (
            <Button render={<Link href="/tools" />} variant="ghost">
              <X /> {en.catalog.clearFilters}
            </Button>
          ) : null}
        </div>

        {result.items.length > 0 ? (
          <section
            aria-label="Rental tools"
            className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
          >
            {result.items.map((tool) => (
              <article
                className="group/tool grid border border-charcoal/25 bg-bone-light sm:grid-rows-[auto_1fr]"
                key={tool.id}
              >
                <Link href={`/tools/${tool.id}`}>
                  <ToolImage
                    className="aspect-[16/10] border-x-0 border-t-0"
                    imageId={tool.main_image?.id}
                    name={tool.title}
                  />
                </Link>
                <div className="flex flex-col p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="eyebrow text-forest">
                        {tool.category?.name ?? en.catalog.category}
                      </p>
                      <h2 className="mt-1 truncate text-lg font-semibold tracking-[-0.025em]">
                        <Link className="hover:underline" href={`/tools/${tool.id}`}>
                          {tool.title}
                        </Link>
                      </h2>
                    </div>
                    <p className="shrink-0 font-mono text-base font-semibold">
                      {formatCurrency(tool.price_per_day)}
                      <span className="block text-right text-[9px] font-normal text-muted-foreground">
                        {en.common.day}
                      </span>
                    </p>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {tool.description}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-charcoal/15 pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5 text-forest" /> {tool.city}
                    </span>
                    <Link
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                      href={`/tools/${tool.id}`}
                    >
                      {en.catalog.viewTool} <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="mt-4 border border-dashed border-charcoal/30 bg-bone-light px-5 py-20 text-center">
            <p className="text-sm text-muted-foreground">{en.catalog.empty}</p>
            <Button className="mt-4" render={<Link href="/tools" />} variant="outline">
              {en.catalog.clearFilters}
            </Button>
          </div>
        )}

        <CatalogPagination
          createHref={createPageHref}
          pagination={result.pagination}
        />
      </div>
    </main>
  );
}
