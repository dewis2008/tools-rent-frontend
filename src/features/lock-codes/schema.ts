import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const lockCodeFormSchema = z
  .object({
    code: z.string().trim().min(1, en.lockCode.requiredCode).max(20),
    valid_from: z.string().min(1),
    valid_until: z.string().min(1),
  })
  .refine((data) => new Date(data.valid_until) > new Date(data.valid_from), {
    message: en.lockCode.invalidWindow,
    path: ["valid_until"],
  });

export type LockCodeFormInput = z.infer<typeof lockCodeFormSchema>;

export const lockCodeFormFieldNames = ["code", "valid_from", "valid_until"] as const;
export type LockCodeFormField = keyof LockCodeFormInput;
export type LockCodeFormErrors = Partial<Record<LockCodeFormField, string>>;

export function mapLockCodeValidationErrors(
  errors: Record<string, string[]> | undefined,
): LockCodeFormErrors {
  if (!errors) return {};

  const result: LockCodeFormErrors = {};

  for (const field of lockCodeFormFieldNames) {
    const message = errors[field]?.[0];
    if (message) result[field] = message;
  }

  return result;
}
