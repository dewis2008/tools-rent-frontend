import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <main className="flex min-h-screen items-center bg-stone-950 px-6 py-16 text-stone-50">
      <section className="mx-auto w-full max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-amber-300">
          /about
        </p>
        <h1 className="mt-6 text-5xl font-semibold tracking-[-0.05em] sm:text-7xl">
          Routing works.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-stone-400">
          This page lives at src/app/about/page.tsx. Add another folder inside
          src/app to create your next route.
        </p>
        <Button
          className="mt-10"
          variant="secondary"
          render={<Link href="/" />}
        >
          <ArrowLeft data-icon="inline-start" /> Back home
        </Button>
      </section>
    </main>
  );
}
