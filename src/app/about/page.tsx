import { ArrowLeft, ClipboardCheck, PackageSearch, Warehouse } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

const principles = [
  {
    detail: en.about.availabilityDetail,
    icon: PackageSearch,
    title: en.about.availabilityTitle,
  },
  {
    detail: en.about.handoverDetail,
    icon: ClipboardCheck,
    title: en.about.handoverTitle,
  },
  {
    detail: en.about.operationsDetail,
    icon: Warehouse,
    title: en.about.operationsTitle,
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-bone">
      <header className="border-b border-charcoal/25">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Wordmark />
          <Button render={<Link href="/" />} variant="ghost">
            <ArrowLeft data-icon="inline-start" /> {en.common.backHome}
          </Button>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl border-x border-charcoal/25 lg:grid-cols-[1fr_0.82fr]">
        <div className="workshop-grid px-5 py-14 sm:px-10 sm:py-20 lg:px-14 lg:py-28">
          <p className="eyebrow text-forest">{en.about.eyebrow}</p>
          <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[0.95] tracking-[-0.065em] sm:text-7xl">
            {en.about.title}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-muted-foreground">
            {en.about.intro}
          </p>
        </div>

        <div className="relative min-h-96 border-t border-charcoal/25 lg:min-h-0 lg:border-t-0 lg:border-l">
          <Image
            alt={en.home.heroAlt}
            className="object-cover object-[70%_center]"
            fill
            loading="eager"
            sizes="(min-width: 1024px) 45vw, 100vw"
            src="/images/workshop-tools-hero.png"
          />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl border-x border-t border-charcoal/25 md:grid-cols-3">
        {principles.map(({ detail, icon: Icon, title }) => (
          <article
            className="border-b border-charcoal/25 bg-bone-light p-6 md:border-r md:last:border-r-0"
            key={title}
          >
            <Icon className="size-5 text-forest" />
            <h2 className="mt-8 text-lg font-semibold tracking-tight">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {detail}
            </p>
          </article>
        ))}
      </section>
    </main>
  );
}
