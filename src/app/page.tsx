import Link from "next/link";
import { ArrowRight, Layers3, Route, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
  { icon: Route, label: "App Router" },
  { icon: Layers3, label: "TypeScript" },
  { icon: Sparkles, label: "shadcn/ui" },
];

export default function Home() {
  return (
    <main className="relative flex min-h-screen items-center overflow-hidden bg-[#f5f2ea] px-6 py-16 text-stone-950">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(28,25,23,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(28,25,23,0.055)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <section className="relative mx-auto w-full max-w-5xl border-l border-stone-300 pl-6 sm:pl-10">
        <p className="mb-10 font-mono text-xs uppercase tracking-[0.28em] text-stone-500">
          Project foundation / 01
        </p>

        <h1 className="max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
          Ready for the thing you actually want to build.
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-8 text-stone-600">
          A lean Next.js starter with typed routes, Tailwind CSS, and shadcn/ui
          already wired together.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button size="lg" render={<Link href="/about" />}>
            Test the router <ArrowRight data-icon="inline-end" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={
              <a
                href="https://ui.shadcn.com/docs/components"
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            Browse components
          </Button>
        </div>

        <div className="mt-20 grid max-w-2xl gap-px overflow-hidden border border-stone-300 bg-stone-300 sm:grid-cols-3">
          {features.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3 bg-[#f5f2ea] p-4 text-sm font-medium">
              <Icon className="size-4 text-stone-500" />
              {label}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
