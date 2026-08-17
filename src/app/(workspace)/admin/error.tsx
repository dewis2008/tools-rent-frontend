"use client";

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
    <main className="px-4 py-16 sm:px-6 lg:px-8">
      <section
        aria-live="assertive"
        className="max-w-xl border border-destructive/35 bg-destructive/8 p-5"
        role="alert"
      >
        <p className="eyebrow text-destructive">Operations unavailable</p>
        <h1 className="mt-2 text-2xl font-semibold">We could not load this administration view.</h1>
        <p className="mt-2 text-sm text-muted-foreground">The data service may be temporarily unavailable. No changes were made.</p>
        <Button className="mt-5" onClick={reset} type="button">Try again</Button>
      </section>
    </main>
  );
}
