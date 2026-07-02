"use client";

import { CalendarCheck, ShieldCheck } from "lucide-react";
import { useActionState, useMemo, useState } from "react";

import { createBookingAction, type CreateBookingState } from "@/app/(workspace)/account/bookings/new/actions";
import { Button } from "@/components/ui/button";
import type { Tool } from "@/features/tools/api";
import { en } from "@/i18n/messages/en";
import { formatCurrency } from "@/lib/format";

const initialState: CreateBookingState = {};

export function ReservationForm({
  defaultEnd,
  defaultStart,
  tool,
}: {
  defaultEnd?: string;
  defaultStart?: string;
  tool: Tool;
}) {
  const [state, action, isPending] = useActionState(createBookingAction, initialState);
  const [startAt, setStartAt] = useState(defaultStart ?? "");
  const [endAt, setEndAt] = useState(defaultEnd ?? "");
  const estimate = useMemo(() => {
    const start = Date.parse(startAt);
    const end = Date.parse(endAt);

    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return null;

    const days = Math.max(1, Math.ceil((end - start) / 86_400_000));

    return {
      days,
      rental: days * tool.price_per_day,
      total: days * tool.price_per_day + tool.deposit_amount,
    };
  }, [endAt, startAt, tool.deposit_amount, tool.price_per_day]);

  return (
    <form action={action} className="border border-charcoal/25 bg-bone-light">
      <input name="tool_id" type="hidden" value={tool.id} />
      <div className="border-b border-charcoal/20 p-5">
        <p className="eyebrow text-forest">{tool.category?.name}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em]">{tool.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.description}</p>
      </div>

      <div className="grid gap-4 p-5 sm:grid-cols-2">
        <label className="text-xs font-semibold">
          {en.booking.start}
          <input aria-describedby={state.fieldErrors?.start_at ? "start-error" : undefined} aria-invalid={Boolean(state.fieldErrors?.start_at)} className="mt-1.5 h-10 w-full border border-charcoal/25 bg-bone px-3 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive" name="start_at" onChange={(event) => setStartAt(event.target.value)} required type="datetime-local" value={startAt} />
          {state.fieldErrors?.start_at ? <span className="mt-1.5 block text-xs text-destructive" id="start-error">{state.fieldErrors.start_at}</span> : null}
        </label>
        <label className="text-xs font-semibold">
          {en.booking.end}
          <input aria-describedby={state.fieldErrors?.end_at ? "end-error" : undefined} aria-invalid={Boolean(state.fieldErrors?.end_at)} className="mt-1.5 h-10 w-full border border-charcoal/25 bg-bone px-3 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive" name="end_at" onChange={(event) => setEndAt(event.target.value)} required type="datetime-local" value={endAt} />
          {state.fieldErrors?.end_at ? <span className="mt-1.5 block text-xs text-destructive" id="end-error">{state.fieldErrors.end_at}</span> : null}
        </label>
      </div>

      <div className="border-t border-charcoal/20 bg-charcoal/[0.035] p-5">
        {estimate ? (
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{estimate.days} {estimate.days === 1 ? "day" : "days"} × {formatCurrency(tool.price_per_day)}</dt><dd className="font-mono">{formatCurrency(estimate.rental)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-muted-foreground">{en.booking.deposit}</dt><dd className="font-mono">{formatCurrency(tool.deposit_amount)}</dd></div>
            <div className="flex justify-between gap-4 border-t border-charcoal/20 pt-3 text-base font-semibold"><dt>{en.booking.amountDue}</dt><dd className="font-mono">{formatCurrency(estimate.total)}</dd></div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">Choose a valid pickup and return window to see the estimate.</p>
        )}
      </div>

      {state.message ? <p className="mx-5 mt-4 border border-destructive/35 bg-destructive/8 p-3 text-sm text-destructive" role="alert">{state.message}</p> : null}

      <div className="p-5">
        <Button className="h-10 w-full" disabled={isPending || !estimate} type="submit">
          <CalendarCheck data-icon="inline-start" /> {isPending ? "Creating reservation…" : en.booking.confirm}
        </Button>
        <p className="mt-3 flex gap-2 text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-forest" /> {en.booking.checkoutNote}
        </p>
      </div>
    </form>
  );
}
