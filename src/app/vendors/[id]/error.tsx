"use client";

import Link from "next/link";

export default function VendorError({ reset }: { reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FDFDFD] px-4 py-16" id="main-content">
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-md">
        <h1 className="text-2xl font-extrabold tracking-tight text-gray-950">We couldn&apos;t load this vendor</h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">Please try again or return to the vendor list.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button className="rounded-xl bg-[#F3AA18] px-4 py-2 text-sm font-bold text-gray-950 hover:bg-[#d99000]" onClick={reset} type="button">
            Try again
          </button>
          <Link className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50" href="/vendors">
            Browse vendors
          </Link>
        </div>
      </div>
    </main>
  );
}
