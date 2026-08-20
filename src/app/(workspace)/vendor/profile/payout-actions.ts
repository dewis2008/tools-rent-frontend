"use server";

import { createVendorPayoutOnboardingLink } from "@/features/vendors/api";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export async function startVendorPayoutOnboardingAction(): Promise<
  | { message: string; ok: false }
  | { ok: true; url: string }
> {
  try {
    return { ok: true, url: await createVendorPayoutOnboardingLink() };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return { message: getLaravelErrorMessage(error), ok: false };
    }

    throw error;
  }
}
