import "server-only";

import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { requireVendor } from "@/features/auth/queries";
import {
  getTool,
  getToolAvailability,
  listTools,
  type Tool,
  type ToolListParameters,
} from "@/features/tools/api";
import { getMyVendorProfile } from "@/features/vendors/api";
import {
  isMissingResourceError,
  isPolicyDeniedError,
} from "@/lib/server/laravel";

export async function getPublicTools(parameters: ToolListParameters = {}) {
  return listTools(parameters, "optional");
}

export const getPublicTool = cache(async (id: string) => {
  try {
    return await getTool(id, "optional");
  } catch (error) {
    if (isPolicyDeniedError(error) || isMissingResourceError(error)) {
      notFound();
    }

    throw error;
  }
});

export async function checkPublicToolAvailability(
  id: string,
  startAt: string,
  endAt: string,
) {
  return getToolAvailability(id, startAt, endAt);
}

export async function getVendorTools(parameters: ToolListParameters = {}) {
  await requireVendor();
  const vendor = await getMyVendorProfile();

  if (!vendor) {
    redirect("/vendor/onboarding");
  }

  return listTools({ ...parameters, vendorId: vendor.id }, "required");
}

export async function getVendorTool(id: string) {
  await requireVendor();
  const vendor = await getMyVendorProfile();

  if (!vendor) {
    redirect("/vendor/onboarding");
  }

  let tool: Tool;
  try {
    tool = await getTool(id, "required");
  } catch (error) {
    if (isPolicyDeniedError(error) || isMissingResourceError(error)) {
      notFound();
    }

    throw error;
  }

  if (tool.vendor_id !== vendor.id) {
    notFound();
  }

  return { tool, vendor };
}

export async function getVendorDashboardData() {
  await requireVendor();
  const vendor = await getMyVendorProfile();

  if (!vendor) {
    redirect("/vendor/onboarding");
  }

  const [recent, active, pending, inactive] = await Promise.all([
    listTools(
      {
        direction: "desc",
        pageSize: 4,
        sort: "created_at",
        vendorId: vendor.id,
      },
      "required",
    ),
    listTools(
      { pageSize: 1, status: "active", vendorId: vendor.id },
      "required",
    ),
    listTools(
      { pageSize: 1, status: "pending", vendorId: vendor.id },
      "required",
    ),
    listTools(
      { pageSize: 1, status: "inactive", vendorId: vendor.id },
      "required",
    ),
  ]);

  return { active, inactive, pending, recent, vendor };
}
