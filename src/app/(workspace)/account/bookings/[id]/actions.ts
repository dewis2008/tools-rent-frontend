"use server";

import { revalidatePath } from "next/cache";

import { requireCustomer } from "@/features/auth/queries";
import { getBooking, updateBookingStatus } from "@/features/bookings/api";
import { bookingCanCancel } from "@/features/bookings/customer-state";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type CancelBookingActionState = { message: string; ok: boolean };

function revalidateBooking(bookingId: string): void {
  revalidatePath("/account");
  revalidatePath("/account/bookings");
  revalidatePath(`/account/bookings/${bookingId}`);
}

function unavailable(): CancelBookingActionState {
  return { message: en.booking.cancelUnavailable, ok: false };
}

async function reloadCancelledBooking(
  bookingId: string,
  customerId: string,
): Promise<CancelBookingActionState | null> {
  const current = await getBooking(bookingId);

  if (
    String(current.customer_id) === customerId &&
    current.status === "cancelled"
  ) {
    revalidateBooking(bookingId);
    return { message: en.booking.cancelSuccess, ok: true };
  }

  return null;
}

export async function cancelBookingAction(
  bookingId: string,
): Promise<CancelBookingActionState> {
  const customer = await requireCustomer(`/account/bookings/${bookingId}`);
  let booking;

  try {
    booking = await getBooking(bookingId);
  } catch (error) {
    if (error instanceof LaravelApiError) return unavailable();
    throw error;
  }

  if (String(booking.customer_id) !== String(customer.id)) return unavailable();

  if (booking.status === "cancelled") {
    revalidateBooking(bookingId);
    return { message: en.booking.cancelSuccess, ok: true };
  }

  if (!bookingCanCancel(booking)) {
    return unavailable();
  }

  try {
    await updateBookingStatus(bookingId, "cancelled");
  } catch (error) {
    if (!(error instanceof LaravelApiError)) throw error;

    if (error.kind === "conflict" || error.kind === "validation") {
      try {
        const resolved = await reloadCancelledBooking(
          bookingId,
          String(customer.id),
        );
        if (resolved) return resolved;
      } catch (reloadError) {
        if (reloadError instanceof LaravelApiError) return unavailable();
        throw reloadError;
      }
    }

    return { message: getLaravelErrorMessage(error), ok: false };
  }

  revalidateBooking(bookingId);
  return { message: en.booking.cancelSuccess, ok: true };
}
