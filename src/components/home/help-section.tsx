"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  FileCheck,
  Headphones,
  HelpCircle,
  KeyRound,
  Mail,
  MessageSquare,
  Phone,
  PlusCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";

import { en } from "@/i18n/messages/en";

interface HelpTopic {
  id: string;
  title: string;
  description: string;
  icon: typeof HelpCircle;
  badge: string;
  items: string[];
}

const HELP_TOPICS: HelpTopic[] = [
  {
    id: "renting",
    title: "Renting & Booking",
    description:
      "Find tools, reserve dates, schedule pickup or delivery, and extend active rentals.",
    icon: CalendarCheck,
    badge: "For Renters",
    items: [
      "How to search and reserve equipment",
      "Cancellation and refund rules",
      "Requesting a rental extension",
      "ID verification process",
    ],
  },
  {
    id: "lockbox",
    title: "Lockbox & Contactless Pickup",
    description:
      "Access smart lockbox codes, location instructions, and contactless handovers.",
    icon: KeyRound,
    badge: "Fast Access",
    items: [
      "How smart lock codes work",
      "Where to find your one-time code",
      "Access window validity & expiry",
      "Troubleshooting lockbox issues",
    ],
  },
  {
    id: "deposits",
    title: "Deposits & Payments",
    description:
      "Understand pre-authorization holds, automated deposit release, and payment methods.",
    icon: CreditCard,
    badge: "Billing",
    items: [
      "How security deposit holds work",
      "Automated deposit release timeline",
      "Accepted credit & debit cards",
      "Invoices, receipts, and VAT details",
    ],
  },
  {
    id: "protection",
    title: "$10,000 Damage Guarantee",
    description:
      "Comprehensive protection covering wear, accidental damage, and mechanical failure.",
    icon: ShieldCheck,
    badge: "Coverage",
    items: [
      "Included ToolRent Protection plan",
      "Reporting a breakdown on site",
      "Difference between wear and damage",
      "Dispute resolution protocol",
    ],
  },
  {
    id: "vendors",
    title: "Listing Tools & Vendors",
    description:
      "Turn idle tools into income, set rental prices, verify renters, and receive payouts.",
    icon: PlusCircle,
    badge: "For Owners",
    items: [
      "How to create your vendor profile",
      "Pricing and deposit recommendations",
      "Direct bank payouts within 24-48 hours",
      "Managing availability & calendar",
    ],
  },
  {
    id: "safety",
    title: "Safety & Equipment Check",
    description:
      "Safety gear recommendations, pre-handover photo checklists, and tool operations.",
    icon: AlertCircle,
    badge: "Safety First",
    items: [
      "Pre-rental condition photo checklist",
      "Recommended personal protective equipment (PPE)",
      "Operating instructions for heavy equipment",
      "Emergency stop & return guidelines",
    ],
  },
];

interface FaqItem {
  category: "all" | "renting" | "lockbox" | "deposits" | "vendors";
  categoryLabel: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    category: "renting",
    categoryLabel: "Renting & Booking",
    question: "How do I book a tool on ToolRent?",
    answer:
      "Search for the tool or category you need, select your desired rental start and end dates, choose between local vendor pickup or job-site delivery, and proceed to checkout. Once your identity is verified and payment is approved, your reservation is instantly confirmed.",
  },
  {
    category: "lockbox",
    categoryLabel: "Lockbox & Pickup",
    question: "How does contactless lockbox pickup work?",
    answer:
      "When booking a tool with contactless pickup, your vendor sets a secure lockbox at their designated location. You will receive a unique access code directly in your ToolRent account dashboard as soon as your rental window begins. Enter the code at the lockbox to retrieve the tool keys or equipment.",
  },
  {
    category: "deposits",
    categoryLabel: "Deposits & Payments",
    question: "When is my security deposit released?",
    answer:
      "The security deposit is placed as a temporary pre-authorization hold on your card at checkout. When the rental period ends and the vendor confirms return of the tool in good order, the hold is automatically and immediately released.",
  },
  {
    category: "deposits",
    categoryLabel: "Deposits & Protection",
    question: "What happens if equipment breaks down during normal use?",
    answer:
      "All rentals are backed by ToolRent Protection. If equipment experiences mechanical failure through normal, proper operation, you are never liable. Report the issue via your account or call our 24/7 hotline, and we will arrange an immediate replacement or full refund for unused time.",
  },
  {
    category: "renting",
    categoryLabel: "Renting & Booking",
    question: "Can I extend my rental period if my project takes longer?",
    answer:
      "Yes! You can request an extension directly from your booking details page in your account dashboard prior to your scheduled return time. If the tool is not booked by another customer, the extension is approved instantly with pro-rated daily rates.",
  },
  {
    category: "vendors",
    categoryLabel: "Tool Owners & Vendors",
    question: "How do I become a vendor and list my tools?",
    answer:
      "Visit our vendor onboarding section at /vendor or click 'Become a Vendor' below, complete our straightforward business onboarding, provide proof of ID or business registration, and start adding your tools. You set your own daily rental rates, deposit requirements, and pickup availability.",
  },
  {
    category: "vendors",
    categoryLabel: "Tool Owners & Vendors",
    question: "How and when do vendors receive rental payouts?",
    answer:
      "Payouts are processed automatically to your connected bank account via Stripe Connect. Funds are initiated immediately after a completed rental handover and typically arrive in your account within 24 to 48 business hours.",
  },
  {
    category: "lockbox",
    categoryLabel: "Lockbox & Pickup",
    question: "What should I do if my lock code does not open the lockbox?",
    answer:
      "First, check that your rental window has officially started and that you are entering the code displayed on your active booking screen. If the lockbox fails to open, use the 'Reveal Lock Code' help action or call our 24/7 emergency dispatch line (+1 800-555-8665) for instant vendor escalation.",
  },
  {
    category: "renting",
    categoryLabel: "Renting & Booking",
    question: "What is the cancellation policy?",
    answer:
      "You can cancel for a 100% full refund up to 24 hours before your scheduled rental start time. Cancellations within 24 hours receive a 50% refund, while cancellations after the start time are non-refundable to compensate the vendor for holding the equipment.",
  },
];

