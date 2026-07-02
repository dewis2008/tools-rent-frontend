import "server-only";

import { getServerEnv } from "@/config/env";
import { clearSession, getSessionToken } from "@/lib/server/session";

export type LaravelErrorCode =
  | "unauthenticated"
  | "forbidden"
  | "conflict"
  | "validation"
  | "rate_limited"
  | "unavailable"
  | "unexpected";

export type LaravelValidationErrors = Record<string, string[]>;

type LaravelRequestOptions = Omit<RequestInit, "cache"> & {
  auth?: "required" | "optional" | "none";
  cache?: RequestCache;
};

const normalizedStatuses: Record<number, LaravelErrorCode> = {
  401: "unauthenticated",
  403: "forbidden",
  409: "conflict",
  422: "validation",
  429: "rate_limited",
};

const fallbackMessages: Record<LaravelErrorCode, string> = {
  unauthenticated: "Your session has expired. Please sign in again.",
  forbidden: "You do not have permission to perform this action.",
  conflict: "The resource changed before the request could be completed.",
  validation: "Please check the submitted information.",
  rate_limited: "Too many requests. Please try again shortly.",
  unavailable: "The service is temporarily unavailable. Please try again.",
  unexpected: "The service could not complete the request.",
};

export class LaravelApiError extends Error {
  readonly code: LaravelErrorCode;
  readonly status: number;
  readonly validationErrors?: LaravelValidationErrors;
  readonly retryAfter?: string;

  constructor({
    code,
    cause,
    message,
    retryAfter,
    status,
    validationErrors,
  }: {
    code: LaravelErrorCode;
    cause?: unknown;
    message: string;
    retryAfter?: string;
    status: number;
    validationErrors?: LaravelValidationErrors;
  }) {
    super(message, { cause });
    this.name = "LaravelApiError";
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
    this.validationErrors = validationErrors;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeValidationErrors(
  errors: unknown,
): LaravelValidationErrors | undefined {
  if (!isRecord(errors)) {
    return undefined;
  }

  const normalized = Object.entries(errors).reduce<LaravelValidationErrors>(
    (result, [field, messages]) => {
      if (Array.isArray(messages)) {
        result[field] = messages.map(String);
      } else if (typeof messages === "string") {
        result[field] = [messages];
      }

      return result;
    },
    {},
  );

  return Object.keys(normalized).length > 0 ? normalized : undefined;
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }

  const text = await response.text();

  return text || undefined;
}

async function toLaravelApiError(response: Response): Promise<LaravelApiError> {
  const payload = await readResponseBody(response);
  const code = normalizedStatuses[response.status] ?? "unexpected";
  const message =
    isRecord(payload) && typeof payload.message === "string"
      ? payload.message
      : fallbackMessages[code];

  return new LaravelApiError({
    code,
    message,
    retryAfter: response.headers.get("retry-after") ?? undefined,
    status: response.status,
    validationErrors:
      isRecord(payload) && code === "validation"
        ? normalizeValidationErrors(payload.errors)
        : undefined,
  });
}

function getLaravelUrl(path: string): URL {
  const base = new URL(getServerEnv().LARAVEL_API_URL);
  const url = new URL(path, `${base.origin}/`);

  if (url.origin !== base.origin) {
    throw new Error("Laravel request paths must stay on the configured origin.");
  }

  return url;
}

async function tryClearExpiredSession(): Promise<void> {
  try {
    await clearSession();
  } catch {
    // Server Components cannot mutate cookies. Their 401 boundary redirects to
    // /auth/session-expired, where the route handler performs the deletion.
  }
}

export async function laravelFetch(
  path: string,
  options: LaravelRequestOptions = {},
): Promise<Response> {
  const { auth = "required", headers: initialHeaders, ...requestOptions } =
    options;
  const token = auth === "none" ? null : await getSessionToken();

  if (auth === "required" && !token) {
    throw new LaravelApiError({
      code: "unauthenticated",
      message: fallbackMessages.unauthenticated,
      status: 401,
    });
  }

  const headers = new Headers(initialHeaders);
  headers.set("Accept", headers.get("Accept") ?? "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (
    requestOptions.body &&
    !(requestOptions.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(getLaravelUrl(path), {
      ...requestOptions,
      cache: auth === "none" ? options.cache : "no-store",
      headers,
    });
  } catch (error) {
    throw new LaravelApiError({
      cause: error,
      code: "unavailable",
      message: fallbackMessages.unavailable,
      status: 503,
    });
  }

  if (!response.ok) {
    if (response.status === 401 && auth !== "none") {
      await tryClearExpiredSession();
    }

    throw await toLaravelApiError(response);
  }

  return response;
}

export async function laravelRequest<T>(
  path: string,
  options: LaravelRequestOptions = {},
): Promise<T> {
  const response = await laravelFetch(path, options);

  return (await readResponseBody(response)) as T;
}
