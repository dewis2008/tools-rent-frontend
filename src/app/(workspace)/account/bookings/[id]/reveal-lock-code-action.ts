"use server";

import { requireCustomer } from "@/features/auth/queries";
import { getBooking, type Booking } from "@/features/bookings/api";
import { revealLockCode } from "@/features/lock-codes/api";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type CustomerLockCodeRevealResult =
  | { ok: true; code: string }
  | { ok: false; message: string };

const unavailableResult: CustomerLockCodeRevealResult = {
  message: en.lockCode.revealUnavailable,
  ok: false,
};

function isWithinWindow(
  now: number,
  startAt: string,
  endAt: string,
): boolean {
  const start = Date.parse(startAt);
  const end = Date.parse(endAt);

  return (
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    start <= now &&
    now < end
  );
}

function isEligible(
  booking: Booking,
  customerId: string,
  now: number,
): booking is Booking & { lock_code: NonNullable<Booking["lock_code"]> } {
  const lockCode = booking.lock_code;

  return Boolean(
    String(booking.customer_id) === customerId &&
      booking.status === "active" &&
      lockCode?.status === "active" &&
      isWithinWindow(now, booking.start_at, booking.end_at) &&
      isWithinWindow(now, lockCode.valid_from, lockCode.valid_until),
  );
}

export async function revealCustomerLockCodeAction(
  bookingId: string,
): Promise<CustomerLockCodeRevealResult> {
  const normalizedBookingId = String(bookingId);
  const customer = await requireCustomer(
    `/account/bookings/${encodeURIComponent(normalizedBookingId)}`,
  );
  let booking: Booking;

  try {
    booking = await getBooking(normalizedBookingId);
  } catch {
    return unavailableResult;
  }

  if (!isEligible(booking, String(customer.id), Date.now())) {
    return unavailableResult;
  }

  try {
    const result = await revealLockCode(booking.lock_code.id);

    return { code: result.code, ok: true };
  } catch (error) {
    if (error instanceof LaravelApiError && error.kind === "rate_limited") {
      return { message: getLaravelErrorMessage(error), ok: false };
    }

    return unavailableResult;
  }
}
