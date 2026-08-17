"use server";

import { redirect } from "next/navigation";

import { requireCustomer } from "@/features/auth/queries";
import { createBooking } from "@/features/bookings/api";
import { bookingRequestSchema, type BookingRequestInput } from "@/features/bookings/schema";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type CreateBookingState = {
  fieldErrors?: Partial<Record<keyof BookingRequestInput, string>>;
  message?: string;
};

export async function createBookingAction(
  _state: CreateBookingState,
  formData: FormData,
): Promise<CreateBookingState> {
  await requireCustomer("/account/bookings/new");

  const parsed = bookingRequestSchema.safeParse({
    end_at: formData.get("end_at"),
    start_at: formData.get("start_at"),
    tool_id: formData.get("tool_id"),
  });

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      fieldErrors: {
        end_at: errors.end_at?.[0],
        start_at: errors.start_at?.[0],
        tool_id: errors.tool_id?.[0],
      },
      message: en.auth.invalidForm,
    };
  }

  let booking;

  try {
    booking = await createBooking(parsed.data);
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        fieldErrors: {
          end_at: error.validationErrors?.end_at?.[0],
          start_at: error.validationErrors?.start_at?.[0],
          tool_id: error.validationErrors?.tool_id?.[0],
        },
        message: getLaravelErrorMessage(error),
      };
    }

    throw error;
  }

  redirect(`/account/bookings/${booking.id}`);
}
