import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Headphones, ShieldCheck, Sparkles } from "lucide-react";

import { CategoryNav } from "@/components/home/category-nav";
import { HelpSection } from "@/components/home/help-section";
import { TrustFeaturesBar } from "@/components/home/trust-features-bar";
import { PublicHeader } from "@/components/layout/public-header";

export const metadata: Metadata = {
  description:
    "Get instant help with ToolRent. Find answers to common questions about rentals, contactless lock codes, damage guarantee, deposit release, and vendor payouts.",
  title: "Help Center & Support - ToolRent",
};

export default function HelpPage() {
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
              <span className="text-gray-900">Help & Support</span>
            </div>

            <div className="mt-6 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF7E8] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
                <Sparkles className="size-3.5 text-[#F3AA18]" />
                <span>Customer Support & Knowledge Base</span>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-5xl">
                How can we help you today?
              </h1>
              <p className="mt-3 text-base text-gray-600 sm:text-lg">
                Find clear answers regarding bookings, contactless lockbox codes, security deposit holds, damage protection guarantees, and vendor payouts.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-700">
                <div className="flex items-center gap-1.5">
                  <Headphones className="size-4 text-[#F3AA18]" />
                  <span>24/7 Live Support Line</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="size-4 text-[#F3AA18]" />
                  <span>$10,000 Damage Protection</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4 text-[#F3AA18]" />
                  <span>Instant Deposit Release</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Help Center Component */}
        <HelpSection isStandalonePage />

        {/* Trust Guarantees Bottom Bar */}
        <TrustFeaturesBar />
      </main>
    </div>
  );
}
