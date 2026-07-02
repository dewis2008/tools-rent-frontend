import { StatusBadge } from "@/components/ui/status-badge";
import type { Payment } from "@/features/payments/api";
import { en } from "@/i18n/messages/en";

const labels: Record<Payment["status"], string> = {
  failed: en.payment.failed,
  paid: en.payment.paid,
  pending: en.payment.pending,
  refund_failed: en.payment.refundFailed,
  refund_pending: en.payment.refundPending,
  refunded: en.payment.refunded,
};

const tones = {
  failed: "danger",
  paid: "good",
  pending: "warning",
  refund_failed: "danger",
  refund_pending: "warning",
  refunded: "neutral",
} as const;

export function PaymentStatusBadge({ status }: { status: Payment["status"] }) {
  return <StatusBadge tone={tones[status]}>{labels[status]}</StatusBadge>;
}
