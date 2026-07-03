import "server-only";

import { cookies } from "next/headers";

export const SESSION_COOKIE_NAME = "tools-rent-session";

export const FALLBACK_SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const sessionCookieOptions = {
  httpOnly: true,
  path: "/",
  priority: "high" as const,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export function resolveSessionExpiry(
  expiresAt?: string | Date | null,
): Date | null {
  if (expiresAt === null || expiresAt === undefined) {
    return null;
  }

  const date = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function computeSessionMaxAge(
  expiresAt?: string | Date | null,
): number {
  const expiry = resolveSessionExpiry(expiresAt);

  if (expiry === null) {
    return FALLBACK_SESSION_MAX_AGE;
  }

  const seconds = Math.ceil((expiry.getTime() - Date.now()) / 1000);

  if (seconds > 0) {
    return seconds;
  }

  return FALLBACK_SESSION_MAX_AGE;
}

export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();

  return cookieStore.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export async function setSessionToken(
  token: string,
  expiresAt?: string | Date | null,
): Promise<void> {
  if (!token.trim()) {
    throw new Error("Cannot create a session with an empty token.");
  }

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    ...sessionCookieOptions,
    maxAge: computeSessionMaxAge(expiresAt),
  });
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.delete(SESSION_COOKIE_NAME);
}
