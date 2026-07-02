import { ArrowRight, Clock3, MapPin, PackageCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

const promises = [
  {
    detail: en.home.inventoryDetail,
    icon: PackageCheck,
    title: en.home.inventory,
  },
  {
    detail: en.home.availabilityDetail,
    icon: Clock3,
    title: en.home.availability,
  },
  {
    detail: en.home.locationDetail,
    icon: MapPin,
    title: en.home.location,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-bone">
      <header className="relative z-20 border-b border-charcoal/25 bg-bone">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Wordmark />
          <div className="flex items-center gap-2">
            <Button render={<Link href="/about" />} variant="ghost">
              {en.common.about}
            </Button>
            <Button render={<Link href="/login" />}>
              {en.common.signIn}
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-3.5rem)] max-w-[90rem] lg:grid-cols-[minmax(25rem,0.8fr)_minmax(0,1.2fr)]">
        <div className="workshop-grid relative z-10 flex flex-col justify-between border-charcoal/25 px-5 py-10 sm:px-8 sm:py-14 lg:border-r lg:px-10 lg:py-16">
          <div>
            <p className="eyebrow flex items-center gap-2 text-forest">
              <span className="size-2 bg-amber" />
              {en.home.eyebrow}
            </p>
            <h1 className="mt-7 max-w-3xl text-[clamp(3.25rem,6vw,6.9rem)] font-semibold leading-[0.88] tracking-[-0.07em] text-charcoal">
              {en.home.title}
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {en.home.intro}
            </p>
            <div className="mt-8 flex flex-wrap gap-2">
              <Button render={<Link href="/login" />} size="lg">
                {en.home.primaryAction}
                <ArrowRight data-icon="inline-end" />
              </Button>
              <Button
                render={<Link href="/about" />}
                size="lg"
                variant="outline"
              >
                {en.common.howItWorks}
              </Button>
            </div>
          </div>

          <p className="mt-14 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            EUR pricing&nbsp;&nbsp;·&nbsp;&nbsp;lt-LT formats&nbsp;&nbsp;·&nbsp;&nbsp;Europe/Vilnius
          </p>
        </div>

        <div className="relative min-h-[32rem] overflow-hidden border-t border-charcoal/25 lg:min-h-0 lg:border-t-0">
          <Image
            alt={en.home.heroAlt}
            className="object-cover object-[66%_center]"
            fill
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            src="/images/workshop-tools-hero.png"
          />
          <div className="absolute inset-0 bg-linear-to-t from-charcoal/75 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 grid border-t border-bone/25 bg-charcoal/75 text-bone backdrop-blur-sm sm:grid-cols-3">
            {promises.map(({ detail, icon: Icon, title }) => (
              <article
                className="flex gap-3 border-b border-bone/20 p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0 lg:p-5"
                key={title}
              >
                <Icon className="mt-0.5 size-4 shrink-0 text-amber" />
                <div>
                  <h2 className="text-sm font-semibold">{title}</h2>
                  <p className="mt-1 text-xs leading-5 text-bone/62">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
