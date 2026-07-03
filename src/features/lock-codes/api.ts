import "server-only";

import { z } from "zod";

import { getServerEnv } from "@/config/env";
import { bookingSchema } from "@/features/bookings/api";
import {
  apiIdentifierSchema,
  paginatedApiResourceSchema,
  parseApiPayload,
} from "@/lib/server/api-contract";
import { laravelRequest } from "@/lib/server/laravel";
import type { ApiIdentifier, Paginated } from "@/types/api";

export const lockCodeSchema = z.object({
  booking: bookingSchema.nullish(),
  booking_id: apiIdentifierSchema,
  created_at: z.string().nullish(),
  id: apiIdentifierSchema,
  status: z.enum(["generated", "sent", "active", "expired", "revoked"]),
  updated_at: z.string().nullish(),
  valid_from: z.string(),
  valid_until: z.string(),
});

const lockCodesResponseSchema = paginatedApiResourceSchema(lockCodeSchema);
const revealedLockCodeSchema = z.object({ code: z.string() });

export type LockCode = z.infer<typeof lockCodeSchema>;
export type RevealedLockCode = z.infer<typeof revealedLockCodeSchema>;
export type CreateLockCodeInput = {
  booking_id: ApiIdentifier;
  code: string;
  valid_from: string;
  valid_until: string;
};
export type UpdateLockCodeInput = Partial<CreateLockCodeInput> & {
  status?: LockCode["status"];
};

export async function listLockCodes(): Promise<Paginated<LockCode>> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_LOCK_CODES_PATH,
  );

  return parseApiPayload(
    lockCodesResponseSchema,
    payload,
    "lock codes collection",
  );
}

export async function getLockCode(id: ApiIdentifier): Promise<LockCode> {
  const path = `${getServerEnv().LARAVEL_LOCK_CODES_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path);

  return parseApiPayload(lockCodeSchema, payload, "lock code");
}

export async function createLockCode(
  input: CreateLockCodeInput,
): Promise<LockCode> {
  const payload = await laravelRequest<unknown>(
    getServerEnv().LARAVEL_LOCK_CODES_PATH,
    {
      body: JSON.stringify(input),
      method: "POST",
    },
  );

  return parseApiPayload(lockCodeSchema, payload, "lock code");
}

export async function updateLockCode(
  id: ApiIdentifier,
  input: UpdateLockCodeInput,
): Promise<LockCode> {
  const path = `${getServerEnv().LARAVEL_LOCK_CODES_PATH}/${encodeURIComponent(String(id))}`;
  const payload = await laravelRequest<unknown>(path, {
    body: JSON.stringify(input),
    method: "PATCH",
  });

  return parseApiPayload(lockCodeSchema, payload, "lock code");
}

export async function revealLockCode(
  id: ApiIdentifier,
): Promise<RevealedLockCode> {
  const path = `${getServerEnv().LARAVEL_LOCK_CODES_PATH}/${encodeURIComponent(String(id))}/reveal`;
  const payload = await laravelRequest<unknown>(path, { method: "POST" });

  return parseApiPayload(revealedLockCodeSchema, payload, "revealed lock code");
}

export async function deleteLockCode(id: ApiIdentifier): Promise<void> {
  const path = `${getServerEnv().LARAVEL_LOCK_CODES_PATH}/${encodeURIComponent(String(id))}`;

  await laravelRequest<void>(path, { method: "DELETE" });
}
