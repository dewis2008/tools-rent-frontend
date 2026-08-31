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
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div>
        <Link
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition-colors"
          href="/admin/users"
        >
          <ArrowLeft className="size-3.5" /> Back to Users
        </Link>
      </div>
      <div className="mt-4">
        <AdminPageHeader
          description={user.email}
          eyebrow="Account Record"
          title={user.name}
        />
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <AdminDetailSection title="Edit user details">
          <UserEditor user={user} />
        </AdminDetailSection>
        <div className="space-y-6">
          <AdminDetailSection title="Account metadata">
            <AdminDefinitionList
              items={[
                { label: "Role", value: <span className="capitalize font-bold text-gray-900">{user.role}</span> },
                { label: "Account state", value: <AdminStatusBadge status={user.status} /> },
                {
                  label: "Email verified",
                  value: user.email_verified_at ? (
                    <span className="text-emerald-700 font-semibold">{formatDateTime(user.email_verified_at)}</span>
                  ) : (
                    <span className="text-gray-400">Unverified</span>
                  ),
                },
                { label: "Phone", value: user.phone ?? "Not provided" },
                { label: "Created", value: formatDateTime(user.created_at) ?? "—" },
                { label: "Updated", value: formatDateTime(user.updated_at) ?? "—" },
                { label: "Record ID", value: <span className="font-mono text-xs text-gray-500">#{user.id}</span> },
              ]}
            />
          </AdminDetailSection>
        </div>
      </div>
    </main>
  );
}

