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
  try {
    booking = await getBooking(id);
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div>
        <Link
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
          href="/admin/bookings"
        >
          <ArrowLeft className="size-3.5" /> Back to Bookings
        </Link>
      </div>
      <div className="mt-4">
        <AdminPageHeader
          description={booking.tool?.title ?? `Tool #${booking.tool_id}`}
          eyebrow="Rental Record"
          title={`Booking #${booking.id}`}
        />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <AdminDetailSection title="Rental schedule">
          <AdminDefinitionList
            items={[
              { label: "Booking status", value: <BookingStatusBadge status={booking.status} /> },
              { label: "Pickup date & time", value: formatDateTime(booking.start_at) ?? "—" },
              { label: "Return date & time", value: formatDateTime(booking.end_at) ?? "—" },
              { label: "Payment deadline", value: formatDateTime(booking.expires_at) ?? "Not applicable" },
              { label: "Booking created", value: formatDateTime(booking.created_at) ?? "—" },
              { label: "Last updated", value: formatDateTime(booking.updated_at) ?? "—" },
            ]}
          />
        </AdminDetailSection>
        <AdminDetailSection title="Participants & equipment">
          <AdminDefinitionList
            items={[
              { label: "Equipment title", value: <span className="font-semibold text-gray-900">{booking.tool?.title ?? `Tool #${booking.tool_id}`}</span> },
              { label: "Customer name", value: booking.customer?.name ?? `Customer #${booking.customer_id}` },
              { label: "Customer email", value: booking.customer?.email ?? "—" },
              { label: "Vendor business", value: booking.vendor?.business_name ?? `Vendor #${booking.vendor_id}` },
              { label: "Payment status", value: booking.payment ? <PaymentStatusBadge status={booking.payment.status} /> : "No payment record" },
              { label: "Smart Lock status", value: booking.lock_code ? <span className="capitalize font-mono text-xs font-semibold text-gray-700">{booking.lock_code.status}</span> : "Not generated" },
            ]}
          />
        </AdminDetailSection>
        <AdminDetailSection title="Amount breakdown">
          <AdminDefinitionList
            items={[
              { label: "Rental price", value: formatCurrency(booking.rental_price) },
              { label: "Refundable deposit", value: formatCurrency(booking.deposit_amount) },
              { label: "Platform fee", value: formatCurrency(booking.platform_fee) },
              { label: "Vendor payout amount", value: formatCurrency(booking.vendor_amount) },
              { label: "Total paid by customer", value: <span className="text-base font-bold text-gray-950">{formatCurrency(booking.total_amount)}</span> },
            ]}
          />
        </AdminDetailSection>
        <AdminDetailSection title="Lock access window">
          <AdminDefinitionList
            items={[
              { label: "Access state", value: booking.lock_code?.status ?? "Not generated" },
              { label: "Valid from", value: formatDateTime(booking.lock_code?.valid_from) ?? "—" },
              { label: "Valid until", value: formatDateTime(booking.lock_code?.valid_until) ?? "—" },
            ]}
          />
        </AdminDetailSection>
      </div>
    </main>
  );
}

