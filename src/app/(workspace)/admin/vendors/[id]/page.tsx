import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { VendorDecisionControls } from "@/app/(workspace)/admin/vendors/vendor-decision-controls";
import { AdminDefinitionList, AdminDetailSection } from "@/components/admin/admin-detail-section";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { getUser } from "@/features/users/api";
import { getVendor } from "@/features/vendors/api";
import { formatDateTime } from "@/lib/format";
import { isMissingResourceError } from "@/lib/server/laravel";

export const dynamic = "force-dynamic";

export default async function AdminVendorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let vendor;
  try {
    vendor = await getVendor(id);
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  let owner;
  try {
    owner = await getUser(vendor.user_id);
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/admin/vendors"><ArrowLeft className="size-3.5" /> Vendors</Link>
      <div className="mt-5"><AdminPageHeader actions={<VendorDecisionControls vendor={vendor} />} description={`Vendor record #${vendor.id}`} eyebrow="Partner record" title={vendor.business_name} /></div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <AdminDetailSection title="Business profile"><AdminDefinitionList items={[
          { label: "Verification", value: <AdminStatusBadge status={vendor.verification_status} /> },
          { label: "Rating", value: vendor.rating ?? "No rating yet" },
          { label: "Company code", value: vendor.company_code ?? "—" },
          { label: "VAT code", value: vendor.vat_code ?? "—" },
          { label: "Submitted", value: formatDateTime(vendor.created_at) ?? "—" },
          { label: "Last updated", value: formatDateTime(vendor.updated_at) ?? "—" },
        ]} /></AdminDetailSection>
        <AdminDetailSection title="Owner identity"><AdminDefinitionList items={[
          { label: "Name", value: owner.name },
          { label: "Email", value: owner.email },
          { label: "Phone", value: owner.phone ?? "—" },
          { label: "Email verification", value: owner.email_verified_at ? formatDateTime(owner.email_verified_at) : "Unverified" },
          { label: "Account status", value: <AdminStatusBadge status={owner.status} /> },
          { label: "Owner ID", value: vendor.user_id },
        ]} /></AdminDetailSection>
      </div>
    </main>
  );
}
