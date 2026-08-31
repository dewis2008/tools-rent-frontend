import type { Metadata } from "next";
import { CreditCard, Search, X } from "lucide-react";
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

type PaymentFilters = {
  currency?: string;
  max_amount?: string;
  min_amount?: string;
  page?: string;
  provider?: string;
  query?: string;
  status?: string;
};

const statuses: Payment["status"][] = [
  "pending",
  "paid",
  "failed",
  "refund_pending",
  "refund_failed",
  "refunded",
];

function positiveAmount(value: string | undefined) {
  if (!value?.trim()) {
    return undefined;
  }

  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<PaymentFilters>;
}) {
  const filters = await searchParams;
  const status = statuses.find((value) => value === filters.status);
  const page = Math.max(1, Number.parseInt(filters.page ?? "1", 10) || 1);
  const result = await listPayments({
    currency: filters.currency,
    maxAmount: positiveAmount(filters.max_amount),
    minAmount: positiveAmount(filters.min_amount),
    page,
    pageSize: 20,
    provider: filters.provider,
    query: filters.query,
    status,
  });
  const hasFilters = Boolean(
    filters.currency ||
      filters.max_amount ||
      filters.min_amount ||
      filters.provider ||
      filters.query ||
      status
  );

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        count={`${formatNumber(result.pagination.total)} payments`}
        description="Find provider references and audit payment state across bookings, customers, tools, and vendors."
        eyebrow="Financial Operations"
        title="Payments"
      />

      <AdminFilterBar className="sm:grid-cols-2 xl:grid-cols-[minmax(14rem,1fr)_10rem_8rem_8rem_8rem_8rem_auto_auto]">
        <label className="relative sm:col-span-2 xl:col-span-1">
          <span className="sr-only">Search payments</span>
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-gray-400" />
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.query}
            name="query"
            placeholder="Payment, provider ref, customer, tool, or vendor"
            type="search"
          />
        </label>
        <label>
          <span className="sr-only">Payment status</span>
          <select
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={status ?? ""}
            name="status"
          >
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Provider</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.provider}
            name="provider"
            placeholder="Provider"
          />
        </label>
        <label>
          <span className="sr-only">Currency</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm uppercase text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.currency}
            maxLength={3}
            name="currency"
            placeholder="EUR"
          />
        </label>
        <label>
          <span className="sr-only">Minimum amount</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.min_amount}
            min="0"
            name="min_amount"
            placeholder="Min €"
            step="0.01"
            type="number"
          />
        </label>
        <label>
          <span className="sr-only">Maximum amount</span>
          <input
            className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/50 px-3 text-sm text-gray-800 transition-all focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            defaultValue={filters.max_amount}
            min="0"
            name="max_amount"
            placeholder="Max €"
            step="0.01"
            type="number"
          />
        </label>
        <Button className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-4 shadow-2xs" type="submit">
          Apply
        </Button>
        {hasFilters ? (
          <Button
            className="h-10 rounded-lg text-gray-600 hover:bg-gray-100"
            render={<Link href="/admin/payments" />}
            variant="ghost"
          >
            <X className="size-4" /> Clear
          </Button>
        ) : null}
      </AdminFilterBar>

      <AdminTable
        emptyDescription="No payment records match these filters."
        hasItems={result.items.length > 0}
        label="Payment results"
        minWidth="72rem"
      >
        <table className="w-full border-collapse text-left">
          <thead>
            <tr>
              <th className={adminTableHeadClass}>Payment / provider</th>
              <th className={adminTableHeadClass}>Booking / equipment</th>
              <th className={adminTableHeadClass}>Customer / vendor</th>
              <th className={adminTableHeadClass}>Status</th>
              <th className={`${adminTableHeadClass} text-right`}>Amount</th>
              <th className={`${adminTableHeadClass} text-right`} aria-label="Actions">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {result.items.map((payment) => (
              <tr
                className="transition-colors hover:bg-amber-50/20"
                key={payment.id}
              >
                <td className={adminTableCellClass}>
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/20">
                      <CreditCard className="size-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 capitalize">
                        #{payment.id} · {payment.provider}
                      </p>
                      <p className="mt-0.5 max-w-48 truncate font-mono text-[11px] text-gray-400">
                        {payment.provider_payment_id ?? "No provider reference"}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {formatDateTime(payment.created_at) ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={adminTableCellClass}>
                  <p className="font-semibold text-gray-900 text-sm">
                    Booking #{payment.booking_id}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {payment.booking ? `Tool #${payment.booking.tool_id}` : "Equipment unavailable"}
                  </p>
                </td>
                <td className={adminTableCellClass}>
                  <p className="font-semibold text-gray-900 text-sm">
                    {payment.customer?.name ?? `Customer #${payment.customer_id}`}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {payment.booking ? `Vendor #${payment.booking.vendor_id}` : "Vendor unavailable"}
                  </p>
                </td>
                <td className={adminTableCellClass}>
                  <PaymentStatusBadge status={payment.status} />
                </td>
                <td className={`${adminTableCellClass} text-right font-mono text-xs`}>
                  <p className="text-sm font-bold text-gray-950">
                    {formatCurrency(payment.amount)}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-gray-400 uppercase">
                    {payment.currency}
                  </p>
                </td>
                <td className={`${adminTableCellClass} text-right`}>
                  <Button
                    className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
                    render={<Link href={`/admin/payments/${payment.id}`} />}
                    variant="outline"
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminTable>
      <AdminPagination
        filters={filters}
        pagination={result.pagination}
        pathname="/admin/payments"
      />
    </main>
  );
}

