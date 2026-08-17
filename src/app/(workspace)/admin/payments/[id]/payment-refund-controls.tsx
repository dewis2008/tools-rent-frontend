"use client";

import { retryRefundAction } from "@/app/(workspace)/admin/payments/[id]/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";

export function PaymentRefundControls({
  bookingId,
  paymentId,
}: {
  bookingId: string;
  paymentId: string;
}) {
  return (
    <AdminConfirmButton
      consequence="Stripe will be asked to retry this failed refund."
      confirmLabel="Retry refund"
      onConfirm={() => retryRefundAction(paymentId, bookingId)}
      target={`Payment #${paymentId}`}
      variant="default"
    >
      Retry refund
    </AdminConfirmButton>
  );
}
