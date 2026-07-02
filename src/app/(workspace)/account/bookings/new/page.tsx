import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { ReservationForm } from "@/app/(workspace)/account/bookings/new/reservation-form";
import { requireCustomer } from "@/features/auth/queries";
import { getPublicTool } from "@/features/tools/queries";
import { en } from "@/i18n/messages/en";

export const metadata: Metadata = { title: en.booking.reserveTitle };

type ReservationParams = { end_at?: string; start_at?: string; tool_id?: string };

export default async function NewBookingPage({ searchParams }: { searchParams: Promise<ReservationParams> }) {
  const query = await searchParams;
  const nextPath = `/account/bookings/new?${new URLSearchParams(
    Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1])),
  ).toString()}`;
  await requireCustomer(nextPath);
  const tool = await getPublicTool(query.tool_id ?? "");

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href={`/tools/${tool.id}`}>
        <ArrowLeft className="size-3.5" /> {en.tool.back}
      </Link>
      <header className="mt-5 border-b border-charcoal/25 pb-5">
        <p className="eyebrow text-forest">{en.booking.reserveEyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">{en.booking.reserveTitle}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{en.booking.confirmationIntro}</p>
      </header>
      <div className="mt-6 max-w-3xl">
        <ReservationForm defaultEnd={query.end_at} defaultStart={query.start_at} tool={tool} />
      </div>
    </main>
  );
}
