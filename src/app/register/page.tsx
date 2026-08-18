import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { RegisterForm } from "@/app/register/register-form";
import { Wordmark } from "@/components/brand/wordmark";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = {
  title: en.common.createAccount,
};

export default function RegisterPage() {
  return (
    <main className="grid min-h-screen bg-[#FDFDFD] text-gray-900 lg:grid-cols-[1.1fr_1.25fr]">
      {/* Left Column: Visual Showcase & Brand Value Propositions */}
      <section className="relative hidden overflow-hidden bg-[#16191E] text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        {/* Background Image with Dark Overlay */}
        <Image
          alt={en.home.heroAlt}
          className="object-cover opacity-35"
          fill
          priority
          sizes="50vw"
          src="/images/hero-tradesperson.jpg"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#16191E] via-[#16191E]/70 to-[#16191E]/50" />

        {/* Top Logo */}
        <div className="relative z-10">
          <Wordmark />
        </div>

        {/* Center Value Props */}
        <div className="relative z-10 my-auto max-w-lg py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold tracking-wider text-amber-400 uppercase backdrop-blur-md">
            <Sparkles className="size-3.5 text-[#F3AA18]" />
            <span>Join ToolRent</span>
          </div>

          <h2 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Get the right tools.
            <span className="mt-1 block text-[#F3AA18]">Start renting today.</span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-gray-300">
            Whether you need high-grade tools for a critical project or want to earn revenue from your equipment fleet, ToolRent gets you started in minutes.
          </p>

          <div className="mt-8 space-y-3.5 border-t border-white/10 pt-6">
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <CheckCircle2 className="size-4 shrink-0 text-[#F3AA18]" />
              <span>Verified local vendors with job-ready equipment</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <ShieldCheck className="size-4 shrink-0 text-[#F3AA18]" />
              <span>$10,000 equipment protection coverage on every rental</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <CheckCircle2 className="size-4 shrink-0 text-[#F3AA18]" />
              <span>Instant booking or list your own inventory seamlessly</span>
            </div>
          </div>
        </div>

        {/* Bottom Social Proof Testimonial Card */}
        <div className="relative z-10 rounded-xl border border-white/15 bg-white/10 p-4.5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative size-10 overflow-hidden rounded-full border border-[#F3AA18]/60 bg-gray-800">
                <Image
                  alt="Marcus Vance"
                  className="object-cover"
                  fill
                  sizes="40px"
                  src="/images/user-alex.jpg"
                />
              </div>
              <div>
                <p className="text-xs font-bold text-white">Marcus Vance</p>
                <p className="text-[11px] text-gray-400">Equipment Fleet Partner · Vilnius</p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star className="size-3.5 fill-amber-400" key={i} />
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-300 italic">
            &ldquo;ToolRent streamlined our entire rental workflow. Managing bookings, security deposits, and customer handoffs has never been this effortless.&rdquo;
          </p>
        </div>
      </section>

      {/* Right Column: Registration Form */}
      <section className="flex flex-col justify-between px-6 py-8 sm:px-12 sm:py-10 lg:px-12 xl:px-16">
        {/* Top Header / Back Navigation */}
        <div className="flex items-center justify-between">
          <Link
            className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-gray-500 uppercase transition-colors hover:text-gray-950"
            href="/"
          >
            <ArrowLeft className="size-4" />
            <span>{en.common.backHome}</span>
          </Link>
          <div className="lg:hidden">
            <Wordmark inverted />
          </div>
        </div>

        {/* Center Registration Box */}
        <div className="mx-auto my-auto w-full max-w-lg py-6 sm:py-8">
          {/* Category Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold tracking-wider text-amber-950 uppercase">
            <span className="size-1.5 rounded-full bg-[#F3AA18]" />
            <span>{en.register.eyebrow}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl">
            {en.register.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            {en.register.formIntro}
          </p>

          {/* Form */}
          <div className="mt-6">
            <RegisterForm />
          </div>

          {/* Sign In Prompt */}
          <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50/70 p-4 text-center text-xs text-gray-600">
            <span>{en.register.signInPrompt}{" "}</span>
            <Link
              className="font-bold text-gray-950 underline underline-offset-4 transition-colors hover:text-[#d99000]"
              href="/login"
            >
              {en.common.signIn}
            </Link>
          </div>

          {/* Security Note */}
          <div className="mt-5 flex items-start justify-center gap-2 text-center text-[11px] leading-relaxed text-gray-500">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
            <span>{en.login.securityNote}</span>
          </div>
        </div>

        {/* Footer info / copyright */}
        <div className="text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ToolRent Inc. All rights reserved.
        </div>
      </section>
    </main>
  );
}
