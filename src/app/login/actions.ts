"use server";

import { redirect } from "next/navigation";

import { loginSchema, type LoginInput } from "@/features/auth/schema";
import { LaravelApiError, laravelRequest } from "@/lib/server/laravel";
import { clearSession, setSessionToken } from "@/lib/server/session";

export type LoginActionResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof LoginInput, string>>;
    };

function findToken(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const record = payload as Record<string, unknown>;

  for (const key of ["token", "plainTextToken", "access_token"]) {
    if (typeof record[key] === "string" && record[key]) {
      return record[key];
    }
  }

  return findToken(record.data);
}

export async function loginAction(
  input: LoginInput,
): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: "Please check your sign-in details.",
      fieldErrors: {
        email: errors.email?.[0],
        password: errors.password?.[0],
      },
    };
  }

  try {
    const payload = await laravelRequest<unknown>(
      process.env.LARAVEL_LOGIN_PATH ?? "/api/login",
      {
        auth: "none",
        body: JSON.stringify(parsed.data),
        method: "POST",
      },
    );
    const token = findToken(payload);

    if (!token) {
      return {
        ok: false,
        message: "The sign-in response did not include a Sanctum token.",
      };
    }

    await setSessionToken(token);

    return { ok: true };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: {
          email: error.validationErrors?.email?.[0],
          password: error.validationErrors?.password?.[0],
        },
      };
    }

    return {
      ok: false,
      message: "The sign-in service is unavailable. Please try again.",
    };
  }
}

export async function logoutAction(): Promise<void> {
  try {
    await laravelRequest(process.env.LARAVEL_LOGOUT_PATH ?? "/api/logout", {
      method: "POST",
    });
  } catch (error) {
    if (!(error instanceof LaravelApiError)) {
      throw error;
    }
  } finally {
    await clearSession();
  }

  redirect("/login");
}
