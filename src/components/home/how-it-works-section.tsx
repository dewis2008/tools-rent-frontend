"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  PlusCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { useState } from "react";

type RoleMode = "renter" | "vendor";

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: typeof Search;
  highlights: string[];
}

const RENTER_STEPS: StepItem[] = [
  {
    number: "01",
    title: "Search & Compare",
    description:
      "Find commercial-grade power tools, heavy equipment, and DIY gear from verified local vendors in your area.",
    icon: Search,
    highlights: ["200+ tool categories", "Filter by distance & price", "Real-time availability"],
  },
  {
    number: "02",
    title: "Reserve & Protect",
    description:
      "Select your project dates, choose pickup or job-site delivery, and check out with built-in deposit protection.",
    icon: CalendarCheck,
    highlights: ["Flexible daily/weekly rates", "Damage protection included", "Transparent pricing"],
  },
  {
    number: "03",
    title: "Quick Handover / Lock Code",
    description:
      "Meet your local vendor or use our secure contactless smart lockbox codes to grab your gear on your schedule.",
    icon: KeyRound,
    highlights: ["Contactless lock codes", "Verified condition photos", "Instant booking confirmation"],
  },
  {
    number: "04",
    title: "Do the Job & Return",
    description:
      "Power through your work with top-tier equipment. Return the gear, and your deposit refund starts automatically after the vendor confirms the return.",
    icon: RotateCcw,
    highlights: ["Automatic deposit refund", "Zero hidden penalty fees", "Simple 1-click extensions"],
  },
];

const VENDOR_STEPS: StepItem[] = [
  {
    number: "01",
    title: "List Your Equipment",
    description:
      "Turn idle tools and machinery into recurring income. Set your daily rates, deposit amount, and pickup availability.",
    icon: PlusCircle,
    highlights: ["Fast 3-minute setup", "Set your own pricing", "Custom availability schedule"],
  },
  {
    number: "02",
    title: "Accept Verified Bookings",
    description:
      "Review incoming rental requests from identity-verified contractors, DIYers, and local businesses.",
    icon: CalendarClock,
    highlights: ["100% ID-verified renters", "Automated booking calendar", "Direct customer messaging"],
  },
  {
    number: "03",
    title: "Secure Handover & Lockbox",
    description:
      "Conduct smooth handovers in person or set automated lockbox codes with time-stamped handover checklists.",
    icon: Truck,
    highlights: ["Digital handover checklists", "Smart lockbox code sharing", "Condition photo tracking"],
  },
  {
    number: "04",
    title: "Direct Payouts & Protection",
    description:
      "Complete Stripe Connect onboarding, then receive eligible rental earnings automatically after each completed rental, backed by ToolRent's comprehensive damage guarantee.",
    icon: Wallet,
    highlights: ["Up to $10,000 coverage", "Fast direct bank payouts", "Dedicated dispute support"],
  },
];

const FAQS = [
  {
    question: "How does the security deposit work?",
    answer:
      "The refundable deposit is collected with the rental payment. Once the tool is returned in good working condition, a deposit refund starts automatically with no deduction.",
  },
  {
    question: "What happens if a tool breaks or malfunctions during use?",
    answer:
      "All rentals include ToolRent Protection. If equipment experiences normal mechanical failure, you are not liable. Simply contact the vendor and our 24/7 support team to arrange a quick replacement or refund.",
  },
  {
    question: "How does contactless pickup with smart lock codes work?",
    answer:
      "Many vendors provide secure lockboxes or pickup lockers. Once your reservation is confirmed and active, you'll receive a secure one-time access code directly in your ToolRent account dashboard.",
  },
  {
    question: "Can I choose job-site delivery instead of picking up?",
    answer:
      "Yes! Vendors offering delivery display a 'Delivery available' badge. You can select delivery at checkout and have the equipment delivered straight to your home or job site at a scheduled time.",
  },
  {
    question: "How quickly do tool owners (vendors) get paid?",
    answer:
      "Rental earnings are transferred directly to your connected bank account automatically upon completion of the rental handover, usually processing within 24 to 48 hours.",
  },
];

