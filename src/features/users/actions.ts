"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/features/auth/queries";
import { accountProfileSchema, type AccountProfileInput } from "@/features/users/schema";
import { updateUser } from "@/features/users/api";
import { en } from "@/i18n/messages/en";
import { clearSession } from "@/lib/server/session";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type AccountProfileActionResult =
  | { ok: true; message: string }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof AccountProfileInput, string>>;
    };

export async function updateAccountProfileAction(
  input: AccountProfileInput,
): Promise<AccountProfileActionResult> {
  const user = await requireUser("/account/profile");
  const parsed = accountProfileSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: en.form.validation,
      fieldErrors: {
        email: errors.email?.[0],
        name: errors.name?.[0],
        password: errors.password?.[0],
        phone: errors.phone?.[0],
      },
    };
  }

  const emailChanged = parsed.data.email !== user.email;
  const passwordChanged = parsed.data.password.length > 0;

  try {
    await updateUser(user.id, {
      email: parsed.data.email,
      name: parsed.data.name,
      phone: parsed.data.phone.trim() || null,
      ...(passwordChanged ? { password: parsed.data.password } : {}),
    });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: {
          email: error.validationErrors?.email?.[0],
          name: error.validationErrors?.name?.[0],
          password: error.validationErrors?.password?.[0],
          phone: error.validationErrors?.phone?.[0],
        },
      };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/account", "layout");
  revalidatePath("/account/profile");
  revalidatePath("/vendor", "layout");
  revalidatePath("/vendor/profile");

  if (emailChanged) {
    await clearSession();
    redirect("/email-verification");
  }

  if (passwordChanged) {
    await clearSession();
    redirect("/login");
  }

  return { ok: true, message: en.account.profile.saved };
}
