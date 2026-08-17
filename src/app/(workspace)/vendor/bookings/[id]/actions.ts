"use server";

import { revalidatePath } from "next/cache";

import { getVendorBooking } from "@/features/bookings/queries";
import { updateBookingStatus } from "@/features/bookings/api";
import {
  getVendorBookingActions,
  type VendorBookingAction,
} from "@/features/bookings/vendor-state";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type VendorBookingActionState = {
  message?: string;
  ok?: boolean;
};

const statuses: VendorBookingAction[] = ["active", "cancelled", "completed"];

export async function transitionVendorBookingAction(
  bookingId: string,
  _state: VendorBookingActionState,
  formData: FormData,
): Promise<VendorBookingActionState> {
  const requestedStatus = formData.get("status");
  const status = statuses.find((candidate) => candidate === requestedStatus);

  if (!status) return { message: en.vendor.rentals.actionFailed, ok: false };

  const booking = await getVendorBooking(bookingId);

  if (!getVendorBookingActions(booking).includes(status)) {
    return { message: en.vendor.rentals.actionFailed, ok: false };
  }

  try {
    await updateBookingStatus(booking.id, status);
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return { message: getLaravelErrorMessage(error), ok: false };
    }

    throw error;
  }

  revalidatePath("/vendor");
  revalidatePath("/vendor/bookings");
  revalidatePath(`/vendor/bookings/${booking.id}`);

  return { message: en.vendor.rentals.actionSuccess, ok: true };
}
