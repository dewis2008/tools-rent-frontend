import type { Metadata } from "next";
import { Search, X } from "lucide-react";
import Link from "next/link";

import { AdminFilterBar } from "@/components/admin/admin-filter-bar";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/admin-pagination";
import { AdminTable, adminTableCellClass, adminTableHeadClass } from "@/components/admin/admin-table";
import { PaymentStatusBadge } from "@/components/payments/payment-status-badge";
import { Button } from "@/components/ui/button";
import type { Payment } from "@/features/payments/api";
import { listPayments } from "@/features/payments/api";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payments | Platform administration" };

type PaymentFilters = { currency?: string; max_amount?: string; min_amount?: string; page?: string; provider?: string; query?: string; status?: string };
const statuses: Payment["status"][] = ["pending", "paid", "failed", "refund_pending", "refund_failed", "refunded"];

function positiveAmount(value: string | undefined) {
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

export default async function AdminPaymentsPage({ searchParams }: { searchParams: Promise<PaymentFilters> }) {
  const filters = await searchParams;
  const status = statuses.find((value) => value === filters.status);
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await listPayments({ currency: filters.currency, maxAmount: positiveAmount(filters.max_amount), minAmount: positiveAmount(filters.min_amount), page, pageSize: 20, provider: filters.provider, query: filters.query, status });
  const hasFilters = Boolean(filters.currency || filters.max_amount || filters.min_amount || filters.provider || filters.query || status);

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <AdminPageHeader count={`${formatNumber(result.pagination.total)} payments`} description="Find provider references and audit payment state across bookings, customers, tools, and vendors." eyebrow="Financial operations" title="Payments" />
      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_10rem_8rem_8rem_8rem_8rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1"><span className="sr-only">Search payments</span><Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" /><input className="h-9 w-full border border-charcoal/25 bg-bone pr-3 pl-8 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.query} name="query" placeholder="Payment, provider ref, customer, tool, or vendor" type="search" /></label>
        <label><span className="sr-only">Payment status</span><select className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={status ?? ""} name="status"><option value="">All statuses</option>{statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label>
        <label><span className="sr-only">Provider</span><input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.provider} name="provider" placeholder="Provider" /></label>
        <label><span className="sr-only">Currency</span><input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm uppercase outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.currency} maxLength={3} name="currency" placeholder="EUR" /></label>
        <label><span className="sr-only">Minimum amount</span><input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.min_amount} min="0" name="min_amount" placeholder="Min €" step="0.01" type="number" /></label>
        <label><span className="sr-only">Maximum amount</span><input className="h-9 w-full border border-charcoal/25 bg-bone px-2 text-sm outline-none focus:border-charcoal focus:ring-2 focus:ring-amber/35" defaultValue={filters.max_amount} min="0" name="max_amount" placeholder="Max €" step="0.01" type="number" /></label>
        <Button className="h-9" type="submit">Apply</Button>
        {hasFilters ? <Button className="h-9" render={<Link href="/admin/payments" />} variant="ghost"><X /> Clear</Button> : null}
      </AdminFilterBar>
      <AdminTable emptyDescription="No payment records match these filters." hasItems={result.items.length > 0} label="Payment results" minWidth="72rem">
        <table className="w-full border-collapse text-left"><thead><tr className="border-b border-charcoal/25 bg-charcoal/[0.045]"><th className={adminTableHeadClass}>Payment / provider</th><th className={adminTableHeadClass}>Booking / equipment</th><th className={adminTableHeadClass}>Customer / vendor</th><th className={adminTableHeadClass}>Status</th><th className={`${adminTableHeadClass} text-right`}>Amount</th><th aria-label="Actions" /></tr></thead>
          <tbody>{result.items.map((payment) => <tr className="border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]" key={payment.id}>
            <td className={adminTableCellClass}><p className="text-sm font-semibold">#{payment.id} · {payment.provider}</p><p className="mt-1 max-w-48 truncate font-mono text-[10px] text-muted-foreground">{payment.provider_payment_id ?? "No provider reference"}</p><p className="mt-1 text-xs text-muted-foreground">{formatDateTime(payment.created_at) ?? "—"}</p></td>
            <td className={adminTableCellClass}><p className="text-sm">Booking #{payment.booking_id}</p><p className="mt-1 text-xs text-muted-foreground">{payment.tool?.title ?? (payment.booking ? `Tool #${payment.booking.tool_id}` : "Equipment unavailable")}</p></td>
            <td className={adminTableCellClass}><p className="text-sm">{payment.customer?.name ?? `Customer #${payment.customer_id}`}</p><p className="mt-1 text-xs text-muted-foreground">{payment.vendor?.business_name ?? (payment.booking ? `Vendor #${payment.booking.vendor_id}` : "Vendor unavailable")}</p></td>
            <td className={adminTableCellClass}><PaymentStatusBadge status={payment.status} /></td>
            <td className={`${adminTableCellClass} text-right font-mono text-sm font-semibold`}>{formatCurrency(payment.amount)}<p className="mt-1 text-[10px] text-muted-foreground">{payment.currency}</p></td>
            <td className={`${adminTableCellClass} text-right`}><Button render={<Link href={`/admin/payments/${payment.id}`} />} variant="outline">View</Button></td>
          </tr>)}</tbody>
        </table>
      </AdminTable>
      <AdminPagination filters={filters} pagination={result.pagination} pathname="/admin/payments" />
    </main>
  );
}
