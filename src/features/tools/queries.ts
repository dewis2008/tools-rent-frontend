import "server-only";

import { redirect } from "next/navigation";

import { listTools, type Tool } from "@/features/tools/api";
import { LaravelApiError } from "@/lib/server/laravel";

export async function getWorkspaceTools(): Promise<Tool[]> {
  try {
    return await listTools();
  } catch (error) {
    if (error instanceof LaravelApiError && error.status === 401) {
      redirect("/auth/session-expired?next=/login");
    }

    throw error;
  }
}
