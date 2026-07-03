import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import {
  apiIdentifierSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";
import { withQuery } from "@/lib/server/api-query";
import { laravelRequest } from "@/lib/server/laravel";

export const userSchema = z.object({
  id: apiIdentifierSchema,
  name: z.string(),
  email: z.email(),
  phone: z.string().nullish(),
  role: z.enum(["admin", "vendor", "customer"]),
  status: z.enum(["active", "blocked", "pending"]),
  email_verified_at: z.string().nullish(),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
});

const messageResponseSchema = z.object({ message: z.string() });

const emailVerificationResponseSchema = messageResponseSchema.extend({
  requires_vendor_approval: z.boolean(),
  user: userSchema,
});

export type User = z.infer<typeof userSchema>;
export type MessageResponse = z.infer<typeof messageResponseSchema>;
export type EmailVerificationResponse = z.infer<
  typeof emailVerificationResponseSchema
>;
export type ResetPasswordInput = {
  email: string;
  password: string;
  password_confirmation: string;
  token: string;
};
export type VerifyEmailInput = {
  expires: string;
  hash: string;
  id: number | string;
  signature: string;
};

export async function fetchCurrentUser(): Promise<User> {
  const payload = await laravelRequest<unknown>(getServerEnv().LARAVEL_ME_PATH);

  return parseApiPayload(userSchema, payload, "authenticated user");
}

export async function requestPasswordReset(
  email: string,
): Promise<MessageResponse> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_PASSWORD_FORGOT_PATH,
    {
      auth: "none",
      body: JSON.stringify({ email }),
      method: "POST",
    },
  );

  return parseApiPayload(
    messageResponseSchema,
    payload,
    "password reset response",
  );
}

export async function resetPassword(
  input: ResetPasswordInput,
): Promise<MessageResponse> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_PASSWORD_RESET_PATH,
    {
      auth: "none",
      body: JSON.stringify(input),
      method: "POST",
    },
  );

  return parseApiPayload(messageResponseSchema, payload, "password response");
}

export async function requestEmailVerification(
  email: string,
): Promise<MessageResponse> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_EMAIL_VERIFICATION_NOTIFICATION_PATH,
    {
      auth: "none",
      body: JSON.stringify({ email }),
      method: "POST",
    },
  );

  return parseApiPayload(
    messageResponseSchema,
    payload,
    "email verification response",
  );
}

export async function verifyEmail(
  input: VerifyEmailInput,
): Promise<EmailVerificationResponse> {
  const template = getServerEnv().LARAVEL_EMAIL_VERIFICATION_PATH;
  const path = withQuery(
    template
      .replace(":id", encodeURIComponent(String(input.id)))
      .replace(":hash", encodeURIComponent(input.hash)),
    { expires: input.expires, signature: input.signature },
  );
  const payload = await laravelRequest<unknown>(path, { auth: "none" });

  return parseApiPayload(
    emailVerificationResponseSchema,
    payload,
    "email verification",
  );
}
