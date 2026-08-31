import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PaymentRefundControls } from "@/app/(workspace)/admin/payments/[id]/payment-refund-controls";
import { AdminDefinitionList, AdminDetailSection } from "@/components/admin/admin-detail-section";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { getBooking } from "@/features/bookings/api";
import { getPayment } from "@/features/payments/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { isMissingResourceError } from "@/lib/server/laravel";

export const dynamic = "force-dynamic";

export default async function AdminPaymentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let payment;
  try {
    payment = await getPayment(id);
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  let booking;
  try {
    booking = await getBooking(payment.booking_id);
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div>
        <Link
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
          href="/admin/payments"
        >
          <ArrowLeft className="size-3.5" /> Back to Payments
        </Link>
      </div>
      <div className="mt-4">
        <AdminPageHeader
          actions={
            payment.status === "refund_failed" ? (
              <PaymentRefundControls
                bookingId={payment.booking_id}
                paymentId={payment.id}
              />
            ) : undefined
          }
          description={`Booking #${payment.booking_id} · ${payment.provider}`}
          eyebrow="Payment Record"
          title={`Payment #${payment.id}`}
        />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AdminDetailSection title="Provider transaction status">
          <AdminDefinitionList
            items={[
              { label: "Payment status", value: <PaymentStatusBadge status={payment.status} /> },
              { label: "Payment provider", value: <span className="capitalize font-semibold text-gray-900">{payment.provider}</span> },
              { label: "Provider payment ID", value: <span className="font-mono text-xs text-gray-600">{payment.provider_payment_id ?? "—"}</span> },
              { label: "Provider refund ID", value: <span className="font-mono text-xs text-gray-600">{payment.provider_refund_id ?? "—"}</span> },
              { label: "Refund retry count", value: payment.refund_attempts },
              { label: "Paid timestamp", value: payment.paid_at ? formatDateTime(payment.paid_at) : "Not paid" },
            ]}
          />
        </AdminDetailSection>
        <AdminDetailSection title="Financial record">
          <AdminDefinitionList
            items={[
              { label: "Transaction amount", value: <span className="text-base font-bold text-gray-950">{formatCurrency(payment.amount)}</span> },
              { label: "Currency code", value: <span className="font-mono text-xs uppercase font-bold text-gray-700">{payment.currency}</span> },
              { label: "Created at", value: formatDateTime(payment.created_at) ?? "—" },
              { label: "Last updated", value: formatDateTime(payment.updated_at) ?? "—" },
            ]}
          />
        </AdminDetailSection>
        <AdminDetailSection title="Linked booking details">
          <AdminDefinitionList
            items={[
              { label: "Booking ID", value: <span className="font-mono text-xs text-gray-600">#{booking.id}</span> },
              { label: "Booking state", value: <BookingStatusBadge status={booking.status} /> },
              { label: "Equipment", value: booking.tool?.title ?? `Tool #${booking.tool_id}` },
              { label: "Rental window", value: `${formatDateTime(booking.start_at) ?? "—"} → ${formatDateTime(booking.end_at) ?? "—"}` },
              { label: "Booking total", value: <span className="font-bold text-gray-900">{formatCurrency(booking.total_amount)}</span> },
            ]}
          />
        </AdminDetailSection>
        <AdminDetailSection title="Participants">
          <AdminDefinitionList
            items={[
              { label: "Customer name", value: payment.customer?.name ?? `Customer #${payment.customer_id}` },
              { label: "Customer email", value: payment.customer?.email ?? "—" },
              { label: "Vendor business", value: booking.vendor?.business_name ?? `Vendor #${booking.vendor_id}` },
            ]}
          />
        </AdminDetailSection>
      </div>
    </main>
  );
}

