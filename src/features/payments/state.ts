import type { Booking } from "@/features/bookings/api";

export type PaymentReturnState = "failed" | "paid" | "processing";

export function bookingCanCheckout(
  booking: Booking,
  now: number = Date.now(),
): boolean {
  if (booking.status !== "pending") return false;

  if (booking.expires_at && Date.parse(booking.expires_at) <= now) {
    return false;
  }

  if (!booking.payment) return true;

  return (
    booking.payment.provider === "stripe" &&
    ["failed", "pending"].includes(booking.payment.status)
  );
}

export function getPaymentReturnState(
  booking: Booking,
): PaymentReturnState {
  if (
    ["active", "completed", "paid"].includes(booking.status) ||
    booking.payment?.status === "paid"
  ) {
    return "paid";
  }

  if (
    booking.status === "cancelled" ||
    ["failed", "refund_failed", "refunded"].includes(
      booking.payment?.status ?? "",
    )
  ) {
    return "failed";
  }

  return "processing";
}
