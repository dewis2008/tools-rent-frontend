"use server";

import {
  emailVerificationResendSchema,
  type EmailVerificationResendInput,
} from "@/features/auth/schema";
import {
  requestEmailVerification,
  verifyEmail,
  type EmailVerificationResponse,
} from "@/features/auth/api";
import {
  InvalidVerificationUrlError,
  parseVerificationUrl,
} from "@/features/auth/verification-url";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type VerificationActionResult =
  | { ok: true; result: EmailVerificationResponse }
  | { ok: false; message: string };

export type ResendActionResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof EmailVerificationResendInput, string>>;
    };

export async function verifyEmailAction(
  verificationUrl: string,
): Promise<VerificationActionResult> {
  let params;

  try {
    params = parseVerificationUrl(verificationUrl);
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof InvalidVerificationUrlError
          ? error.message
          : en.emailVerification.invalid,
    };
  }

  try {
    const result = await verifyEmail(params);

    return { ok: true, result };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden") {
        return { ok: false, message: en.emailVerification.expired };
      }

      if (error.kind === "not_found") {
        return { ok: false, message: en.emailVerification.invalid };
      }

      return { ok: false, message: getLaravelErrorMessage(error) };
    }

    return { ok: false, message: en.auth.unavailable };
  }
}

export async function resendVerificationAction(
  input: EmailVerificationResendInput,
): Promise<ResendActionResult> {
  const parsed = emailVerificationResendSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: en.auth.invalidForm,
      fieldErrors: { email: parsed.error.flatten().fieldErrors.email?.[0] },
    };
  }

  try {
    const response = await requestEmailVerification(parsed.data.email);

    return { ok: true, message: response.message };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: { email: error.validationErrors?.email?.[0] },
      };
    }

    return { ok: false, message: en.auth.unavailable };
  }
}
