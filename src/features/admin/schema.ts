import { z } from "zod";

const identifierSchema = z
  .union([z.string(), z.number()])
  .transform(String)
  .pipe(z.string().trim().min(1, "Choose a valid record."));

const optionalPhoneSchema = z
  .string()
  .trim()
  .max(30, "Phone number is too long.")
  .transform((value) => value || undefined)
  .optional();

export const adminUserUpdateSchema = z.object({
  email: z.email("Enter a valid email address."),
  id: identifierSchema,
  name: z.string().trim().min(2, "Enter a full name.").max(255),
  phone: optionalPhoneSchema,
  role: z.enum(["admin", "vendor", "customer"]),
  status: z.enum(["active", "blocked", "pending"]),
});

export const adminRecordSchema = z.object({ id: identifierSchema });

export const adminVendorDecisionSchema = z.object({
  id: identifierSchema,
  verification_status: z.enum(["approved", "rejected"]),
});

export const adminToolModerationSchema = z.object({
  id: identifierSchema,
  status: z.enum(["active", "inactive", "rejected"]),
});

export const adminCategoryCreateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(255),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters.")
    .max(255)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens."),
});

export const adminCategoryUpdateSchema = adminCategoryCreateSchema.extend({
  id: identifierSchema,
});

export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
export type AdminCategoryInput = z.infer<typeof adminCategoryCreateSchema>;
