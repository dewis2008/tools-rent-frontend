"use client";

import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  HelpCircle,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { en } from "@/i18n/messages/en";
import { formatCurrency } from "@/lib/format";

export interface ToolBookingCardProps {
  availability: boolean | null;
  availabilityError: string | null;
  city: string;
  depositAmount: number;
  initialEndAt?: string;
  initialStartAt?: string;
  pricePerDay: number;
  reservationPath: string | null;
  toolId?: string | number;
  toolTitle?: string;
}

export function ToolBookingCard({
  availability,
  availabilityError,
  city,
  depositAmount,
  initialEndAt = "",
  initialStartAt = "",
  pricePerDay,
  reservationPath,
}: ToolBookingCardProps) {
  const [startAt, setStartAt] = useState(initialStartAt);
  const [endAt, setEndAt] = useState(initialEndAt);
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">("pickup");
  const [isPending, startTransition] = useTransition();

  // Compute duration in days if dates are present
  let days = 1;
  if (startAt && endAt) {
    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    const diffMs = endDate.getTime() - startDate.getTime();
    if (diffMs > 0) {
      days = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }
  }

  const rentalSubtotal = pricePerDay * days;
  const deliveryFee = deliveryMethod === "delivery" ? 15.0 : 0.0;
  const protectionFee = 6.0;
  const serviceFee = 5.25;
  const estimatedTotal = rentalSubtotal + deliveryFee + protectionFee + serviceFee;

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      {/* Price Header */}
      <div className="flex items-baseline justify-between border-b border-gray-100 pb-4">
        <div>
          <span className="text-3xl font-extrabold tracking-tight text-gray-950">
            {formatCurrency(pricePerDay)}
          </span>
          <span className="text-sm font-medium text-gray-500"> / day</span>
        </div>
        <div className="text-right">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="size-3 text-emerald-600" />
            Deposit: {formatCurrency(depositAmount)}
          </span>
          <p className="mt-0.5 text-[10px] text-gray-400">100% refundable</p>
        </div>
      </div>

      {/* Date Range & Availability Form */}
      <form
        className="mt-5 space-y-4"
        method="get"
        onSubmit={() => {
          startTransition(() => {});
        }}
      >
        <div className="flex items-center gap-2">
          <CalendarDays className="size-4 text-[#F3AA18]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-800">
            {en.tool.availability}
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="start_at" label={en.tool.start}>
            <Input
              className="h-10 rounded-lg border-gray-200 bg-gray-50/50 text-xs font-medium focus:border-amber-400 focus:bg-white"
              defaultValue={startAt}
              name="start_at"
              onChange={(e) => setStartAt(e.target.value)}
              required
              type="datetime-local"
            />
          </Field>
          <Field id="end_at" label={en.tool.end}>
            <Input
              className="h-10 rounded-lg border-gray-200 bg-gray-50/50 text-xs font-medium focus:border-amber-400 focus:bg-white"
              defaultValue={endAt}
              name="end_at"
              onChange={(e) => setEndAt(e.target.value)}
              required
              type="datetime-local"
            />
          </Field>
        </div>

        <button
          className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 text-xs font-bold text-gray-900 transition-colors hover:border-gray-300 hover:bg-gray-100 active:scale-[0.99] disabled:opacity-50"
          disabled={isPending}
          type="submit"
        >
          {isPending ? "Checking availability…" : en.tool.availability}
        </button>

        {/* Live Availability Status */}
        {availability !== null ? (
          <div
            className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs font-semibold ${
              availability
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                : "border-amber-200 bg-amber-50/80 text-amber-950"
            }`}
            role="status"
          >
            {availability ? (
              <>
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>{en.tool.available}</span>
              </>
            ) : (
              <>
                <AlertCircle className="size-4 shrink-0 text-amber-600" />
                <span>{en.tool.notAvailable}</span>
              </>
            )}
          </div>
        ) : null}

        {availabilityError ? (
          <div
            className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
            role="alert"
          >
            <AlertCircle className="size-4 shrink-0 text-red-600" />
            <span>{availabilityError}</span>
          </div>
        ) : null}
      </form>

      {/* Fulfillment Options */}
      <div className="mt-5 border-t border-gray-100 pt-4">
        <span className="text-xs font-bold text-gray-900">Pickup & Fulfillment</span>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <button
            className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
              deliveryMethod === "pickup"
                ? "border-[#F3AA18] bg-amber-50/40 ring-1 ring-[#F3AA18]"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50"
            }`}
            onClick={() => setDeliveryMethod("pickup")}
            type="button"
          >
            <span className="text-xs font-bold text-gray-900">Vendor Pickup</span>
            <span className="mt-0.5 text-[10px] text-gray-500">{city} (Free)</span>
          </button>

          <button
            className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition-all ${
              deliveryMethod === "delivery"
                ? "border-[#F3AA18] bg-amber-50/40 ring-1 ring-[#F3AA18]"
                : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50"
            }`}
            onClick={() => setDeliveryMethod("delivery")}
            type="button"
          >
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-bold text-gray-900">Job-site Delivery</span>
              <Truck className="size-3 text-gray-400" />
            </div>
            <span className="mt-0.5 text-[10px] text-gray-500">$15.00 flat rate</span>
          </button>
        </div>
      </div>

      {/* Pricing Breakdown */}
      <div className="mt-5 space-y-2 border-t border-gray-100 pt-4 text-xs">
        <h3 className="font-bold text-gray-900">Rental summary</h3>
        <div className="flex justify-between text-gray-600">
          <span>
            {formatCurrency(pricePerDay)} × {days} {days === 1 ? "day" : "days"}
          </span>
          <span className="font-medium text-gray-900">{formatCurrency(rentalSubtotal)}</span>
        </div>
        {deliveryMethod === "delivery" && (
          <div className="flex justify-between text-gray-600">
            <span>Site delivery fee</span>
            <span className="font-medium text-gray-900">{formatCurrency(deliveryFee)}</span>
          </div>
        )}
        <div className="flex justify-between text-gray-600">
          <span className="flex items-center gap-1">
            Equipment damage protection
            <HelpCircle className="size-3 text-gray-400" />
          </span>
          <span className="font-medium text-gray-900">{formatCurrency(protectionFee)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span className="flex items-center gap-1">
            Platform service fee
            <HelpCircle className="size-3 text-gray-400" />
          </span>
          <span className="font-medium text-gray-900">{formatCurrency(serviceFee)}</span>
        </div>
        <div className="flex justify-between border-t border-dashed border-gray-200 pt-2 text-sm font-extrabold text-gray-950">
          <span>Estimated total due</span>
          <span>{formatCurrency(estimatedTotal)}</span>
        </div>
        <div className="flex items-center justify-between rounded-lg bg-gray-50 px-2.5 py-1.5 text-[11px] text-gray-600">
          <span>Refundable security deposit</span>
          <span className="font-semibold text-gray-800">{formatCurrency(depositAmount)}</span>
        </div>
      </div>

      {/* Main Reservation CTA */}
      <div className="mt-5">
        {reservationPath ? (
          <Button
            className="h-12 w-full rounded-xl bg-[#F3AA18] text-sm font-extrabold text-gray-950 shadow-sm transition-all hover:bg-[#d99000] active:scale-[0.99]"
            render={<Link href={reservationPath} />}
            size="lg"
          >
            <Lock className="size-4" />
            {en.tool.reserveAvailable}
          </Button>
        ) : (
          <Button
            className="h-12 w-full rounded-xl text-xs font-bold text-gray-500 opacity-60"
            disabled
            size="lg"
          >
            {en.tool.reserveUnavailable}
          </Button>
        )}
        <p className="mt-2 text-center text-[10px] text-gray-400">
          You won&apos;t be charged until the final checkout step.
        </p>
      </div>

      {/* Trust & Guarantee Badges */}
      <div className="mt-5 space-y-2.5 border-t border-gray-100 pt-4 text-xs text-gray-600">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold text-gray-900">$10,000 Damage Protection</p>
            <p className="text-[11px] text-gray-500">
              Covers unintentional equipment damage during rental.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <RotateCcw className="mt-0.5 size-4 shrink-0 text-blue-600" />
          <div>
            <p className="font-bold text-gray-900">Free Cancellation</p>
            <p className="text-[11px] text-gray-500">
              100% refund up to 24 hours prior to scheduled pickup.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <KeyRound className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold text-gray-900">Contactless Lockbox Access</p>
            <p className="text-[11px] text-gray-500">
              Instant 6-digit code unlocked on confirmed booking day.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Clock className="mt-0.5 size-4 shrink-0 text-purple-600" />
          <div>
            <p className="font-bold text-gray-900">Address Protected</p>
            <p className="text-[11px] text-gray-500">
              {en.tool.addressProtected}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
