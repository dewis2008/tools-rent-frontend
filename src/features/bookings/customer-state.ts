import type { Booking } from "@/features/bookings/api";

export type CustomerBookingState =
  | Booking["status"]
  | "refund_failed"
  | "refund_pending";

export type CustomerLockCodeState =
  | NonNullable<Booking["lock_code"]>["status"]
  | "none";

export function getCustomerBookingState(
  booking: Booking,
): CustomerBookingState {
  const paymentStatus = booking.payment?.status;

  if (paymentStatus === "refund_pending" || paymentStatus === "refund_failed") {
    return paymentStatus;
  }

  if (booking.status === "cancelled") {
    return booking.status;
  }

  if (booking.status === "pending" && paymentStatus === "paid") {
    return "paid";
  }

  return booking.status;
}

export function customerPickupAddressIsAvailable(booking: Booking): boolean {
  return (
    ["paid", "active", "completed"].includes(booking.status) ||
    (booking.status === "pending" && booking.payment?.status === "paid")
  );
}

export function bookingCanCancel(
  booking: Booking,
  now: number = Date.now(),
): boolean {
  if (!["pending", "paid", "active"].includes(booking.status)) return false;

  if (booking.status === "pending") {
    const expiresAt = booking.expires_at ? Date.parse(booking.expires_at) : null;

    return (
      !booking.expires_at ||
      (expiresAt !== null && Number.isFinite(expiresAt) && expiresAt > now)
    );
  }

  if (booking.status !== "active") return true;

  const endAt = Date.parse(booking.end_at);

  return Number.isFinite(endAt) && endAt > now;
}

export function getCustomerLockCodeState(
  booking: Booking,
): CustomerLockCodeState {
  return booking.lock_code?.status ?? "none";
}
