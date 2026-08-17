import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const accountProfileSchema = z.object({
  email: z.email(en.auth.invalidEmail),
  name: z.string().trim().min(2, en.auth.minName).max(255),
  password: z
    .string()
    .max(255)
    .refine((value) => value.length === 0 || value.length >= 8, en.auth.minPassword)
    .optional()
    .default(""),
  phone: z.string().trim().max(30, en.auth.invalidPhone),
});

export type AccountProfileInput = z.input<typeof accountProfileSchema>;
