import "server-only";

import type { z } from "zod";

export class ApiContractError extends Error {
  constructor(resource: string, cause: z.ZodError) {
    super(`The API returned an invalid ${resource}.`, { cause });
    this.name = "ApiContractError";
  }
}

export function parseApiPayload<T>(
  schema: z.ZodType<T>,
  payload: unknown,
  resource: string,
): T {
  const result = schema.safeParse(payload);

  if (!result.success) {
    throw new ApiContractError(resource, result.error);
  }

  return result.data;
}
