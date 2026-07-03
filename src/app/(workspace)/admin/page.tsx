import type { Metadata } from "next";
import {
  BookOpen,
  Building,
  CircleDollarSign,
  Tag,
  Users,
  Wrench,
} from "lucide-react";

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
      label: en.admin.bookings,
      sublabel: `${formatNumber(summary.active_bookings)} active`,
      value: summary.bookings,
    },
    {
      icon: Wrench,
      label: en.admin.tools,
      sublabel: `${formatNumber(summary.pending_tools)} pending review`,
      value: summary.tools,
    },
    {
      icon: Building,
      label: en.admin.vendors,
      sublabel: `${formatNumber(summary.pending_vendors)} pending approval`,
      value: summary.vendors,
    },
    {
      icon: CircleDollarSign,
      label: en.admin.payments,
      sublabel: null,
      value: summary.payments,
    },
    {
      icon: Tag,
      label: en.admin.categories,
      sublabel: null,
      value: summary.categories,
    },
    {
      icon: Users,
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
        {stats.map(({ icon: Icon, label, sublabel, value }) => (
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
            <p className="mt-5 text-2xl font-semibold tracking-[-0.04em]">
              {formatNumber(value)}
            </p>
            {sublabel ? (
              <p className="mt-1 text-xs text-muted-foreground">{sublabel}</p>
            ) : null}
          </article>
        ))}
      </section>
    </main>
  );
}
