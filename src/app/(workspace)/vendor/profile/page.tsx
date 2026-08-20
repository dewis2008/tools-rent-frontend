import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { redirect } from "next/navigation";

import { AccountProfileForm } from "@/components/account/account-profile-form";
import { requireVendor } from "@/features/auth/queries";
import { getMyVendorPayoutStatus, getMyVendorProfile, type VendorPayoutStatus } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";

import { VendorProfileEditForm } from "./vendor-profile-edit-form";
import { VendorPayoutSettings } from "./vendor-payout-settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: en.vendor.profile.settingsTitle };

export default async function VendorProfilePage() {
  const user = await requireVendor({ allowPending: true });
  const vendor = await getMyVendorProfile();

  if (!vendor) {
    redirect("/vendor/onboarding");
  }

  let payoutStatus: VendorPayoutStatus | null = null;
  try {
    payoutStatus = await getMyVendorPayoutStatus();
  } catch {
    payoutStatus = null;
  }

  const banner =
    vendor.verification_status === "approved"
      ? {
          className: "border-forest/35 bg-forest/8 text-forest",
          text: en.vendor.profile.approvedBanner,
        }
      : {
          className: "border-amber/45 bg-amber/10 text-charcoal",
          text: en.vendor.profile.pendingBanner,
        };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="border-b border-charcoal/25 pb-5">
        <p className="eyebrow text-forest">{en.vendor.profile.settingsEyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {en.vendor.profile.settingsTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {en.vendor.profile.settingsBody}
        </p>
      </header>

      <div className="mt-6 max-w-xl space-y-10">
        <section aria-labelledby="account-profile-heading">
          <p className="eyebrow text-forest">{en.vendor.profile.settingsEyebrow}</p>
          <h2 className="mt-2 text-xl font-semibold" id="account-profile-heading">
            {en.vendor.profile.accountIdentityTitle}
          </h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {en.vendor.profile.accountIdentityBody}
          </p>
          <div className="mt-5">
            <AccountProfileForm user={user} />
          </div>
        </section>

        <section
          aria-labelledby="business-profile-heading"
          className="border-t border-charcoal/20 pt-8"
        >
          <h2 className="text-xl font-semibold" id="business-profile-heading">
            {en.vendor.profile.businessTitle}
          </h2>

          {vendor.verification_status === "rejected" ? (
            <div
              className="mt-5 flex items-start gap-3 border border-destructive/35 bg-destructive/8 p-5"
              role="status"
            >
              <KeyRound className="mt-0.5 size-5 shrink-0 text-destructive" />
              <div className="space-y-2 text-sm leading-6 text-muted-foreground">
                <p className="font-semibold text-charcoal">
                  {en.vendor.profile.rejectedBanner}
                </p>
                <p>{en.vendor.rejectedBody}</p>
              </div>
            </div>
          ) : (
            <>
              <p
                className={`mt-5 border p-4 text-xs leading-5 ${banner.className}`}
                role="status"
              >
                {banner.text}
              </p>
              <div className="mt-5">
                <VendorProfileEditForm vendor={vendor} />
              </div>
            </>
          )}
        </section>

        <VendorPayoutSettings status={payoutStatus} />
      </div>
    </main>
  );
}
