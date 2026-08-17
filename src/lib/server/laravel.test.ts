import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  getLaravelErrorMessage,
  isPolicyDeniedError,
  LaravelApiError,
  laravelRequest,
} from "@/lib/server/laravel";
import { SESSION_COOKIE_NAME } from "@/lib/server/session";

const cookieStore = {
  delete: vi.fn(),
  get: vi.fn(),
  set: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

beforeEach(() => {
  process.env.LARAVEL_API_URL = "https://laravel.test";
  cookieStore.delete.mockReset();
  cookieStore.get.mockReset();
  cookieStore.get.mockReturnValue({ value: "secret-sanctum-token" });
});

describe("laravelRequest", () => {
  it("attaches the bearer token to private requests", async () => {
    server.use(
      http.get("https://laravel.test/api/tools", ({ request }) => {
        expect(request.headers.get("authorization")).toBe(
          "Bearer secret-sanctum-token",
        );
        expect(request.cache).toBe("no-store");

        return HttpResponse.json({ data: [] });
      }),
    );

    await expect(laravelRequest("/api/tools")).resolves.toEqual({ data: [] });
  });

  it("normalizes Laravel validation responses", async () => {
    server.use(
      http.post("https://laravel.test/api/rentals", () =>
        HttpResponse.json(
          {
            errors: { starts_at: ["The start date is required."] },
            message: "The given data was invalid.",
          },
          { status: 422 },
        ),
      ),
    );

    const request = laravelRequest("/api/rentals", { method: "POST" });

    await expect(request).rejects.toMatchObject({
      code: "validation",
      message: "The given data was invalid.",
      status: 422,
      validationErrors: {
        starts_at: ["The start date is required."],
      },
    } satisfies Partial<LaravelApiError>);
  });

  it("clears the session when Laravel rejects an expired token", async () => {
    server.use(
      http.get("https://laravel.test/api/me", () =>
        HttpResponse.json({ message: "Unauthenticated." }, { status: 401 }),
      ),
    );

    await expect(laravelRequest("/api/me")).rejects.toMatchObject({
      code: "unauthenticated",
      status: 401,
    });
    expect(cookieStore.delete).toHaveBeenCalledWith(SESSION_COOKIE_NAME);
  });

  it("keeps rate-limit retry information", async () => {
    server.use(
      http.get("https://laravel.test/api/tools", () =>
        HttpResponse.json(
          { message: "Slow down." },
          { headers: { "Retry-After": "30" }, status: 429 },
        ),
      ),
    );

    const error = await laravelRequest("/api/tools").catch(
      (reason: unknown) => reason,
    );

    expect(error).toMatchObject({
      code: "rate_limited",
      retryAfter: "30",
      status: 429,
    });
    expect(getLaravelErrorMessage(error as LaravelApiError)).toBe(
      "Slow down. Try again in 30 seconds.",
    );
  });

  it("preserves backend error codes without treating account state as policy denial", async () => {
    server.use(
      http.get("https://laravel.test/api/admin", () =>
        HttpResponse.json(
          {
            code: "account_inactive",
            message: "Your account is not active.",
          },
          { status: 403 },
        ),
      ),
    );

    const error = await laravelRequest("/api/admin").catch(
      (reason: unknown) => reason,
    );

    expect(error).toMatchObject({
      code: "account_inactive",
      kind: "forbidden",
      status: 403,
    });
    expect(isPolicyDeniedError(error)).toBe(false);
  });

  it("recognizes explicit Laravel policy denials", async () => {
    server.use(
      http.get("https://laravel.test/api/admin", () =>
        HttpResponse.json(
          { code: "forbidden", message: "This action is unauthorized." },
          { status: 403 },
        ),
      ),
    );

    const error = await laravelRequest("/api/admin").catch(
      (reason: unknown) => reason,
    );

    expect(isPolicyDeniedError(error)).toBe(true);
  });
});