const SEARCH_SUGGESTIONS = [
  "Lockbox code",
  "Security deposit",
  "Cancellation policy",
  "Damage protection",
  "Vendor payout",
  "Tool breakdown",
];

export function HelpSection({
  isStandalonePage = false,
}: {
  isStandalonePage?: boolean;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<
    "all" | "renting" | "lockbox" | "deposits" | "vendors"
  >("all");
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Form State for Contact / Ticket
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCategory, setFormCategory] = useState("general");
  const [formBookingId, setFormBookingId] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Filtered FAQs based on category & search query
  const filteredFaqs = useMemo(() => {
    return FAQS.filter((faq) => {
      const matchesCategory =
        activeCategory === "all" || faq.category === activeCategory;
      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  // Filtered Topics based on search query
  const filteredTopics = useMemo(() => {
    if (!searchQuery.trim()) return HELP_TOPICS;
    const q = searchQuery.toLowerCase();
    return HELP_TOPICS.filter(
      (topic) =>
        topic.title.toLowerCase().includes(q) ||
        topic.description.toLowerCase().includes(q) ||
        topic.items.some((item) => item.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formEmail.trim() || !formMessage.trim()) return;

    setFormLoading(true);
    setTimeout(() => {
      setFormLoading(false);
      setFormSubmitted(true);
    }, 600);
  };

  return (
    <section
      aria-label="Help & Customer Support"
      className={`relative overflow-hidden bg-[#FDFDFD] text-gray-900 ${
        isStandalonePage ? "py-10 sm:py-16" : "border-t border-gray-200 py-16 sm:py-20"
      }`}
      id="help"
    >
      <div className="mx-auto max-w-[94rem] px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF7E8] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-900">
            <Sparkles className="size-3.5 text-[#F3AA18]" />
            <span>{en.help.eyebrow}</span>
          </div>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-950 sm:text-4xl lg:text-5xl">
            {en.help.title}
          </h2>
          <p className="mt-3 text-base text-gray-600 sm:text-lg">
            {en.help.subtitle}
          </p>

          {/* Interactive Search Bar */}
          <div className="mt-8 relative mx-auto max-w-2xl">
            <div className="relative flex items-center rounded-2xl border-2 border-gray-200 bg-white p-2 shadow-xs transition-colors focus-within:border-[#F3AA18] focus-within:shadow-md">
              <Search className="pointer-events-none ml-2 size-5 text-gray-400" />
              <input
                aria-label="Search help topics and FAQs"
                className="w-full bg-transparent px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none sm:text-base"
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={en.help.searchPlaceholder}
                type="text"
                value={searchQuery}
              />
              {searchQuery && (
                <button
                  aria-label="Clear search"
                  className="mr-2 text-xs font-bold text-gray-400 hover:text-gray-700"
                  onClick={() => setSearchQuery("")}
                  type="button"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Keyword Chips */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-gray-500">
              <span className="font-semibold text-gray-700">Popular:</span>
              {SEARCH_SUGGESTIONS.map((tag) => (
                <button
                  className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700 transition-colors hover:bg-amber-100 hover:text-amber-900"
                  key={tag}
                  onClick={() => setSearchQuery(tag)}
                  type="button"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 6 Help Topic Cards */}
        <div className="mt-14">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-gray-950 sm:text-2xl">
                {en.help.categoriesTitle}
              </h3>
              <p className="text-xs sm:text-sm text-gray-600">
                Detailed guides covering every step of the rental experience
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTopics.map((topic) => {
              const Icon = topic.icon;
              return (
                <div
                  className="group flex flex-col justify-between rounded-2xl border border-gray-200/90 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-md"
                  key={topic.id}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex size-11 items-center justify-center rounded-xl border border-amber-200 bg-[#FFF7E8] text-[#F3AA18] transition-colors group-hover:bg-[#F3AA18] group-hover:text-gray-950">
                        <Icon className="size-5" />
                      </div>
                      <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-bold text-gray-700">
                        {topic.badge}
                      </span>
                    </div>

                    <h4 className="mt-4 text-base font-bold text-gray-950 sm:text-lg">
                      {topic.title}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-gray-600">
                      {topic.description}
                    </p>

                    <ul className="mt-4 space-y-2 border-t border-gray-100 pt-3 text-xs text-gray-700">
                      {topic.items.map((item, idx) => (
                        <li className="flex items-center gap-2" key={idx}>
                          <div className="size-1.5 rounded-full bg-[#F3AA18]" />
                          <span className="font-medium text-gray-800">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 border-t border-gray-100 pt-3">
                    <button
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 transition-colors hover:text-amber-900"
                      onClick={() => {
                        const targetCat =
                          topic.id === "vendors"
                            ? "vendors"
                            : topic.id === "lockbox"
                              ? "lockbox"
                              : topic.id === "deposits" || topic.id === "protection"
                                ? "deposits"
                                : "renting";
                        setActiveCategory(targetCat);
                        const faqAnchor = document.getElementById("faqs-list");
                        if (faqAnchor) {
                          faqAnchor.scrollIntoView({ behavior: "smooth" });
                        }
                      }}
                      type="button"
                    >
                      <span>View related FAQs</span>
                      <ArrowRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTopics.length === 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
              <HelpCircle className="mx-auto size-8 text-gray-400" />
              <h4 className="mt-2 text-sm font-bold text-gray-900">
                No matching topics found
              </h4>
              <p className="mt-1 text-xs text-gray-500">
                Try searching for another keyword or browse our full FAQs below.
              </p>
              <button
                className="mt-4 inline-flex items-center rounded-lg bg-gray-100 px-3.5 py-1.5 text-xs font-semibold text-gray-800 hover:bg-gray-200"
                onClick={() => setSearchQuery("")}
                type="button"
              >
                Reset Search
              </button>
            </div>
          )}
        </div>

        {/* FAQs Accordion with Category Tabs */}
        <div className="mt-16 rounded-3xl border border-gray-200/90 bg-[#F8F9FA] p-6 sm:p-10" id="faqs-list">
          <div className="mx-auto max-w-3xl text-center">
            <h3 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
              {en.help.faqTitle}
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              {en.help.faqSubtitle}
            </p>

            {/* Category Filter Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {(
                [
                  { id: "all", label: "All Questions" },
                  { id: "renting", label: "Renting & Booking" },
                  { id: "lockbox", label: "Lockbox & Pickup" },
                  { id: "deposits", label: "Deposits & Protection" },
                  { id: "vendors", label: "Tool Owners / Vendors" },
                ] as const
              ).map((cat) => (
                <button
                  aria-pressed={activeCategory === cat.id}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                    activeCategory === cat.id
                      ? "bg-[#16191E] text-white shadow-xs"
                      : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
                  }`}
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  type="button"
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Accordion list */}
          <div className="mx-auto mt-8 max-w-4xl space-y-3">
            {filteredFaqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  className="overflow-hidden rounded-xl border border-gray-200/90 bg-white transition-colors"
                  key={index}
                >
                  <button
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left font-bold text-gray-950 hover:bg-gray-50 focus:outline-none sm:p-5"
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    type="button"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-[#FFF7E8] text-[11px] font-bold text-amber-900 border border-amber-200">
                        Q
                      </span>
                      <span className="text-sm sm:text-base">{faq.question}</span>
                    </div>
                    <ChevronDown
                      className={`size-4 shrink-0 text-gray-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-amber-600" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-gray-100 bg-[#FDFDFD] px-4 pt-3 pb-5 sm:px-6 sm:pb-5">
                      <div className="flex items-start gap-2">
                        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-gray-100 text-[10px] font-bold text-gray-600">
                          A
                        </span>
                        <p className="text-xs sm:text-sm leading-relaxed text-gray-600">
                          {faq.answer}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredFaqs.length === 0 && (
              <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
                <HelpCircle className="mx-auto size-8 text-gray-400" />
                <h4 className="mt-2 text-sm font-bold text-gray-900">
                  No matching questions
                </h4>
                <p className="mt-1 text-xs text-gray-500">
                  We could not find answers for your current search filter.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* 24/7 Direct Support Channels & Quick Contact Grid */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Direct Channels & Guarantee */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-[#FFF7E8] px-3 py-0.5 text-xs font-bold text-amber-900">
                <Headphones className="size-3.5 text-[#F3AA18]" />
                <span>24/7 Live Assistance</span>
              </div>
              <h3 className="mt-3 text-2xl font-extrabold text-gray-950">
                {en.help.supportTitle}
              </h3>
              <p className="mt-1.5 text-sm text-gray-600">
                {en.help.supportSubtitle}
              </p>
            </div>

            {/* Direct Channel Cards */}
            <div className="space-y-3">
              {/* Live Chat */}
              <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-xs transition-all hover:border-amber-300">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                    <MessageSquare className="size-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-gray-950">
                        {en.help.chatLabel}
                      </h4>
                      <span className="flex size-2 rounded-full bg-emerald-500" />
                    </div>
                    <p className="text-xs text-gray-500">{en.help.chatValue}</p>
                  </div>
                </div>
                <button
                  className="rounded-lg bg-[#16191E] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-black"
                  onClick={() => alert("Live chat assistant is connecting. Please wait a moment...")}
                  type="button"
                >
                  Start Chat
                </button>
              </div>

              {/* Phone Hotline */}
              <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-xs transition-all hover:border-amber-300">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                    <Phone className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-950">
                      {en.help.phoneLabel}
                    </h4>
                    <p className="text-xs font-semibold text-gray-700">
                      {en.help.phoneValue}
                    </p>
                  </div>
                </div>
                <a
                  className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-800 transition-colors hover:bg-gray-200"
                  href="tel:+18005558665"
                >
                  Call Now
                </a>
              </div>

              {/* Email */}
              <div className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 shadow-xs transition-all hover:border-amber-300">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
                    <Mail className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-950">
                      {en.help.emailLabel}
                    </h4>
                    <p className="text-xs text-gray-500">{en.help.emailValue}</p>
                  </div>
                </div>
                <a
                  className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-800 transition-colors hover:bg-gray-200"
                  href="mailto:support@toolrent.com"
                >
                  Send Email
                </a>
              </div>

              {/* Emergency Dispatch */}
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50/60 p-4 shadow-xs">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-rose-100 text-rose-700 border border-rose-200">
                    <Zap className="size-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-rose-950">
                      {en.help.emergencyLabel}
                    </h4>
                    <p className="text-xs text-rose-800">{en.help.emergencyValue}</p>
                  </div>
                </div>
                <a
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-rose-700"
                  href="tel:+18005558665"
                >
                  Emergency Line
                </a>
              </div>
            </div>

            {/* Quick Resource Guides Box */}
            <div className="rounded-2xl border border-amber-200 bg-[#FFF7E8] p-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Official Rental Resources
              </h4>
              <div className="mt-3 space-y-2 text-xs">
                <Link
                  className="flex items-center justify-between rounded-lg bg-white/80 p-2.5 font-semibold text-gray-800 transition-colors hover:bg-white"
                  href="/how-it-works"
                >
                  <div className="flex items-center gap-2">
                    <FileCheck className="size-4 text-[#F3AA18]" />
                    <span>Tool Handover Checklist (PDF)</span>
                  </div>
                  <Download className="size-3.5 text-gray-500" />
                </Link>
                <Link
                  className="flex items-center justify-between rounded-lg bg-white/80 p-2.5 font-semibold text-gray-800 transition-colors hover:bg-white"
                  href="/how-it-works"
                >
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="size-4 text-[#F3AA18]" />
                    <span>Damage Coverage & Claim Policy</span>
                  </div>
                  <Download className="size-3.5 text-gray-500" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Quick Support Ticket Submission Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-gray-200/90 bg-white p-6 shadow-xs sm:p-8">
              <div className="border-b border-gray-100 pb-4">
                <h3 className="text-xl font-extrabold text-gray-950">
                  Submit a Support Request
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-gray-600">
                  Have an active issue with a rental, lock code, or listing? Send us the details and our support dispatch team will respond within 15 minutes.
                </p>
              </div>

              {formSubmitted ? (
                <div className="my-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="size-6" />
                  </div>
                  <h4 className="mt-3 text-lg font-bold text-emerald-950">
                    Request Received (Ticket #TR-84920)
                  </h4>
                  <p className="mt-1 text-xs sm:text-sm text-emerald-800">
                    Thank you, {formName}. A confirmation has been sent to{" "}
                    <span className="font-bold">{formEmail}</span>. An equipment specialist is reviewing your inquiry now.
                  </p>
                  <button
                    className="mt-5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-emerald-800"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormMessage("");
                      setFormBookingId("");
                    }}
                    type="button"
                  >
                    Submit another inquiry
                  </button>
                </div>
              ) : (
                <form className="mt-6 space-y-4" onSubmit={handleTicketSubmit}>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700" htmlFor="help-name">
                        Your Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-[#FDFDFD] px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-[#F3AA18] focus:bg-white focus:outline-none"
                        id="help-name"
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Alex Miller"
                        required
                        type="text"
                        value={formName}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700" htmlFor="help-email">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-[#FDFDFD] px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-[#F3AA18] focus:bg-white focus:outline-none"
                        id="help-email"
                        onChange={(e) => setFormEmail(e.target.value)}
                        placeholder="alex@example.com"
                        required
                        type="email"
                        value={formEmail}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700" htmlFor="help-category">
                        Inquiry Category
                      </label>
                      <select
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-[#FDFDFD] px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-[#F3AA18] focus:bg-white focus:outline-none"
                        id="help-category"
                        onChange={(e) => setFormCategory(e.target.value)}
                        value={formCategory}
                      >
                        <option value="general">General Question</option>
                        <option value="active-rental">Active Booking & Lock Code</option>
                        <option value="breakdown">Tool Malfunction / Breakdown</option>
                        <option value="deposits">Deposit Hold & Refund Status</option>
                        <option value="vendor">Vendor Onboarding & Payouts</option>
                        <option value="billing">Invoice / Billing Question</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700" htmlFor="help-booking-id">
                        Booking Reference ID <span className="text-gray-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        className="mt-1 w-full rounded-xl border border-gray-200 bg-[#FDFDFD] px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-[#F3AA18] focus:bg-white focus:outline-none"
                        id="help-booking-id"
                        onChange={(e) => setFormBookingId(e.target.value)}
                        placeholder="e.g. #BK-10492"
                        type="text"
                        value={formBookingId}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700" htmlFor="help-message">
                      How can we help you? <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      className="mt-1 w-full rounded-xl border border-gray-200 bg-[#FDFDFD] px-3.5 py-2.5 text-sm text-gray-900 transition-colors focus:border-[#F3AA18] focus:bg-white focus:outline-none"
                      id="help-message"
                      onChange={(e) => setFormMessage(e.target.value)}
                      placeholder="Please describe your question or issue in detail..."
                      required
                      rows={4}
                      value={formMessage}
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <p className="text-[11px] text-gray-500">
                      Average response time: <span className="font-bold text-gray-800">under 15 minutes</span>
                    </p>
                    <button
                      className="inline-flex items-center gap-2 rounded-xl bg-[#F3AA18] px-6 py-2.5 text-sm font-bold text-gray-950 transition-all hover:bg-[#d99000] active:scale-[0.98] disabled:opacity-50"
                      disabled={formLoading}
                      type="submit"
                    >
                      {formLoading ? "Submitting..." : "Send Request"}
                      <ArrowRight className="size-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Vendor / Renter CTA Banner */}
        <div className="mt-16 rounded-2xl bg-[#16191E] p-8 text-center text-white sm:p-10">
          <h3 className="text-2xl font-extrabold sm:text-3xl">
            Still have questions or ready to rent?
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-sm text-gray-300 sm:text-base">
            Browse hundreds of tools from verified local vendors or list your idle machinery today.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              className="inline-flex items-center gap-2 rounded-lg bg-[#F3AA18] px-6 py-3 text-sm font-bold text-gray-950 transition-all hover:bg-[#d99000] active:scale-[0.98]"
              href="/#catalog"
            >
              <span>Browse Tool Catalog</span>
              <ArrowRight className="size-4" />
            </Link>
            <Link
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white transition-all hover:bg-white/20 active:scale-[0.98]"
              href="/vendor"
            >
              <span>Become a Vendor</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
