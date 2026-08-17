"use client";

import { useState } from "react";

import { cancelBookingAction, type CancelBookingActionState } from "@/app/(workspace)/account/bookings/[id]/actions";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { en } from "@/i18n/messages/en";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [state, setState] = useState<CancelBookingActionState | null>(null);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs leading-5 text-muted-foreground">
        {en.booking.cancelDescription}
      </p>
      <ConfirmButton
        className="h-10 w-full"
        confirmLabel={en.booking.confirmCancel}
        confirmPendingLabel={en.booking.cancelling}
        onConfirm={async () => {
          setState(await cancelBookingAction(bookingId));
        }}
      >
        {en.booking.cancel}
      </ConfirmButton>
      {state ? (
        <p
          className={
            state.ok
              ? "border border-forest/30 bg-forest/8 p-3 text-xs text-forest"
              : "border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive"
          }
          role={state.ok ? "status" : "alert"}
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
