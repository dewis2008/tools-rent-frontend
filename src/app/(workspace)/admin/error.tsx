"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
      <section
        aria-live="assertive"
        className="w-full max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs"
        role="alert"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-500/20">
          <AlertCircle className="size-6" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-rose-700">
          Operations Unavailable
        </p>
        <h1 className="mt-2 text-xl font-bold text-gray-950">
          We could not load this administration view.
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          The data service may be temporarily unavailable. No changes were made.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-5 shadow-2xs"
            onClick={reset}
            type="button"
          >
            <RefreshCw className="size-4" /> Try again
          </Button>
        </div>
      </section>
    </main>
  );
}

