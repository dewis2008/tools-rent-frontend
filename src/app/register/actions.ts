"use server";

import { getServerEnv } from "@/config/env";
import { registerSchema, type RegisterInput } from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";
import {
  getLaravelErrorMessage,
  LaravelApiError,
  laravelRequest,
} from "@/lib/server/laravel";

export type RegisterActionResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof RegisterInput, string>>;
    };

export async function registerAction(
  input: RegisterInput,
): Promise<RegisterActionResult> {
  const parsed = registerSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: en.auth.invalidForm,
      fieldErrors: {
        email: errors.email?.[0],
        name: errors.name?.[0],
        password: errors.password?.[0],
        password_confirmation: errors.password_confirmation?.[0],
        phone: errors.phone?.[0],
        role: errors.role?.[0],
      },
    };
  }

  try {
    const payload = await laravelRequest<{ message?: string }>(
      getServerEnv().LARAVEL_REGISTER_PATH,
      {
        auth: "none",
        body: JSON.stringify(parsed.data),
        method: "POST",
      },
    );

    return { ok: true, message: payload.message ?? en.register.confirmation };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: {
          email: error.validationErrors?.email?.[0],
          name: error.validationErrors?.name?.[0],
          password: error.validationErrors?.password?.[0],
          password_confirmation:
            error.validationErrors?.password_confirmation?.[0],
          phone: error.validationErrors?.phone?.[0],
          role: error.validationErrors?.role?.[0],
        },
      };
    }

    return { ok: false, message: en.auth.registerUnavailable };
  }
}
