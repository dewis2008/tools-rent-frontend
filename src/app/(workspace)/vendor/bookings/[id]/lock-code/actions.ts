"use server";

import { revalidatePath } from "next/cache";

import { getVendorBooking } from "@/features/bookings/queries";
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
} from "@/features/lock-codes/schema";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";
import type {
  LockCodeActionState,
  LockCodeRevealResult,
  LockCodeSimpleResult,
} from "@/app/(workspace)/vendor/bookings/[id]/lock-code/state";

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
        message: getLaravelErrorMessage(error),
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

  const booking = await getVendorBooking(bookingId);
  const lockCode = booking.lock_code;
  const validFrom = lockCode ? Date.parse(lockCode.valid_from) : Number.NaN;
  const validUntil = lockCode ? Date.parse(lockCode.valid_until) : Number.NaN;
  const now = Date.now();

  if (
    String(lockCode?.id) !== String(lockCodeId) ||
    booking.status !== "active" ||
    !["generated", "sent"].includes(lockCode?.status ?? "") ||
    !Number.isFinite(validFrom) ||
    !Number.isFinite(validUntil) ||
    now < validFrom ||
    now >= validUntil
  ) {
    return { ok: false, message: en.lockCode.activateDisabled };
  }

  try {
    await updateLockCode(lockCodeId, { status: "active" });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.lockCode.activateDisabled };
      }

      return {
        ok: false,
        message: error.validationErrors?.status?.[0] ?? getLaravelErrorMessage(error),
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

      return { ok: false, message: getLaravelErrorMessage(error) };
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
      return {
        ok: false,
        message:
          error.kind === "rate_limited"
            ? getLaravelErrorMessage(error)
            : en.lockCode.revealUnavailable,
      };
    }

    return { ok: false, message: en.form.unknownError };
  }
}
