import { BadgeCheck, Clock3 } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";
import { requireVendor } from "@/features/auth/queries";
import { en } from "@/i18n/messages/en";

export default async function VendorOnboardingPage() {
  const user = await requireVendor({ allowPending: true });

  return (
    <main className="workshop-grid grid min-h-[calc(100vh-3.25rem)] place-items-center px-4 py-10 sm:px-6 lg:min-h-screen">
      <section className="w-full max-w-2xl border border-charcoal/30 bg-bone-light">
        <div className="flex items-center justify-between border-b border-charcoal/25 bg-charcoal px-4 py-3 text-bone">
          <span className="eyebrow text-amber">{en.vendor.onboardingEyebrow}</span>
          <StatusBadge tone="warning">{user.status}</StatusBadge>
        </div>
        <div className="p-6 sm:p-9">
          <BadgeCheck className="size-7 text-forest" />
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.055em]">
            {en.vendor.onboardingTitle}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            {en.vendor.onboardingBody}
          </p>
          <div className="mt-7 flex gap-3 border border-amber/40 bg-amber/10 p-4">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-dark" />
            <p className="text-sm leading-6">{en.vendor.profilePending}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
