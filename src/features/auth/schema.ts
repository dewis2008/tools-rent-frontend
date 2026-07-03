import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const loginSchema = z.object({
  email: z.email(en.auth.invalidEmail),
  password: z.string().min(8, en.auth.minPassword),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const emailVerificationResendSchema = z.object({
  email: z.email(en.auth.invalidEmail),
});

export type EmailVerificationResendInput = z.infer<
  typeof emailVerificationResendSchema
>;

export const forgotPasswordSchema = z.object({
  email: z.email(en.auth.invalidEmail),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: z.email(en.auth.invalidEmail),
    token: z.string().min(1),
    password: z.string().min(8, en.auth.minPassword).max(255),
    password_confirmation: z.string().min(8, en.auth.minPassword).max(255),
  })
  .refine((value) => value.password === value.password_confirmation, {
    message: en.auth.passwordMismatch,
    path: ["password_confirmation"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const registerRoleSchema = z.enum(["customer", "vendor"]);

export type RegisterRole = z.infer<typeof registerRoleSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, en.auth.minName).max(255),
    email: z.email(en.auth.invalidEmail),
    phone: z.string().trim().max(30, en.auth.invalidPhone).optional(),
    password: z.string().min(8, en.auth.minPassword).max(255),
    password_confirmation: z.string().min(8, en.auth.minPassword).max(255),
    role: registerRoleSchema,
  })
  .refine((value) => value.password === value.password_confirmation, {
    message: en.auth.passwordMismatch,
    path: ["password_confirmation"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
