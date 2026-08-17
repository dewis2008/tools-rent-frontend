import "server-only";

import { getServerEnv } from "@/config/env";
import { clearSession, getSessionToken } from "@/lib/server/session";

export type LaravelErrorKind =
  | "bad_request"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "validation"
  | "rate_limited"
  | "unavailable"
  | "unexpected";

export type LaravelBackendErrorCode =
  | "bad_request"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "method_not_allowed"
  | "conflict"
  | "payload_too_large"
  | "unsupported_media_type"
  | "validation_failed"
  | "session_expired"
  | "rate_limited"
  | "http_error"
  | "server_error"
  | "service_unavailable"
  | "account_inactive"
  | "invalid_webhook_signature";

export type LaravelErrorCode =
  | LaravelBackendErrorCode
  | "validation"
  | "unavailable"
  | "unexpected";

export type LaravelValidationErrors = Record<string, string[]>;

type LaravelRequestOptions = Omit<RequestInit, "cache"> & {
  auth?: "required" | "optional" | "none";
  cache?: RequestCache;
};

const backendErrorCodes = new Set<LaravelBackendErrorCode>([
  "bad_request",
  "unauthenticated",
  "forbidden",
  "not_found",
  "method_not_allowed",
  "conflict",
  "payload_too_large",
  "unsupported_media_type",
  "validation_failed",
  "session_expired",
  "rate_limited",
  "http_error",
  "server_error",
  "service_unavailable",
  "account_inactive",
  "invalid_webhook_signature",
]);

const normalizedStatuses: Record<number, LaravelErrorKind> = {
  400: "bad_request",
  401: "unauthenticated",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
  419: "unauthenticated",
  422: "validation",
  429: "rate_limited",
  503: "unavailable",
};

const fallbackMessages: Record<LaravelErrorKind, string> = {
  bad_request: "The request could not be processed.",
  unauthenticated: "Your session has expired. Please sign in again.",
  forbidden: "You do not have permission to perform this action.",
  not_found: "The requested resource could not be found.",
  conflict: "The resource changed before the request could be completed.",
  validation: "Please check the submitted information.",
  rate_limited: "Too many requests. Please try again shortly.",
  unavailable: "The service is temporarily unavailable. Please try again.",
  unexpected: "The service could not complete the request.",
};

export class LaravelApiError extends Error {
  readonly code: LaravelErrorCode;
  readonly kind: LaravelErrorKind;
  readonly status: number;
  readonly validationErrors?: LaravelValidationErrors;
  readonly retryAfter?: string;

  constructor({
    code,
    cause,
    kind,
    message,
    retryAfter,
    status,
    validationErrors,
  }: {
    code: LaravelErrorCode;
    cause?: unknown;
    kind: LaravelErrorKind;
    message: string;
    retryAfter?: string;
    status: number;
    validationErrors?: LaravelValidationErrors;
  }) {
    super(message, { cause });
    this.name = "LaravelApiError";
    this.code = code;
    this.kind = kind;
    this.status = status;
    this.retryAfter = retryAfter;
    this.validationErrors = validationErrors;
  }
}

export function getLaravelErrorMessage(error: LaravelApiError): string {
  if (error.kind !== "rate_limited" || !error.retryAfter) {
    return error.message;
  }

  const seconds = Number(error.retryAfter);

  if (Number.isFinite(seconds) && seconds >= 0) {
    const unit = seconds === 1 ? "second" : "seconds";

    return `${error.message} Try again in ${seconds} ${unit}.`;
  }

  return `${error.message} Try again after ${error.retryAfter}.`;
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
  const kind = normalizedStatuses[response.status] ?? "unexpected";
  const payloadCode = isRecord(payload) ? payload.code : undefined;
  const code =
    typeof payloadCode === "string" &&
    backendErrorCodes.has(payloadCode as LaravelBackendErrorCode)
      ? (payloadCode as LaravelBackendErrorCode)
      : kind;
  const message =
    isRecord(payload) && typeof payload.message === "string"
      ? payload.message
      : fallbackMessages[kind];

  return new LaravelApiError({
    code,
    kind,
    message,
    retryAfter: response.headers.get("retry-after") ?? undefined,
    status: response.status,
    validationErrors:
      isRecord(payload) && kind === "validation"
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
      kind: "unauthenticated",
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
      kind: "unavailable",
      message: fallbackMessages.unavailable,
      status: 503,
    });
  }

  if (!response.ok) {
    if ([401, 419].includes(response.status) && auth !== "none") {
      await tryClearExpiredSession();
    }

    throw await toLaravelApiError(response);
  }

  return response;
}

export function isAuthenticationError(
  error: unknown,
): error is LaravelApiError {
  return error instanceof LaravelApiError && error.kind === "unauthenticated";
}

export function isPolicyDeniedError(
  error: unknown,
): error is LaravelApiError {
  return (
    error instanceof LaravelApiError &&
    error.kind === "forbidden" &&
    error.code === "forbidden"
  );
}

export function isMissingResourceError(
  error: unknown,
): error is LaravelApiError {
  return error instanceof LaravelApiError && error.kind === "not_found";
}

export async function laravelRequest<T>(
  path: string,
  options: LaravelRequestOptions = {},
): Promise<T> {
  const response = await laravelFetch(path, options);

  return (await readResponseBody(response)) as T;
}