export function HowItWorksSection({
  isStandalonePage = false,
}: {
  isStandalonePage?: boolean;
}) {
  const [role, setRole] = useState<RoleMode>("renter");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const steps = role === "renter" ? RENTER_STEPS : VENDOR_STEPS;

  return (
    <section
      aria-label="How ToolRent works"
      className={`relative overflow-hidden bg-[#F8F9FA] text-gray-900 ${
        isStandalonePage ? "py-12 sm:py-16" : "border-t border-gray-200 py-16 sm:py-20"
      }`}
      id="how-it-works"
    >
      <div className="mx-auto max-w-[94rem] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF7E8] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
            <ShieldCheck className="size-3.5 text-[#F3AA18]" />
            <span>Simple, Fast & Protected</span>
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
            How ToolRent works
          </h2>
          <p className="mt-3 text-base text-gray-600 sm:text-lg">
            Whether you need professional equipment for a weekend project or want to earn money from your idle tools, we make the process effortless.
          </p>

          {/* Role Toggle Switch */}
          <div className="mt-8 inline-flex items-center rounded-xl bg-gray-200/80 p-1.5 shadow-inner">
            <button
              aria-pressed={role === "renter"}
              className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                role === "renter"
                  ? "bg-[#16191E] text-white shadow-sm"
                  : "text-gray-700 hover:text-gray-950"
              }`}
              onClick={() => setRole("renter")}
              type="button"
            >
              <Search className="size-4 text-[#F3AA18]" />
              <span>For Renters (Borrow Tools)</span>
            </button>
            <button
              aria-pressed={role === "vendor"}
              className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs sm:text-sm font-bold transition-all ${
                role === "vendor"
                  ? "bg-[#16191E] text-white shadow-sm"
                  : "text-gray-700 hover:text-gray-950"
              }`}
              onClick={() => setRole("vendor")}
              type="button"
            >
              <PlusCircle className="size-4 text-[#F3AA18]" />
              <span>For Tool Owners (List & Earn)</span>
            </button>
          </div>
        </div>

        {/* 4 Steps Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                className="group relative flex flex-col justify-between rounded-2xl border border-gray-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-md"
                key={step.number}
              >
                <div>
                  {/* Step Number & Icon Header */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-2xl font-black tracking-tight text-amber-500/80">
                      {step.number}
                    </span>
                    <div className="flex size-11 items-center justify-center rounded-xl bg-[#FFF7E8] text-[#F3AA18] border border-amber-200 transition-colors group-hover:bg-[#F3AA18] group-hover:text-gray-950">
                      <Icon className="size-5" />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="mt-5 text-lg font-bold text-gray-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    {step.description}
                  </p>
                </div>

                {/* Highlights List */}
                <div className="mt-6 border-t border-gray-100 pt-4">
                  <ul className="space-y-2 text-xs font-medium text-gray-700">
                    {step.highlights.map((h, i) => (
                      <li className="flex items-center gap-2" key={i}>
                        <Check className="size-3.5 shrink-0 text-[#F3AA18]" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Value Guarantees Banner */}
        <div className="mt-12 rounded-2xl border border-amber-200/90 bg-[#FFF7E8] p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3AA18] text-gray-950 font-bold shadow-xs">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-gray-950">
                  $10,000 Damage Cover
                </h4>
                <p className="mt-0.5 text-xs text-gray-600">
                  Full protection against equipment damage & loss.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3AA18] text-gray-950 font-bold shadow-xs">
                <CheckCircle2 className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-gray-950">
                  100% Verified Members
                </h4>
                <p className="mt-0.5 text-xs text-gray-600">
                  Strict ID verification for renters and tool vendors.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3AA18] text-gray-950 font-bold shadow-xs">
                <Truck className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-gray-950">
                  Job-Site Delivery
                </h4>
                <p className="mt-0.5 text-xs text-gray-600">
                  Direct delivery options available on heavy tools.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#F3AA18] text-gray-950 font-bold shadow-xs">
                <RotateCcw className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-gray-950">
                  Deposit Refund After Completion
                </h4>
                <p className="mt-0.5 text-xs text-gray-600">
                  Automated refund after the vendor confirms the return.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Smart Lockbox & Safety Spotlight */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF7E8] px-3 py-0.5 text-xs font-bold text-amber-900">
                <KeyRound className="size-3.5 text-[#F3AA18]" />
                <span>Contactless Smart Lockbox Tech</span>
              </div>
              <h3 className="mt-3 text-2xl font-extrabold text-gray-950 sm:text-3xl">
                Pickup & return on your own schedule
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-gray-600">
                No waiting around for meeting times. When renting equipment with lockbox pickup enabled, you receive a time-limited PIN code directly in your active booking dashboard once your identity and reservation are verified.
              </p>

              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    1
                  </div>
                  <p className="text-xs sm:text-sm text-gray-700">
                    <strong className="font-semibold text-gray-900">One-Time Access PIN:</strong> Generated automatically at reservation start time and stored securely in your dashboard.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    2
                  </div>
                  <p className="text-xs sm:text-sm text-gray-700">
                    <strong className="font-semibold text-gray-900">Pre-Rental Inspection:</strong> Snap condition check photos at pickup right from your smartphone.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    3
                  </div>
                  <p className="text-xs sm:text-sm text-gray-700">
                    <strong className="font-semibold text-gray-900">Deposit Refund:</strong> Return the gear to the locker/lockbox, and the deposit refund starts after the vendor confirms the return.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-xl bg-gray-900 p-6 sm:p-8 text-white">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-[#F3AA18] text-gray-950 font-bold">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    ToolRent Guarantee Protection
                  </h4>
                  <p className="text-xs text-gray-400">
                    Every rental is backed by our full protection guarantee
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3.5 border-t border-gray-800 pt-5 text-xs text-gray-300">
                <div className="flex items-center justify-between">
                  <span>Equipment Damage Protection</span>
                  <span className="font-bold text-[#F3AA18]">Up to $10,000</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Vendor & Renter ID Verification</span>
                  <span className="font-bold text-emerald-400">100% Verified</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Security Deposit Refund</span>
                  <span className="font-bold text-white">After Completion</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Customer Support Coverage</span>
                  <span className="font-bold text-white">24/7 Priority</span>
                </div>
              </div>

              <div className="mt-6 rounded-lg bg-white/5 p-3 text-center text-xs text-gray-400">
                Need help with an active rental? Contact our{" "}
                <Link className="font-semibold text-[#F3AA18] underline hover:text-amber-300" href="/help">
                  Help & Support Team
                </Link>
                .
              </div>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="mt-14 mx-auto max-w-4xl">
          <div className="text-center">
            <h3 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
              Frequently asked questions
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Everything you need to know about renting and listing tools on ToolRent.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white transition-colors"
                  key={index}
                >
                  <button
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left font-bold text-gray-950 hover:bg-gray-50 focus:outline-none"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    type="button"
                  >
                    <span className="text-sm sm:text-base">{faq.question}</span>
                    <ChevronDown
                      className={`size-4 shrink-0 text-gray-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-amber-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-gray-100 px-4 pt-3 pb-5 sm:px-5 sm:pb-5">
                      <p className="text-xs sm:text-sm leading-relaxed text-gray-600">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA Block */}
        <div className="mt-14 rounded-2xl bg-[#16191E] p-8 text-white text-center sm:p-10">
          <h3 className="text-2xl font-extrabold sm:text-3xl">
            Ready to get started?
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-gray-300 sm:text-base">
            Find the right tools in your neighborhood in minutes, or list your equipment to start generating passive revenue.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              className="inline-flex items-center gap-2 rounded-lg bg-[#F3AA18] px-6 py-3 text-sm font-bold text-gray-950 transition-all hover:bg-[#d99000] active:scale-[0.98]"
              href="/#catalog"
            >
              <span>Explore Available Tools</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-white/20 active:scale-[0.98]"
              href="/vendor"
            >
              <span>Become a Tool Vendor</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
