import type { Metadata } from "next";
import {
  BookOpen,
  Building,
  CircleDollarSign,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";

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
      href: "/admin/bookings",
      sublinkHref: "/admin/bookings?status=active",
      label: en.admin.bookings,
      sublabel: `${formatNumber(summary.active_bookings)} active`,
      value: summary.bookings,
    },
    {
      icon: Wrench,
      href: "/admin/tools",
      sublinkHref: "/admin/tools?status=pending",
      label: en.admin.tools,
      sublabel: `${formatNumber(summary.pending_tools)} pending review`,
      value: summary.tools,
    },
    {
      icon: Building,
      href: "/admin/vendors",
      sublinkHref: "/admin/vendors?verification_status=pending",
      label: en.admin.vendors,
      sublabel: `${formatNumber(summary.pending_vendors)} pending approval`,
      value: summary.vendors,
    },
    {
      icon: CircleDollarSign,
      href: "/admin/payments",
      label: en.admin.payments,
      sublabel: null,
      value: summary.payments,
    },
    {
      icon: Tag,
      href: "/admin/categories",
      label: en.admin.categories,
      sublabel: null,
      value: summary.categories,
    },
    {
      icon: Users,
      href: "/admin/users",
      label: en.admin.users,
      sublabel: null,
      value: summary.users,
    },
  ];

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="border-b border-charcoal/25 pb-5">
        <p className="eyebrow text-forest">{en.admin.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {en.admin.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {en.admin.subtitle}
        </p>
      </header>

      <section
        aria-label="Platform metrics"
        className="mt-5 grid border-t border-l border-charcoal/25 sm:grid-cols-2 xl:grid-cols-3"
      >
        {stats.map(({ href, icon: Icon, label, sublabel, sublinkHref, value }) => (
          <article
            className="min-h-29 border-r border-b border-charcoal/25 bg-bone-light p-4"
            key={label}
          >
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {label}
              </p>
              <Icon className="size-4 text-forest" />
            </div>
            <Link className="mt-5 block text-2xl font-semibold tracking-[-0.04em] hover:text-forest" href={href}>
              {formatNumber(value)}
            </Link>
            {sublabel ? (
              <span className="mt-1 block text-xs text-muted-foreground hover:text-forest">
                {sublinkHref ? <Link href={sublinkHref}>{sublabel}</Link> : sublabel}
              </span>
            ) : null}
          </article>
        ))}
      </section>
    </main>
  );
}
