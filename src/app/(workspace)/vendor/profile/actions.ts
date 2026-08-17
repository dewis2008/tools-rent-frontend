"use server";

import { revalidatePath } from "next/cache";

import {
  getMyVendorProfile,
  updateVendor,
} from "@/features/vendors/api";
import {
  vendorProfileSchema,
  type VendorProfileInput,
} from "@/features/vendors/schema";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type VendorProfileEditActionResult =
  | {
      ok: true;
      message: string;
      verificationStatus: "approved" | "pending" | "rejected";
    }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof VendorProfileInput, string>>;
    };

export async function updateVendorProfileAction(
  input: VendorProfileInput,
): Promise<VendorProfileEditActionResult> {
  const parsed = vendorProfileSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: en.form.validation,
      fieldErrors: {
        business_name: errors.business_name?.[0],
        company_code: errors.company_code?.[0],
        vat_code: errors.vat_code?.[0],
      },
    };
  }

  const vendor = await getMyVendorProfile();

  if (!vendor) {
    return { ok: false, message: en.form.unknownError };
  }

  try {
    const updated = await updateVendor(vendor.id, parsed.data);

    revalidatePath("/vendor");
    revalidatePath("/vendor/profile");
    revalidatePath("/vendor/onboarding");

    return {
      ok: true,
      message: en.vendor.profile.saved,
      verificationStatus: updated.verification_status,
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
        },
      };
    }

    return { ok: false, message: en.form.unknownError };
  }
}
