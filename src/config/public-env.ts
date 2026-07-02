import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z
    .string()
    .refine(
      (value) => value === "" || value.startsWith("pk_"),
      "Stripe publishable keys must start with pk_",
    )
    .optional(),
});

export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
});
