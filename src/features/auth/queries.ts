import "server-only";

import { redirect } from "next/navigation";

import { fetchCurrentUser, type User } from "@/features/auth/api";
import { getSessionToken } from "@/lib/server/session";
import { isAuthenticationError } from "@/lib/server/laravel";

export async function getOptionalUser(): Promise<User | null> {
  if (!(await getSessionToken())) {
    return null;
  }

  try {
    return await fetchCurrentUser();
  } catch (error) {
    if (isAuthenticationError(error)) {
      return null;
    }

    throw error;
  }
}

export async function requireUser(nextPath?: string): Promise<User> {
  try {
    return await fetchCurrentUser();
  } catch (error) {
    if (isAuthenticationError(error)) {
      const loginPath = nextPath
        ? `/login?next=${encodeURIComponent(nextPath)}`
        : "/login";

      redirect(`/auth/session-expired?next=${encodeURIComponent(loginPath)}`);
    }

    throw error;
  }
}

export async function requireAdmin(nextPath?: string): Promise<User> {
  const user = await requireUser(nextPath);

  if (user.role === "admin" && user.status === "active") {
    return user;
  }

  if (user.role === "vendor") {
    redirect(user.status === "active" ? "/vendor" : "/vendor/onboarding");
  }

  redirect(user.role === "customer" ? "/account" : "/tools");
}

export async function requireCustomer(nextPath?: string): Promise<User> {
  const user = await requireUser(nextPath);

  if (user.role === "vendor") {
    redirect(user.status === "active" ? "/vendor" : "/vendor/onboarding");
  }

  if (user.role !== "customer") {
    redirect("/tools");
  }

  return user;
}

export async function requireVendor({
  allowPending = false,
}: { allowPending?: boolean } = {}): Promise<User> {
  const user = await requireUser();

  if (user.role !== "vendor") {
    redirect("/tools");
  }

  if (!allowPending && user.status !== "active") {
    redirect("/vendor/onboarding");
  }

  return user;
}
