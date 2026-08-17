"use server";

import { createVendor } from "@/features/vendors/api";
import {
  vendorProfileSchema,
  type VendorProfileInput,
} from "@/features/vendors/schema";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type VendorOnboardingActionResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<
        Record<keyof VendorProfileInput | "user_id", string>
      >;
    };

export async function submitVendorProfileAction(
  input: VendorProfileInput,
): Promise<VendorOnboardingActionResult> {
  const parsed = vendorProfileSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: en.auth.invalidForm,
      fieldErrors: {
        business_name: errors.business_name?.[0],
        company_code: errors.company_code?.[0],
        vat_code: errors.vat_code?.[0],
      },
    };
  }

  try {
    const vendor = await createVendor(parsed.data);

    return {
      ok: true,
      message:
        vendor.verification_status === "approved"
          ? en.vendor.onboardingApproved
          : en.vendor.onboardingSubmitted,
    };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: {
          business_name: error.validationErrors?.business_name?.[0],
          company_code: error.validationErrors?.company_code?.[0],
          vat_code: error.validationErrors?.vat_code?.[0],
          user_id: error.validationErrors?.user_id?.[0],
        },
      };
    }

    return { ok: false, message: en.auth.unavailable };
  }
}
