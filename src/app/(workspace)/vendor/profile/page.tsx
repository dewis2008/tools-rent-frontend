import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { redirect } from "next/navigation";

import { requireVendor } from "@/features/auth/queries";
import { getMyVendorProfile } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";

import { VendorProfileEditForm } from "./vendor-profile-edit-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: en.vendor.profile.editTitle };

export default async function VendorProfilePage() {
  await requireVendor({ allowPending: true });
  const vendor = await getMyVendorProfile();

  if (!vendor) {
    redirect("/vendor/onboarding");
  }

  if (vendor.verification_status === "rejected") {
    return (
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <header className="border-b border-charcoal/25 pb-5">
          <p className="eyebrow text-forest">{en.vendor.profile.editEyebrow}</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
            {en.vendor.rejectedTitle}
          </h1>
        </header>
        <section
          className="mt-6 flex items-start gap-3 border border-destructive/35 bg-destructive/8 p-5"
          role="status"
        >
          <KeyRound className="mt-0.5 size-5 shrink-0 text-destructive" />
          <div className="space-y-2 text-sm leading-6 text-muted-foreground">
            <p className="font-semibold text-charcoal">
              {en.vendor.profile.rejectedBanner}
            </p>
            <p>{en.vendor.rejectedBody}</p>
          </div>
        </section>
      </main>
    );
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
        <p className="eyebrow text-forest">{en.vendor.profile.editEyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {en.vendor.profile.editTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {en.vendor.profile.editBody}
        </p>
      </header>

      <p
        className={`mt-5 border p-4 text-xs leading-5 ${banner.className}`}
        role="status"
      >
        {banner.text}
      </p>

      <div className="mt-6 max-w-xl">
        <VendorProfileEditForm vendor={vendor} />
      </div>
    </main>
  );
}
