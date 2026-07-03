"use server";

import { revalidatePath } from "next/cache";

import { requireVendor } from "@/features/auth/queries";
import {
  createLockCode,
  deleteLockCode,
  revealLockCode,
  updateLockCode,
} from "@/features/lock-codes/api";
import {
  lockCodeFormSchema,
  mapLockCodeValidationErrors,
  type LockCodeFormErrors,
} from "@/features/lock-codes/schema";
import { en } from "@/i18n/messages/en";
import { LaravelApiError } from "@/lib/server/laravel";

export type LockCodeActionState = {
  fieldErrors?: LockCodeFormErrors;
  message?: string;
  ok?: boolean;
};

export type LockCodeRevealResult =
  | { ok: true; code: string }
  | { ok: false; message: string };

export type LockCodeSimpleResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

const initialState: LockCodeActionState = {};

export { initialState as initialLockCodeActionState };

export async function createLockCodeAction(
  bookingId: string,
  _prevState: LockCodeActionState,
  formData: FormData,
): Promise<LockCodeActionState> {
  await requireVendor();

  const input = {
    code: String(formData.get("code") ?? ""),
    valid_from: String(formData.get("valid_from") ?? ""),
    valid_until: String(formData.get("valid_until") ?? ""),
  };

  const parsed = lockCodeFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: en.form.validation,
      fieldErrors: mapLockCodeValidationErrors(
        parsed.error.flatten().fieldErrors as Record<string, string[]>,
      ),
    };
  }

  try {
    await createLockCode({ booking_id: bookingId, ...parsed.data });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.form.unknownError };
      }

      return {
        ok: false,
        message: error.message,
        fieldErrors: mapLockCodeValidationErrors(error.validationErrors),
      };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor/bookings");
  revalidatePath(`/vendor/bookings/${bookingId}`);

  return { ok: true, message: en.lockCode.created };
}

export async function activateLockCodeAction(
  bookingId: string,
  lockCodeId: string,
): Promise<LockCodeSimpleResult> {
  await requireVendor();

  try {
    await updateLockCode(lockCodeId, { status: "active" });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.lockCode.activateDisabled };
      }

      return {
        ok: false,
        message: error.validationErrors?.status?.[0] ?? error.message,
      };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor/bookings");
  revalidatePath(`/vendor/bookings/${bookingId}`);

  return { ok: true, message: en.lockCode.statuses.active };
}

export async function revokeLockCodeAction(
  bookingId: string,
  lockCodeId: string,
): Promise<LockCodeSimpleResult> {
  await requireVendor();

  try {
    await deleteLockCode(lockCodeId);
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.form.unknownError };
      }

      return { ok: false, message: error.message };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor/bookings");
  revalidatePath(`/vendor/bookings/${bookingId}`);

  return { ok: true, message: en.lockCode.revoked };
}

export async function revealLockCodeAction(
  bookingId: string,
  lockCodeId: string,
): Promise<LockCodeRevealResult> {
  await requireVendor();

  try {
    const result = await revealLockCode(lockCodeId);

    return { ok: true, code: result.code };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return { ok: false, message: en.lockCode.revealUnavailable };
    }

    return { ok: false, message: en.form.unknownError };
  }
}
