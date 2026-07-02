import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export default function NotFound() {
  return (
    <main className="workshop-grid grid min-h-screen place-items-center bg-bone px-5">
      <section className="w-full max-w-lg border border-charcoal/30 bg-bone-light p-6 sm:p-8">
        <Wordmark />
        <p className="eyebrow mt-14 text-amber-dark">{en.notFound.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.055em]">
          {en.notFound.title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {en.notFound.description}
        </p>
        <Button className="mt-6" render={<Link href="/" />}>
          {en.common.backHome}
        </Button>
      </section>
    </main>
  );
}
