"use server";

import { getCustomerBooking } from "@/features/bookings/queries";
import {
  createPayment,
  createStripePaymentIntent,
  type Payment,
} from "@/features/payments/api";
import { bookingCanCheckout } from "@/features/payments/state";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type CheckoutPreparation =
  | { ok: true; clientSecret: string; paymentId: string }
  | { ok: false; message: string };

export async function prepareCheckoutAction(
  bookingId: string,
): Promise<CheckoutPreparation> {
  let booking = await getCustomerBooking(bookingId);

  if (!bookingCanCheckout(booking)) {
    return { message: en.checkout.unavailable, ok: false };
  }

  let payment: Payment | null | undefined = booking.payment;

  if (!payment) {
    try {
      payment = await createPayment(booking.id);
    } catch (error) {
      if (!(error instanceof LaravelApiError) || error.status !== 422) {
        return {
          message:
            error instanceof LaravelApiError
              ? getLaravelErrorMessage(error)
              : en.auth.unavailable,
          ok: false,
        };
      }

      booking = await getCustomerBooking(booking.id);
      payment = booking.payment;

      if (!payment) {
        return { message: getLaravelErrorMessage(error), ok: false };
      }
    }
  }

  if (payment.provider !== "stripe") {
    return { message: en.checkout.unavailable, ok: false };
  }

  if (payment.status !== "pending" && payment.status !== "failed") {
    return { message: en.checkout.unavailable, ok: false };
  }

  try {
    const result = await createStripePaymentIntent(payment.id);

    return {
      clientSecret: result.client_secret,
      ok: true,
      paymentId: result.payment.id,
    };
  } catch (error) {
    return {
      message:
        error instanceof LaravelApiError
          ? getLaravelErrorMessage(error)
          : en.auth.unavailable,
      ok: false,
    };
  }
}
