import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";

import { CategoryNav } from "@/components/home/category-nav";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { TrustFeaturesBar } from "@/components/home/trust-features-bar";
import { PublicHeader } from "@/components/layout/public-header";

export const metadata: Metadata = {
  description:
    "Learn how renting and listing tools works on ToolRent. Step-by-step guide to finding gear, contactless pickup, deposits, and earning as a vendor.",
  title: "How It Works - ToolRent",
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#FDFDFD] text-gray-900 antialiased selection:bg-amber-400 selection:text-black">
      {/* Dark Main Header */}
      <PublicHeader />

      {/* Categories Subnav */}
      <CategoryNav />

      {/* Main Content */}
      <main id="main-content">
        {/* Dedicated Page Hero Header */}
        <section className="border-b border-gray-200 bg-[#F8F9FA] py-10 sm:py-14">
          <div className="mx-auto max-w-[94rem] px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
              <Link className="transition-colors hover:text-gray-900" href="/">
                Home
              </Link>
              <span>/</span>
              <span className="text-gray-900">How It Works</span>
            </div>

            <div className="mt-6 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF7E8] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
                <Sparkles className="size-3.5 text-[#F3AA18]" />
                <span>The ToolRent Marketplace</span>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-5xl">
                Rent tools locally with total confidence.
              </h1>
              <p className="mt-3 text-base text-gray-600 sm:text-lg">
                Discover how our peer-to-peer and vendor equipment platform connects DIYers and trade professionals with top-tier tools, backed by instant verification, contactless lockbox codes, and $10,000 protection guarantee.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-700">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-[#F3AA18]" />
                  <span>No membership fees</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-[#F3AA18]" />
                  <span>$10,000 equipment coverage</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-[#F3AA18]" />
                  <span>Automated deposit release</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core How It Works Component */}
        <HowItWorksSection isStandalonePage />

        {/* Trust Guarantees Bottom Bar */}
        <TrustFeaturesBar />
      </main>
    </div>
  );
}
