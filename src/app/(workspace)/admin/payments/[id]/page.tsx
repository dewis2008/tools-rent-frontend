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
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/admin/payments"><ArrowLeft className="size-3.5" /> Payments</Link>
      <div className="mt-5"><AdminPageHeader actions={payment.status === "refund_failed" ? <PaymentRefundControls bookingId={payment.booking_id} paymentId={payment.id} /> : undefined} description={`Booking #${payment.booking_id} · ${payment.provider}`} eyebrow="Payment record" title={`Payment #${payment.id}`} /></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <AdminDetailSection title="Provider status"><AdminDefinitionList items={[
          { label: "Payment status", value: <PaymentStatusBadge status={payment.status} /> },
          { label: "Provider", value: payment.provider },
          { label: "Provider payment reference", value: payment.provider_payment_id ?? "—" },
          { label: "Provider refund reference", value: payment.provider_refund_id ?? "—" },
          { label: "Refund attempts", value: payment.refund_attempts },
          { label: "Paid at", value: formatDateTime(payment.paid_at) ?? "Not paid" },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Financial record"><AdminDefinitionList items={[
          { label: "Amount", value: formatCurrency(payment.amount) },
          { label: "Currency", value: payment.currency },
          { label: "Created", value: formatDateTime(payment.created_at) ?? "—" },
          { label: "Last updated", value: formatDateTime(payment.updated_at) ?? "—" },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Linked booking"><AdminDefinitionList items={[
          { label: "Booking", value: `#${booking.id}` },
          { label: "Booking state", value: <BookingStatusBadge status={booking.status} /> },
          { label: "Equipment", value: booking.tool?.title ?? `Tool #${booking.tool_id}` },
          { label: "Rental window", value: `${formatDateTime(booking.start_at) ?? "—"} → ${formatDateTime(booking.end_at) ?? "—"}` },
          { label: "Booking total", value: formatCurrency(booking.total_amount) },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Participants"><AdminDefinitionList items={[
          { label: "Customer", value: payment.customer?.name ?? `Customer #${payment.customer_id}` },
          { label: "Customer email", value: payment.customer?.email ?? "—" },
          { label: "Vendor", value: booking.vendor?.business_name ?? `Vendor #${booking.vendor_id}` },
        ]} /></AdminDetailSection>
      </div>
    </main>
  );
}
