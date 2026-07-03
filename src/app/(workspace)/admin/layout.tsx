import { AdminShell } from "@/components/layout/admin-shell";
import { requireAdmin } from "@/features/auth/queries";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireAdmin("/admin");

  return <AdminShell userName={user.name}>{children}</AdminShell>;
}
