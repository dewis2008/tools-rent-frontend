import type { ApiIdentifier } from "@/types/api";
import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const toolFormSchema = z.object({
  title: z.string().trim().min(2, en.tool.form.minTitle).max(255),
  category_id: z.string().min(1, en.tool.form.requiredCategory),
  description: z.string().trim().max(2000).optional(),
  price_per_day: z.string().min(1, en.tool.form.minPrice),
  deposit_amount: z.string().min(1, en.tool.form.minDeposit),
  city: z.string().trim().min(1, en.tool.form.requiredCity).max(100),
  address: z.string().trim().max(255).optional(),
  map_latitude: z.string().trim().optional().default("").refine(
    (value) =>
      value === "" ||
      (Number.isFinite(Number(value)) && Number(value) >= -90 && Number(value) <= 90),
    "Enter a valid public latitude.",
  ),
  map_longitude: z.string().trim().optional().default("").refine(
    (value) =>
      value === "" ||
      (Number.isFinite(Number(value)) && Number(value) >= -180 && Number(value) <= 180),
    "Enter a valid public longitude.",
  ),
}).superRefine((data, context) => {
  const latitude = data.map_latitude ?? "";
  const longitude = data.map_longitude ?? "";
  if ((latitude === "") === (longitude === "")) return;

  const message = "Enter both public map coordinates or leave both empty.";
  if (latitude === "") {
    context.addIssue({ code: "custom", message, path: ["map_latitude"] });
  }
  if (longitude === "") {
    context.addIssue({ code: "custom", message, path: ["map_longitude"] });
  }
});

export type ToolFormInput = Omit<z.infer<typeof toolFormSchema>, "map_latitude" | "map_longitude"> & {
  map_latitude?: string;
  map_longitude?: string;
};
export type ToolFormField = keyof ToolFormInput;

export const toolFormFieldNames = [
  "title",
  "category_id",
  "description",
  "price_per_day",
  "deposit_amount",
  "city",
  "address",
  "map_latitude",
  "map_longitude",
] as const;

export type ToolFormErrors = Partial<Record<ToolFormField, string>>;

export function mapToolValidationErrors(
  errors: Record<string, string[]> | undefined,
): ToolFormErrors {
  if (!errors) return {};

  const result: ToolFormErrors = {};

  for (const field of toolFormFieldNames) {
    const message = errors[field]?.[0];
    if (message) result[field] = message;
  }

  return result;
}

function cleanOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function cleanCoordinate(
  value: string | undefined,
  emptyValue: number | null | undefined = undefined,
): number | null | undefined {
  const trimmed = value?.trim();
  return trimmed ? Number(trimmed) : emptyValue;
}

export type ToolCreatePayload = {
  address?: string;
  category_id: ApiIdentifier;
  city: string;
  deposit_amount: number;
  description?: string;
  map_latitude?: number | null;
  map_longitude?: number | null;
  price_per_day: number;
  title: string;
  vendor_id: ApiIdentifier;
};

export function toToolCreatePayload(
  data: ToolFormInput,
  vendorId: ApiIdentifier,
): ToolCreatePayload {
  return {
    address: cleanOptional(data.address),
    category_id: Number(data.category_id),
    city: data.city,
    deposit_amount: Number(data.deposit_amount),
    description: cleanOptional(data.description),
    map_latitude: cleanCoordinate(data.map_latitude),
    map_longitude: cleanCoordinate(data.map_longitude),
    price_per_day: Number(data.price_per_day),
    title: data.title,
    vendor_id: vendorId,
  };
}

export type ToolUpdatePayload = Omit<ToolCreatePayload, "vendor_id">;

export function toToolUpdatePayload(data: ToolFormInput): ToolUpdatePayload {
  return {
    address: cleanOptional(data.address),
    category_id: Number(data.category_id),
    city: data.city,
    deposit_amount: Number(data.deposit_amount),
    description: cleanOptional(data.description),
    map_latitude: cleanCoordinate(data.map_latitude, null),
    map_longitude: cleanCoordinate(data.map_longitude, null),
    price_per_day: Number(data.price_per_day),
    title: data.title,
  };
}
