"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import type { VendorPayoutStatus } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";

import { startVendorPayoutOnboardingAction } from "./payout-actions";

export function VendorPayoutSettings({ status }: { status: VendorPayoutStatus | null }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const copy = en.vendor.profile.payouts;
  const ready = status?.ready_for_payouts === true;

  function connectAccount() {
    setError(null);
    startTransition(async () => {
      const result = await startVendorPayoutOnboardingAction();

      if (!result.ok) {
        setError(result.message);
        return;
      }

      window.location.assign(result.url);
    });
  }

  return (
    <section aria-labelledby="vendor-payouts-heading" className="border-t border-charcoal/20 pt-8">
      <h2 className="text-xl font-semibold" id="vendor-payouts-heading">{copy.title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {ready ? copy.readyBody : copy.setupBody}
      </p>
      <div className={`mt-4 border p-4 text-xs leading-5 ${ready ? "border-forest/35 bg-forest/8 text-forest" : "border-amber/45 bg-amber/10 text-charcoal"}`} role="status">
        {ready ? copy.ready : copy.notReady}
      </div>
      {!ready ? (
        <Button className="mt-4" disabled={isPending} onClick={connectAccount} type="button">
          {isPending ? copy.connecting : copy.connect}
        </Button>
      ) : null}
      {error ? <p className="mt-3 text-xs text-destructive" role="alert">{error}</p> : null}
    </section>
  );
}
