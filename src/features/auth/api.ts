import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { parseApiPayload } from "@/lib/server/api-contract";
import { laravelRequest } from "@/lib/server/laravel";

const identifierSchema = z.union([z.string(), z.number()]).transform(String);

export const userSchema = z.object({
  id: identifierSchema,
  name: z.string(),
  email: z.email(),
  phone: z.string().nullish(),
  role: z.enum(["admin", "vendor", "customer"]),
  status: z.enum(["active", "blocked", "pending"]),
  email_verified_at: z.string().nullish(),
  created_at: z.string().nullish(),
  updated_at: z.string().nullish(),
});

export type User = z.infer<typeof userSchema>;

export async function fetchCurrentUser(): Promise<User> {
  const payload = await laravelRequest<unknown>(getServerEnv().LARAVEL_ME_PATH);

  return parseApiPayload(userSchema, payload, "authenticated user");
}
