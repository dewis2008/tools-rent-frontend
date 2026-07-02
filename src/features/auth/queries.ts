import "server-only";

import { redirect } from "next/navigation";

import { fetchCurrentUser, type User } from "@/features/auth/api";
import { LaravelApiError } from "@/lib/server/laravel";

export async function requireUser(): Promise<User> {
  try {
    return await fetchCurrentUser();
  } catch (error) {
    if (error instanceof LaravelApiError && error.status === 401) {
      redirect("/auth/session-expired?next=/login");
    }

    throw error;
  }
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
