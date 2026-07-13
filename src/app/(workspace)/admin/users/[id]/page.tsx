import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { UserEditor } from "@/app/(workspace)/admin/users/[id]/user-editor";
import { AdminDefinitionList, AdminDetailSection } from "@/components/admin/admin-detail-section";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatusBadge } from "@/components/admin/admin-status-badge";
import { getUser } from "@/features/users/api";
import { isMissingResourceError } from "@/lib/server/laravel";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let user;
  try {
    user = await getUser(id);
  } catch (error) {
    if (isMissingResourceError(error)) notFound();
    throw error;
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <Link className="eyebrow inline-flex items-center gap-1.5 text-muted-foreground hover:text-charcoal" href="/admin/users"><ArrowLeft className="size-3.5" /> Users</Link>
      <div className="mt-5"><AdminPageHeader description={user.email} eyebrow="Account record" title={user.name} /></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <AdminDetailSection title="Edit user"><UserEditor user={user} /></AdminDetailSection>
        <div className="space-y-5">
          <AdminDetailSection title="Account metadata">
            <AdminDefinitionList items={[
              { label: "Role", value: user.role },
              { label: "Account state", value: <AdminStatusBadge status={user.status} /> },
              { label: "Email verified", value: user.email_verified_at ? formatDateTime(user.email_verified_at) : "No" },
              { label: "Created", value: formatDateTime(user.created_at) ?? "—" },
              { label: "Updated", value: formatDateTime(user.updated_at) ?? "—" },
              { label: "Record ID", value: user.id },
            ]} />
          </AdminDetailSection>
        </div>
      </div>
    </main>
  );
}
