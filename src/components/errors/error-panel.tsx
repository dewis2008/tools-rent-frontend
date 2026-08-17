"use client";

import { RotateCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export function ErrorPanel({ reset }: { reset: () => void }) {
  return (
    <div className="grid min-h-[70vh] place-items-center px-5 py-16">
      <section
        aria-live="assertive"
        className="w-full max-w-xl border border-charcoal/30 bg-bone-light"
        role="alert"
      >
        <div className="flex items-center gap-2 border-b border-charcoal/25 bg-charcoal px-4 py-2 text-bone">
          <TriangleAlert className="size-4 text-amber" />
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]">
            {en.errors.requestInterrupted}
          </p>
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-semibold tracking-[-0.045em]">
            {en.errors.title}
          </h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            {en.errors.description}
          </p>
          <Button className="mt-6" onClick={reset}>
            <RotateCcw data-icon="inline-start" /> {en.common.retry}
          </Button>
        </div>
      </section>
    </div>
  );
}
