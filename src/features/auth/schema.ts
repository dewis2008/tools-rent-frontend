import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const loginSchema = z.object({
  email: z.email(en.auth.invalidEmail),
  password: z.string().min(8, en.auth.minPassword),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, en.auth.minName).max(255),
    email: z.email(en.auth.invalidEmail),
    phone: z.string().trim().max(30, en.auth.invalidPhone).optional(),
    password: z.string().min(8, en.auth.minPassword).max(255),
    password_confirmation: z.string().min(8, en.auth.minPassword).max(255),
  })
  .refine((value) => value.password === value.password_confirmation, {
    message: en.auth.passwordMismatch,
    path: ["password_confirmation"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
