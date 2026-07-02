import { AccountShell } from "@/components/layout/account-shell";
import { requireCustomer } from "@/features/auth/queries";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await requireCustomer();

  return <AccountShell userName={user.name}>{children}</AccountShell>;
}
