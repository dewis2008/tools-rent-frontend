import "server-only";

import { getServerEnv } from "@/config/env";
import { toolImageSchema } from "@/features/tools/api";
import {
  paginatedApiResourceSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";
import { laravelRequest } from "@/lib/server/laravel";
import type { ApiIdentifier, Paginated } from "@/types/api";

const toolImagesResponseSchema = paginatedApiResourceSchema(toolImageSchema);

export type ToolImage = ReturnType<typeof toolImageSchema.parse>;
export type CreateToolImageInput = {
  image: Blob;
  is_main?: boolean;
  sort_order?: number;
  tool_id: ApiIdentifier;
};
export type UpdateToolImageInput = Partial<CreateToolImageInput>;

function toolImageFormData(
  input: CreateToolImageInput | UpdateToolImageInput,
): FormData {
  const formData = new FormData();

  if (input.tool_id !== undefined) {
    formData.set("tool_id", String(input.tool_id));
  }

  if (input.image !== undefined) {
    formData.set("image", input.image);
  }

  if (input.is_main !== undefined) {
    formData.set("is_main", input.is_main ? "1" : "0");
  }

  if (input.sort_order !== undefined) {
    formData.set("sort_order", String(input.sort_order));
  }

  return formData;
}

export async function listToolImages(): Promise<Paginated<ToolImage>> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_TOOL_IMAGES_PATH,
  );

  return parseApiPayload(
    toolImagesResponseSchema,
    payload,
    "tool images collection",
  );
}

export async function getToolImage(id: ApiIdentifier): Promise<ToolImage> {
  const path = `${getServerEnv().LARAVEL_TOOL_IMAGES_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(toolImageSchema, payload, "tool image");
}

export async function createToolImage(
  input: CreateToolImageInput,
): Promise<ToolImage> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_TOOL_IMAGES_PATH,
    {
      body: toolImageFormData(input),
      method: "POST",
    },
  );

  return parseApiPayload(toolImageSchema, payload, "tool image");
}

export async function updateToolImage(
  id: ApiIdentifier,
  input: UpdateToolImageInput,
): Promise<ToolImage> {
  const path = `${getServerEnv().LARAVEL_TOOL_IMAGES_PATH}/${encodeURIComponent(String(id))}`;
  const body = toolImageFormData(input);
  body.set("_method", "PATCH");
  const payload = await laravelRequest<unknown>(path, {
    body,
    method: "POST",
  });

  return parseApiPayload(toolImageSchema, payload, "tool image");
}

export async function deleteToolImage(id: ApiIdentifier): Promise<void> {
  const path = `${getServerEnv().LARAVEL_TOOL_IMAGES_PATH}/${encodeURIComponent(String(id))}`;

  await laravelRequest<void>(path, { method: "DELETE" });
}
