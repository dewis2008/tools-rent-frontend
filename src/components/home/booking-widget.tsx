"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  HelpCircle,
  ImageIcon,
  Lock,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { useState } from "react";

import type { ToolItem } from "@/components/home/tool-card";
import { cn } from "@/lib/utils";

export function BookingWidget({
  activeTool,
  className,
  onClose,
}: {
  activeTool: ToolItem;
  className?: string;
  onClose?: () => void;
}) {
  const [deliveryMethod, setDeliveryMethod] = useState<"delivery" | "pickup">(
    "delivery"
  );
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [isEditingDates, setIsEditingDates] = useState(false);
  const [days, setDays] = useState(3);
  const [startDateStr, setStartDateStr] = useState("May 24, 2025");
  const [endDateStr, setEndDateStr] = useState("May 27, 2025");

  const currentTool = activeTool;

  // Calculations
  const toolCost = currentTool.pricePerDay * days;
  const deliveryFee = deliveryMethod === "delivery" ? 15.0 : 0.0;
  const protectionFee = 6.0;
  const subtotal = toolCost + deliveryFee + protectionFee;
  const discount = promoApplied ? subtotal * 0.1 : 0.0;
  const serviceFee = 5.25;
  const total = subtotal - discount + serviceFee;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoCode.trim().length > 0) {
      setPromoApplied(true);
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-full w-full flex-col bg-white pl-8 pr-6 pt-6 pb-8 sm:pl-10 sm:pr-8",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="text-sm font-bold text-gray-900">Your booking</h2>
        {onClose && (
          <button
            aria-label="Close booking"
            className="text-gray-400 hover:text-gray-600"
            onClick={onClose}
            type="button"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Selected Tool Item */}
      <div className="flex items-center gap-3 border-b border-gray-100 py-3.5">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-gray-50 p-1">
          {currentTool.image ? (
            <Image
              alt={currentTool.title}
              className="object-contain"
              fill
              sizes="56px"
              src={currentTool.image}
            />
          ) : (
            <span className="flex size-full items-center justify-center text-gray-300">
              <ImageIcon aria-hidden="true" className="size-6" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xs font-bold text-gray-900">
            {currentTool.title}
          </h3>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-600">
            <span>{currentTool.vendorName}</span>
            {currentTool.vendorVerified && (
              <CheckCircle2 className="size-3.5 fill-blue-600 text-white" />
            )}
          </div>
          <p className="mt-1 text-xs font-bold text-gray-900">
            ${currentTool.pricePerDay}{" "}
            <span className="font-normal text-gray-500">/ day</span>
          </p>
        </div>
      </div>

      {/* Rental Dates */}
      <div className="border-b border-gray-100 py-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-gray-900">Rental dates</span>
          <button
            className="text-xs font-semibold text-blue-600 hover:underline"
            onClick={() => setIsEditingDates(!isEditingDates)}
            type="button"
          >
            {isEditingDates ? "Done" : "Edit"}
          </button>
        </div>

        {isEditingDates ? (
          <div className="mt-2 space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-[11px] text-gray-600" htmlFor="booking-days">
                Days:
              </label>
              <input
                className="w-16 rounded border border-gray-200 px-2 py-1 text-xs"
                id="booking-days"
                max={30}
                min={1}
                onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                type="number"
                value={days}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-gray-500" htmlFor="start-date-input">Start:</label>
                <input
                  className="w-full rounded border border-gray-200 px-1.5 py-1 text-xs"
                  id="start-date-input"
                  onChange={(e) => setStartDateStr(e.target.value)}
                  type="text"
                  value={startDateStr}
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500" htmlFor="end-date-input">End:</label>
                <input
                  className="w-full rounded border border-gray-200 px-1.5 py-1 text-xs"
                  id="end-date-input"
                  onChange={(e) => setEndDateStr(e.target.value)}
                  type="text"
                  value={endDateStr}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-800">
              <Calendar className="size-3.5 text-gray-400" />
              <span>
                {startDateStr} → {endDateStr}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-gray-500">{days} days</p>
          </div>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="space-y-1.5 border-b border-gray-100 py-3 text-xs">
        <h4 className="font-bold text-gray-900">Price breakdown</h4>
        <div className="flex justify-between text-gray-600">
          <span>
            ${currentTool.pricePerDay}.00 x {days} days
          </span>
          <span>${toolCost.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span>Delivery</span>
          <span>${deliveryFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-gray-600">
          <span className="flex items-center gap-1">
            Protection plan
            <HelpCircle className="size-3 text-gray-400" />
          </span>
          <span>${protectionFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-semibold text-gray-800">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        {promoApplied && (
          <div className="flex justify-between text-emerald-600 font-semibold">
            <span>Promo discount (10%)</span>
            <span>-${discount.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-gray-600">
          <span className="flex items-center gap-1">
            Service fee
            <HelpCircle className="size-3 text-gray-400" />
          </span>
          <span>${serviceFee.toFixed(2)}</span>
        </div>
        <div className="flex justify-between pt-1 text-sm font-extrabold text-gray-950">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      {/* Promo Code Input */}
      <form
        className="flex gap-2 border-b border-gray-100 py-3"
        onSubmit={handleApplyPromo}
      >
        <input
          aria-label="Promo code"
          className="flex-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs placeholder:text-gray-400 focus:border-amber-400 focus:outline-none"
          onChange={(e) => setPromoCode(e.target.value)}
          placeholder="Have a promo code?"
          type="text"
          value={promoCode}
        />
        <button
          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-800 transition-colors hover:bg-gray-50"
          type="submit"
        >
          Apply
        </button>
      </form>

      {/* Delivery / Pickup Options */}
      <div className="space-y-2 border-b border-gray-100 py-3">
        {/* Pickup */}
        <label
          className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${
            deliveryMethod === "pickup"
              ? "border-amber-400 bg-amber-50/40"
              : "border-gray-200 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center gap-2">
            <input
              checked={deliveryMethod === "pickup"}
              className="accent-[#F3AA18]"
              name="delivery_option"
              onChange={() => setDeliveryMethod("pickup")}
              type="radio"
            />
            <div>
              <p className="text-xs font-bold text-gray-900">Pickup</p>
              <p className="text-[10px] text-gray-500">Free pickup at vendor</p>
            </div>
          </div>
        </label>

        {/* Delivery */}
        <label
          className={`flex cursor-pointer items-center justify-between rounded-lg border p-2.5 transition-colors ${
            deliveryMethod === "delivery"
              ? "border-amber-400 bg-amber-50/40"
              : "border-gray-200 hover:bg-gray-50"
          }`}
        >
          <div className="flex items-center gap-2">
            <input
              checked={deliveryMethod === "delivery"}
              className="accent-[#F3AA18]"
              name="delivery_option"
              onChange={() => setDeliveryMethod("delivery")}
              type="radio"
            />
            <div>
              <p className="text-xs font-bold text-gray-900">Delivery</p>
              <p className="text-[10px] text-gray-500">Delivery to your address</p>
            </div>
          </div>
          <span className="text-xs font-bold text-gray-900">$15.00</span>
        </label>
      </div>

      {/* Checkout CTA */}
      <div className="pt-3.5">
        <Link
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#F3AA18] py-2.5 text-xs font-bold text-gray-950 shadow-xs transition-colors hover:bg-[#d99000] active:scale-[0.99]"
          href={`/account/bookings/new?tool_id=${currentTool.id}`}
        >
          <Lock className="size-3.5" />
          Checkout securely
        </Link>
        <p className="mt-2 text-center text-[10px] text-gray-500">
          You won&apos;t be charged yet
        </p>
      </div>

      {/* Trust Badges */}
      <div className="mt-4 grid grid-cols-3 gap-1 border-t border-gray-100 pt-3 text-center">
        <div className="flex flex-col items-center">
          <RotateCcw className="size-3.5 text-gray-600" />
          <span className="mt-1 text-[9px] font-bold text-gray-800">
            Free cancellation
          </span>
          <span className="text-[8px] text-gray-400">Up to 24h before</span>
        </div>
        <div className="flex flex-col items-center">
          <ShieldCheck className="size-3.5 text-gray-600" />
          <span className="mt-1 text-[9px] font-bold text-gray-800">
            Damage protection
          </span>
          <span className="text-[8px] text-gray-400">Peace of mind</span>
        </div>
        <div className="flex flex-col items-center">
          <UserCheck className="size-3.5 text-gray-600" />
          <span className="mt-1 text-[9px] font-bold text-gray-800">
            Verified vendors
          </span>
          <span className="text-[8px] text-gray-400">Trusted & rated</span>
        </div>
      </div>
    </div>
  );
}
