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
      className="bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] border-transparent shadow-2xs"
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

