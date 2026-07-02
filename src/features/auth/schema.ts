import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const loginSchema = z.object({
  email: z.email(en.auth.invalidEmail),
  password: z.string().min(8, en.auth.minPassword),
});

export type LoginInput = z.infer<typeof loginSchema>;
