import { WorkspaceShell } from "@/components/layout/workspace-shell";
import { requireVendor } from "@/features/auth/queries";

export const dynamic = "force-dynamic";

export default async function VendorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireVendor({ allowPending: true });

  return <WorkspaceShell userName={user.name}>{children}</WorkspaceShell>;
}
