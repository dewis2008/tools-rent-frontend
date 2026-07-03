import { redirect } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, Clock3, PencilLine } from "lucide-react";

import { VendorProfileForm } from "@/app/(workspace)/vendor/onboarding/vendor-profile-form";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { requireVendor } from "@/features/auth/queries";
import { getMyVendorProfile } from "@/features/vendors/api";
import { isMissingResourceError } from "@/lib/server/laravel";
import { en } from "@/i18n/messages/en";

export default async function VendorOnboardingPage() {
  const user = await requireVendor({ allowPending: true });

  let vendorProfile;

  try {
    vendorProfile = await getMyVendorProfile();
  } catch (error) {
    if (isMissingResourceError(error)) {
      vendorProfile = null;
    } else {
      throw error;
    }
  }

  if (vendorProfile && vendorProfile.verification_status === "approved") {
    redirect("/vendor");
  }

  if (vendorProfile && vendorProfile.verification_status === "rejected") {
    return (
      <main className="workshop-grid grid min-h-[calc(100vh-3.25rem)] place-items-center px-4 py-10 sm:px-6 lg:min-h-screen">
        <section className="w-full max-w-2xl border border-charcoal/30 bg-bone-light">
          <div className="flex items-center justify-between border-b border-charcoal/25 bg-charcoal px-4 py-3 text-bone">
            <span className="eyebrow text-amber">{en.vendor.onboardingEyebrow}</span>
            <StatusBadge tone="danger">{en.vendor.rejected}</StatusBadge>
          </div>
          <div className="p-6 sm:p-9">
            <h1 className="text-4xl font-semibold tracking-[-0.055em]">
              {en.vendor.rejectedTitle}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
              {en.vendor.rejectedBody}
            </p>
          </div>
        </section>
      </main>
    );
  }

  if (vendorProfile) {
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
              <div className="text-sm leading-6">
                <p>{en.vendor.profilePending}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {en.vendor.approvalRevokesToken}
                </p>
              </div>
            </div>
            <div className="mt-6">
              <Button
                render={<Link href="/vendor/profile" />}
                variant="outline"
              >
                <PencilLine data-icon="inline-start" /> {en.vendor.profile.editTitle}
              </Button>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="workshop-grid grid min-h-[calc(100vh-3.25rem)] place-items-center px-4 py-10 sm:px-6 lg:min-h-screen">
      <section className="w-full max-w-2xl border border-charcoal/30 bg-bone-light">
        <div className="flex items-center justify-between border-b border-charcoal/25 bg-charcoal px-4 py-3 text-bone">
          <span className="eyebrow text-amber">{en.vendor.onboardingEyebrow}</span>
          <StatusBadge tone="warning">{user.status}</StatusBadge>
        </div>
        <div className="p-6 sm:p-9">
          <h1 className="text-4xl font-semibold tracking-[-0.055em]">
            {en.vendor.profileFormTitle}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
            {en.vendor.profileFormBody}
          </p>
          <VendorProfileForm />
        </div>
      </section>
    </main>
  );
}
