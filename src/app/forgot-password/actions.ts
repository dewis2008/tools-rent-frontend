"use server";

import { forgotPasswordSchema, type ForgotPasswordInput } from "@/features/auth/schema";
import { requestPasswordReset } from "@/features/auth/api";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type ForgotPasswordActionResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof ForgotPasswordInput, string>>;
    };

export async function forgotPasswordAction(
  input: ForgotPasswordInput,
): Promise<ForgotPasswordActionResult> {
  const parsed = forgotPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: en.auth.invalidForm,
      fieldErrors: { email: parsed.error.flatten().fieldErrors.email?.[0] },
    };
  }

  try {
    const response = await requestPasswordReset(parsed.data.email);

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
