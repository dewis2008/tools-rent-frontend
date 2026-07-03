"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireVendor } from "@/features/auth/queries";
import { createTool } from "@/features/tools/api";
import {
  mapToolValidationErrors,
  toToolCreatePayload,
  toolFormSchema,
  type ToolFormErrors,
  type ToolFormInput,
} from "@/features/tools/schema";
import { getMyVendorProfile } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";
import { LaravelApiError } from "@/lib/server/laravel";

export type ToolCreateActionResult =
  | { ok: true; toolId: string }
  | { ok: false; message: string; fieldErrors?: ToolFormErrors };

export async function createToolAction(
  input: ToolFormInput,
): Promise<ToolCreateActionResult> {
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

  let toolId: string | undefined;

  try {
    const tool = await createTool(toToolCreatePayload(parsed.data, vendor.id));
    toolId = String(tool.id);
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: mapToolValidationErrors(error.validationErrors),
      };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor");
  revalidatePath("/vendor/tools");
  redirect(`/vendor/tools/${toolId}`);
}
