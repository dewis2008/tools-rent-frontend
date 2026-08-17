"use server";

import { resetPasswordSchema, type ResetPasswordInput } from "@/features/auth/schema";
import { resetPassword } from "@/features/auth/api";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type ResetPasswordActionResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof ResetPasswordInput, string>>;
    };

export async function resetPasswordAction(
  input: ResetPasswordInput,
): Promise<ResetPasswordActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: en.auth.invalidForm,
      fieldErrors: {
        email: errors.email?.[0],
        password: errors.password?.[0],
        password_confirmation: errors.password_confirmation?.[0],
      },
    };
  }

  try {
    const response = await resetPassword(parsed.data);

    return { ok: true, message: response.message };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: {
          email: error.validationErrors?.email?.[0],
          password: error.validationErrors?.password?.[0],
          password_confirmation:
            error.validationErrors?.password_confirmation?.[0],
        },
      };
    }

    return { ok: false, message: en.auth.unavailable };
  }
}
