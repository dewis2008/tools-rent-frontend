import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  Building,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  ShieldCheck,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { getAdminSummary } from "@/features/admin/api";
import { en } from "@/i18n/messages/en";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: en.admin.eyebrow,
};

export default async function AdminDashboardPage() {
  const summary = await getAdminSummary();

  const stats = [
    {
      icon: BookOpen,
      iconBg: "bg-emerald-50 text-emerald-600 ring-emerald-500/20",
      href: "/admin/bookings",
      sublinkHref: "/admin/bookings?status=active",
      label: en.admin.bookings,
      sublabel: `${formatNumber(summary.active_bookings)} active rentals`,
      sublabelTone: "emerald",
      value: summary.bookings,
    },
    {
      icon: Wrench,
      iconBg: "bg-amber-50 text-amber-600 ring-amber-500/20",
      href: "/admin/tools",
      sublinkHref: "/admin/tools?status=pending",
      label: en.admin.tools,
      sublabel: `${formatNumber(summary.pending_tools)} pending review`,
      sublabelTone: summary.pending_tools > 0 ? "amber" : "gray",
      value: summary.tools,
    },
    {
      icon: Building,
      iconBg: "bg-blue-50 text-blue-600 ring-blue-500/20",
      href: "/admin/vendors",
      sublinkHref: "/admin/vendors?verification_status=pending",
      label: en.admin.vendors,
      sublabel: `${formatNumber(summary.pending_vendors)} pending approval`,
      sublabelTone: summary.pending_vendors > 0 ? "amber" : "gray",
      value: summary.vendors,
    },
    {
      icon: CircleDollarSign,
      iconBg: "bg-purple-50 text-purple-600 ring-purple-500/20",
      href: "/admin/payments",
      label: en.admin.payments,
      sublabel: "Processed transactions",
      sublabelTone: "gray",
      value: summary.payments,
    },
    {
      icon: Tag,
      iconBg: "bg-orange-50 text-orange-600 ring-orange-500/20",
      href: "/admin/categories",
      label: en.admin.categories,
      sublabel: "Catalog taxonomy",
      sublabelTone: "gray",
      value: summary.categories,
    },
    {
      icon: Users,
      iconBg: "bg-indigo-50 text-indigo-600 ring-indigo-500/20",
      href: "/admin/users",
      label: en.admin.users,
      sublabel: "Registered accounts",
      sublabelTone: "gray",
      value: summary.users,
    },
  ];

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        description={en.admin.subtitle}
        eyebrow="Platform Operations"
        title={en.admin.title}
      />

      {/* KPI Stats Grid */}
      <section
        aria-label="Platform metrics"
        className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
      >
        {stats.map(({ href, icon: Icon, iconBg, label, sublabel, sublabelTone, sublinkHref, value }) => (
          <article
            className="group relative flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md"
            key={label}
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {label}
                </p>
                <div className={`flex size-10 items-center justify-center rounded-xl ring-1 ${iconBg}`}>
                  <Icon className="size-5" />
                </div>
              </div>
              <div className="mt-4">
                <Link
                  className="text-3xl font-extrabold tracking-tight text-gray-950 transition-colors group-hover:text-amber-600"
                  href={href}
                >
                  {formatNumber(value)}
                </Link>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3.5 text-xs">
              {sublabel ? (
                sublinkHref ? (
                  <Link
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-semibold transition-colors ${
                      sublabelTone === "amber"
                        ? "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20 hover:bg-amber-100"
                        : sublabelTone === "emerald"
                          ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100"
                          : "text-gray-500 hover:text-gray-700"
                    }`}
                    href={sublinkHref}
                  >
                    {sublabelTone === "amber" && <Clock className="size-3 text-amber-600" />}
                    {sublabelTone === "emerald" && <CheckCircle2 className="size-3 text-emerald-600" />}
                    {sublabel}
                  </Link>
                ) : (
                  <span className="text-gray-500">{sublabel}</span>
                )
              ) : (
                <span />
              )}

              <Link
                className="inline-flex items-center gap-1 font-semibold text-gray-400 transition-colors group-hover:text-amber-600"
                href={href}
              >
                <span>View</span>
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </article>
        ))}
      </section>

      {/* Moderation Queues Section */}
      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-950">
              Operations Review Queues
            </h2>
            <p className="text-xs text-gray-500">
              Items requiring administrative review and approval
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-2xs transition-all hover:border-amber-400 hover:shadow-md"
            href="/admin/vendors?verification_status=pending"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-500/20">
              <ShieldCheck className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">Vendor Approvals</h3>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 ring-1 ring-amber-600/20">
                  {summary.pending_vendors}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Review new business profiles before they can list tools
              </p>
            </div>
          </Link>

          <Link
            className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-2xs transition-all hover:border-amber-400 hover:shadow-md"
            href="/admin/tools?status=pending"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-500/20">
              <Wrench className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">Tool Moderation</h3>
                <span className="rounded-full bg-amber-50 px-2 py-0.5 font-mono text-xs font-bold text-amber-700 ring-1 ring-amber-600/20">
                  {summary.pending_tools}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Inspect equipment details and publish verified listings
              </p>
            </div>
          </Link>

          <Link
            className="flex items-start gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-2xs transition-all hover:border-amber-400 hover:shadow-md"
            href="/admin/bookings?status=active"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/20">
              <BookOpen className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">Active Rentals</h3>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-600/20">
                  {summary.active_bookings}
                </span>
              </div>
              <p className="mt-1 text-xs text-gray-500">
                Track ongoing rentals, lock codes, and scheduled return windows
              </p>
            </div>
          </Link>
        </div>
      </section>
    </main>
  );
}

