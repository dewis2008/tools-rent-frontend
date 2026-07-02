"use client";

import { Ban, CheckCheck, PackageCheck } from "lucide-react";
import { useActionState } from "react";

import {
  transitionVendorBookingAction,
  type VendorBookingActionState,
} from "@/app/(workspace)/vendor/bookings/[id]/actions";
import { Button } from "@/components/ui/button";
import type { VendorBookingAction } from "@/features/bookings/vendor-state";
import { en } from "@/i18n/messages/en";

const initialState: VendorBookingActionState = {};

const actionContent = {
  active: {
    help: en.vendor.rentals.activeHelp,
    icon: PackageCheck,
    label: en.vendor.rentals.handover,
    variant: "default",
  },
  cancelled: {
    help: en.vendor.rentals.cancelHelp,
    icon: Ban,
    label: en.vendor.rentals.cancel,
    variant: "destructive",
  },
  completed: {
    help: en.vendor.rentals.completeHelp,
    icon: CheckCheck,
    label: en.vendor.rentals.complete,
    variant: "secondary",
  },
} as const;

export function BookingActions({
  actions,
  bookingId,
}: {
  actions: VendorBookingAction[];
  bookingId: string;
}) {
  const action = transitionVendorBookingAction.bind(null, bookingId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  if (actions.length === 0) return null;

  return (
    <section className="border border-charcoal/25 bg-bone-light">
      <div className="border-b border-charcoal/20 bg-charcoal px-4 py-3 text-bone">
        <h2 className="text-sm font-semibold">{en.vendor.rentals.update}</h2>
      </div>
      <form action={formAction} className="space-y-3 p-4">
        {actions.map((status) => {
          const content = actionContent[status];
          const Icon = content.icon;

          return (
            <div className="border-b border-charcoal/15 pb-3 last:border-b-0 last:pb-0" key={status}>
              <Button
                className="w-full"
                disabled={isPending}
                name="status"
                type="submit"
                value={status}
                variant={content.variant}
              >
                <Icon data-icon="inline-start" />
                {isPending ? en.vendor.rentals.updating : content.label}
              </Button>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {content.help}
              </p>
            </div>
          );
        })}
        {state.message ? (
          <p
            className={
              state.ok
                ? "border border-forest/30 bg-forest/8 p-3 text-xs text-forest"
                : "border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive"
            }
            role="status"
          >
            {state.message}
          </p>
        ) : null}
      </form>
    </section>
  );
}
