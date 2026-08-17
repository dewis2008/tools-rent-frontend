"use server";

import { revalidatePath } from "next/cache";

import { requireVendor } from "@/features/auth/queries";
import { deleteTool, getTool, updateTool } from "@/features/tools/api";
import {
  mapToolValidationErrors,
  toToolUpdatePayload,
  toolFormSchema,
  type ToolFormErrors,
  type ToolFormInput,
} from "@/features/tools/schema";
import { getMyVendorProfile } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type ToolEditActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: ToolFormErrors };

export type ToolDeleteActionResult =
  | { ok: true }
  | { ok: false; message: string };

export async function updateToolAction(
  toolId: string,
  input: ToolFormInput,
): Promise<ToolEditActionResult> {
  await requireVendor();

  const parsed = toolFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      message: en.form.validation,
      fieldErrors: mapToolValidationErrors(
        parsed.error.flatten().fieldErrors as Record<string, string[]>,
      ),
    };
  }

  const vendor = await getMyVendorProfile();

  if (!vendor) {
    return { ok: false, message: en.form.unknownError };
  }

  try {
    const tool = await getTool(toolId, "required");

    if (tool.vendor_id !== vendor.id) {
      return { ok: false, message: en.form.unknownError };
    }

    await updateTool(tool.id, toToolUpdatePayload(parsed.data));
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.form.unknownError };
      }

      return {
        ok: false,
        message: getLaravelErrorMessage(error),
        fieldErrors: mapToolValidationErrors(error.validationErrors),
      };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor");
  revalidatePath("/vendor/tools");
  revalidatePath(`/vendor/tools/${toolId}`);

  return { ok: true, message: en.tool.form.saved };
}

export async function deleteToolAction(
  toolId: string,
): Promise<ToolDeleteActionResult> {
  await requireVendor();

  const vendor = await getMyVendorProfile();

  if (!vendor) {
    return { ok: false, message: en.form.unknownError };
  }

  try {
    const tool = await getTool(toolId, "required");

    if (tool.vendor_id !== vendor.id) {
      return { ok: false, message: en.form.unknownError };
    }

    await deleteTool(tool.id);
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden") {
        return { ok: false, message: en.tool.form.deleteDisabled };
      }

      return { ok: false, message: getLaravelErrorMessage(error) };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor");
  revalidatePath("/vendor/tools");

  return { ok: true };
}
