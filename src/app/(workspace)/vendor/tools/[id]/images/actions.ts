"use server";

import { revalidatePath } from "next/cache";

import { requireVendor } from "@/features/auth/queries";
import {
  createToolImage,
  deleteToolImage,
  updateToolImage,
} from "@/features/tool-images/api";
import { getTool } from "@/features/tools/api";
import { getMyVendorProfile } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type ToolImageActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function uploadToolImageAction(
  toolId: string,
  formData: FormData,
): Promise<ToolImageActionResult> {
  await requireVendor();

  const file = formData.get("image");

  if (!(file instanceof File)) {
    return { ok: false, message: en.tool.images.invalidType };
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { ok: false, message: en.tool.images.invalidType };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, message: en.tool.images.invalidSize };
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

    const isFirstImage = (tool.images?.length ?? 0) === 0;

    await createToolImage({
      image: file,
      tool_id: tool.id,
      is_main: isFirstImage,
    });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.form.unknownError };
      }

      return { ok: false, message: getLaravelErrorMessage(error) };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor");
  revalidatePath(`/vendor/tools/${toolId}`);

  return { ok: true, message: en.tool.images.uploaded };
}

export async function setMainToolImageAction(
  toolId: string,
  imageId: string,
): Promise<ToolImageActionResult> {
  await requireVendor();

  try {
    await updateToolImage(imageId, { is_main: true });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.form.unknownError };
      }

      return { ok: false, message: getLaravelErrorMessage(error) };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor");
  revalidatePath(`/vendor/tools/${toolId}`);

  return { ok: true, message: en.tool.images.mainUpdated };
}

export async function deleteToolImageAction(
  toolId: string,
  imageId: string,
): Promise<ToolImageActionResult> {
  await requireVendor();

  try {
    await deleteToolImage(imageId);
  } catch (error) {
    if (error instanceof LaravelApiError) {
      if (error.kind === "forbidden" || error.kind === "not_found") {
        return { ok: false, message: en.form.unknownError };
      }

      return { ok: false, message: getLaravelErrorMessage(error) };
    }

    return { ok: false, message: en.form.unknownError };
  }

  revalidatePath("/vendor");
  revalidatePath(`/vendor/tools/${toolId}`);

  return { ok: true, message: en.tool.images.deleted };
}
