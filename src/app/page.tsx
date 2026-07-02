import Link from "next/link";
import { ArrowRight, Cookie, Server, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

const features = [
  { icon: Server, label: "Server-first reads" },
  { icon: Cookie, label: "HTTP-only session" },
  { icon: ShieldCheck, label: "Private image proxy" },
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
          Rent the right tool. Keep the work moving.
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-8 text-stone-600">
          A secure server-first rental workspace backed by Laravel Sanctum and
          ready for Stripe checkout.
        </p>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button size="lg" render={<Link href="/login" />}>
            Sign in <ArrowRight data-icon="inline-end" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            render={
              <Link href="/tools" />
            }
          >
            View tools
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
