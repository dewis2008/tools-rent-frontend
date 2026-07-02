"use client";

import { useEffect } from "react";

import { ErrorPanel } from "@/components/errors/error-panel";

export default function ErrorBoundary({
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
    <main className="min-h-screen bg-bone text-charcoal">
      <ErrorPanel reset={reset} />
    </main>
  );
}
