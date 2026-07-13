import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminDefinitionList, AdminDetailSection } from "@/components/admin/admin-detail-section";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { BookingStatusBadge } from "@/components/bookings/booking-status-badge";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { getBooking } from "@/features/bookings/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { isMissingResourceError } from "@/lib/server/laravel";

export const dynamic = "force-dynamic";

export default async function AdminBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let booking;
  try { booking = await getBooking(id); } catch (error) { if (isMissingResourceError(error)) notFound(); throw error; }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/admin/bookings"><ArrowLeft className="size-3.5" /> Bookings</Link>
      <div className="mt-5"><AdminPageHeader description={booking.tool?.title ?? `Tool #${booking.tool_id}`} eyebrow="Rental record" title={`Booking #${booking.id}`} /></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <AdminDetailSection title="Rental window"><AdminDefinitionList items={[
          { label: "Booking status", value: <BookingStatusBadge status={booking.status} /> },
          { label: "Pickup", value: formatDateTime(booking.start_at) ?? "—" },
          { label: "Return", value: formatDateTime(booking.end_at) ?? "—" },
          { label: "Payment deadline", value: formatDateTime(booking.expires_at) ?? "Not applicable" },
          { label: "Created", value: formatDateTime(booking.created_at) ?? "—" },
          { label: "Last updated", value: formatDateTime(booking.updated_at) ?? "—" },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Participants"><AdminDefinitionList items={[
          { label: "Equipment", value: booking.tool?.title ?? `Tool #${booking.tool_id}` },
          { label: "Customer", value: booking.customer?.name ?? `Customer #${booking.customer_id}` },
          { label: "Customer email", value: booking.customer?.email ?? "—" },
          { label: "Vendor", value: booking.vendor?.business_name ?? `Vendor #${booking.vendor_id}` },
          { label: "Payment", value: booking.payment ? <PaymentStatusBadge status={booking.payment.status} /> : "No payment record" },
          { label: "Lock code", value: booking.lock_code ? booking.lock_code.status : "Not generated" },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Amount breakdown"><AdminDefinitionList items={[
          { label: "Rental price", value: formatCurrency(booking.rental_price) },
          { label: "Refundable deposit", value: formatCurrency(booking.deposit_amount) },
          { label: "Platform fee", value: formatCurrency(booking.platform_fee) },
          { label: "Vendor amount", value: formatCurrency(booking.vendor_amount) },
          { label: "Total", value: formatCurrency(booking.total_amount) },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Lock code window"><AdminDefinitionList items={[
          { label: "State", value: booking.lock_code?.status ?? "Not generated" },
          { label: "Valid from", value: formatDateTime(booking.lock_code?.valid_from) ?? "—" },
          { label: "Valid until", value: formatDateTime(booking.lock_code?.valid_until) ?? "—" },
        ]} /></AdminDetailSection>
      </div>
    </main>
  );
}
