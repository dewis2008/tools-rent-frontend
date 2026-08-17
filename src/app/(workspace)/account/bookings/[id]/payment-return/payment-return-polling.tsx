"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { PaymentReturnState } from "@/features/payments/state";

const POLL_INTERVAL_MS = 3_000;
const POLL_TIMEOUT_MS = 60_000;

export function PaymentReturnPolling({
  state,
}: {
  state: PaymentReturnState;
}) {
  const router = useRouter();

  useEffect(() => {
    if (state !== "processing") return;

    const startedAt = Date.now();
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;

    const clearSchedule = () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };

    const schedule = (delay: number) => {
      if (stopped || document.visibilityState === "hidden") return;

      const remaining = POLL_TIMEOUT_MS - (Date.now() - startedAt);
      if (remaining <= 0) return;

      timeoutId = setTimeout(() => {
        timeoutId = undefined;
        if (
          stopped ||
          document.visibilityState === "hidden" ||
          Date.now() - startedAt >= POLL_TIMEOUT_MS
        ) {
          return;
        }

        router.refresh();
        schedule(POLL_INTERVAL_MS);
      }, Math.min(delay, remaining));
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        clearSchedule();
        return;
      }

      schedule(0);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    schedule(POLL_INTERVAL_MS);

    return () => {
      stopped = true;
      clearSchedule();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [router, state]);

  return null;
}
