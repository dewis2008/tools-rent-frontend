import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export default function ToolNotFound() {
  return (
    <main className="workshop-grid grid min-h-screen place-items-center bg-bone px-5">
      <section className="w-full max-w-lg border border-charcoal/30 bg-bone-light p-6 sm:p-8">
        <Wordmark />
        <p className="eyebrow mt-14 text-amber-dark">Tool unavailable</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em]">
          This tool is no longer available.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The listing may have been removed or is not visible in the public catalog.
        </p>
        <Button className="mt-6" render={<Link href="/tools" />}>
          {en.tool.back}
        </Button>
      </section>
    </main>
  );
}
