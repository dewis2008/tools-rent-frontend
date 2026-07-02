import type { Booking } from "@/features/bookings/api";

export type VendorBookingAction = Extract<
  Booking["status"],
  "active" | "cancelled" | "completed"
>;

export function getVendorBookingActions(
  booking: Booking,
  now: number = Date.now(),
): VendorBookingAction[] {
  if (booking.status === "pending") return ["cancelled"];

  if (booking.status === "paid") {
    const actions: VendorBookingAction[] = [];
    const start = Date.parse(booking.start_at);
    const end = Date.parse(booking.end_at);

    if (start <= now && now < end) actions.push("active");

    actions.push("cancelled");

    return actions;
  }

  if (
    booking.status === "active" &&
    Date.parse(booking.end_at) <= now
  ) {
    return ["completed"];
  }

  return [];
}
