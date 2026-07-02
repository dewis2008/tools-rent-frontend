import { StatusBadge } from "@/components/ui/status-badge";
import type { Booking } from "@/features/bookings/api";
import { en } from "@/i18n/messages/en";

const labels: Record<Booking["status"], string> = {
  active: en.booking.active,
  cancelled: en.booking.cancelled,
  completed: en.booking.completed,
  paid: en.booking.paid,
  pending: en.booking.pending,
};

const tones = {
  active: "good",
  cancelled: "danger",
  completed: "neutral",
  paid: "good",
  pending: "warning",
} as const;

export function BookingStatusBadge({ status }: { status: Booking["status"] }) {
  return <StatusBadge tone={tones[status]}>{labels[status]}</StatusBadge>;
}
