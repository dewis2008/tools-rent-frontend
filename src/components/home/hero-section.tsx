"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, Search, ShieldCheck, Star } from "lucide-react";
import { useState } from "react";

const POPULAR_TAGS = [
  "Drill",
  "Pressure Washer",
  "Ladder",
  "Concrete Mixer",
  "Saw",
  "Sander",
];

export function HeroSection({
  initialQuery = "",
}: {
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  return (
    <section className="relative overflow-hidden bg-[#F8F9FA] border-b border-gray-200">
      <div className="mx-auto max-w-[94rem] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Copy & Search Widget */}
          <div className="lg:col-span-7">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-950 sm:text-5xl lg:text-6xl">
              Get the right tools.
              <span className="mt-1 block text-[#F3AA18]">Rent it. Do it.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base text-gray-600 sm:text-lg">
              Rent top-quality tools from trusted local vendors. Save money. Get
              the job done.
            </p>

            {/* Quick Search Widget Bar */}
            <form
              action="/"
              className="mt-8 flex flex-col gap-2 rounded-xl bg-white p-2 shadow-md sm:flex-row sm:items-center sm:gap-0 sm:divide-x sm:divide-gray-200"
              method="get"
            >
              {/* Working on input */}
              <div className="relative flex flex-1 items-center px-3 py-2">
                <Search className="pointer-events-none absolute left-3 size-4 text-gray-400" />
                <input
                  className="w-full bg-transparent pl-7 pr-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none"
                  defaultValue={query}
                  name="query"
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="What are you working on?"
                  type="text"
                />
              </div>

              {/* Date Range Selector */}
              <div className="flex items-center gap-1.5 px-3 py-2 sm:w-64">
                <Calendar className="size-4 shrink-0 text-gray-400" />
                <div className="flex items-center gap-1 text-xs text-gray-600 sm:text-sm">
                  <input
                    aria-label="Start date"
                    className="w-20 bg-transparent text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none sm:w-24 sm:text-sm"
                    name="start_date"
                    onChange={(e) => setStartDate(e.target.value)}
                    placeholder="Start date"
                    type="text"
                    value={startDate}
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                  />
                  <ArrowRight className="size-3 text-gray-400" />
                  <input
                    aria-label="End date"
                    className="w-20 bg-transparent text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none sm:w-24 sm:text-sm"
                    name="end_date"
                    onChange={(e) => setEndDate(e.target.value)}
                    placeholder="End date"
                    type="text"
                    value={endDate}
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                  />
                </div>
              </div>

              {/* Search Submit Button */}
              <div className="p-1 sm:pl-2">
                <button
                  className="w-full rounded-lg bg-[#F3AA18] px-6 py-2.5 text-sm font-bold text-gray-950 transition-all hover:bg-[#d99000] active:scale-[0.98] sm:w-auto"
                  type="submit"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Popular Tags */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-gray-500">Popular:</span>
              {POPULAR_TAGS.map((tag) => (
                <Link
                  className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-2xs transition-colors hover:border-gray-400 hover:bg-gray-50"
                  href={`/?query=${encodeURIComponent(tag)}`}
                  key={tag}
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: Hero Visual & Trust Badge */}
          <div className="relative hidden lg:col-span-5 lg:block">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-xl">
              <Image
                alt="Professional tradesperson with power drill and tool belt"
                className="object-cover object-center"
                fill
                priority
                sizes="(min-width: 1024px) 500px, 100vw"
                src="/images/hero-tradesperson.jpg"
              />

              {/* Floating Trust Badge */}
              <div className="absolute right-4 bottom-4 flex items-center gap-3 rounded-xl border border-white/80 bg-white/95 px-4 py-2.5 shadow-lg backdrop-blur-xs">
                <div className="flex size-9 items-center justify-center rounded-lg bg-[#16191E] text-[#F3AA18]">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-950">
                    Trusted by thousands
                  </p>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-medium text-gray-600">
                      4.8/5 average rating
                    </span>
                    <div className="flex text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          className="size-3 fill-amber-400 text-amber-400"
                          key={i}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
