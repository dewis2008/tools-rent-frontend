"use server";

import { redirect } from "next/navigation";

import { getServerEnv } from "@/config/env";
import { userSchema } from "@/features/auth/api";
import { loginSchema, type LoginInput } from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";
import {
  getLaravelErrorMessage,
  LaravelApiError,
  laravelRequest,
} from "@/lib/server/laravel";
import { clearSession, setSessionToken } from "@/lib/server/session";

export type LoginActionResult =
  | { ok: true; redirectTo: string }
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

function findExpiresAt(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const record = payload as Record<string, unknown>;
  const value = record.expires_at;

  return typeof value === "string" && value ? value : null;
}

function destinationForLogin(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    return "/tools";
  }

  const record = payload as Record<string, unknown>;
  const parsedUser = userSchema.safeParse(record.user);

  if (!parsedUser.success) {
    return "/tools";
  }

  switch (parsedUser.data.role) {
    case "admin":
      return "/admin";
    case "customer":
      return "/account";
    case "vendor":
      return parsedUser.data.status === "active"
        ? "/vendor"
        : "/vendor/onboarding";
    default:
      return "/tools";
  }
}

const roleWorkspacePrefixes: Record<string, string[]> = {
  admin: ["/admin"],
  customer: ["/account"],
  vendor: ["/vendor"],
};

function isRoleAwarePath(role: string, path: string): boolean {
  const prefixes = roleWorkspacePrefixes[role];

  if (!prefixes) {
    return false;
  }

  return prefixes.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

function resolveRedirectPath(
  role: string,
  nextPath: string | undefined,
  defaultDestination: string,
): string {
  if (nextPath && isRoleAwarePath(role, nextPath)) {
    return nextPath;
  }

  return defaultDestination;
}

export async function loginAction(
  input: LoginInput,
  nextPath?: string,
): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;

    return {
      ok: false,
      message: en.auth.invalidForm,
      fieldErrors: {
        email: errors.email?.[0],
        password: errors.password?.[0],
      },
    };
  }

  try {
    const env = getServerEnv();
    const payload = await laravelRequest<unknown>(
      env.LARAVEL_LOGIN_PATH,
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
        message: en.auth.missingToken,
      };
    }

    await setSessionToken(token, findExpiresAt(payload));

    const record = payload as Record<string, unknown>;
    const parsedUser = userSchema.safeParse(record.user);
    const role = parsedUser.success ? parsedUser.data.role : "customer";
    const defaultDestination = destinationForLogin(payload);

    return {
      ok: true,
      redirectTo: resolveRedirectPath(role, nextPath, defaultDestination),
    };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: {
          email: error.validationErrors?.email?.[0],
          password: error.validationErrors?.password?.[0],
        },
      };
    }

    return {
      ok: false,
      message: en.auth.unavailable,
    };
  }
}

export async function logoutAction(): Promise<void> {
  try {
    await laravelRequest(getServerEnv().LARAVEL_LOGOUT_PATH, {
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
