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

import { loginAction } from "@/app/login/actions";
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

const userPayload = (overrides: Record<string, unknown> = {}) => ({
  access_token: "sanctum-token",
  expires_at: new Date(Date.now() + 3600_000).toISOString(),
  token_type: "Bearer",
  user: {
    id: 1,
    name: "Test User",
    email: "test@example.com",
    phone: null,
    role: "customer",
    status: "active",
    email_verified_at: "2026-07-03T10:00:00Z",
    created_at: null,
    updated_at: null,
    ...overrides,
  },
});

beforeEach(() => {
  process.env.LARAVEL_API_URL = "https://laravel.test";
  cookieStore.set.mockReset();
});

function mockLogin(payload: Record<string, unknown>): void {
  server.use(
    http.post("https://laravel.test/api/v1/auth/login", () =>
      HttpResponse.json(payload),
    ),
  );
}

const validCredentials = {
  email: "test@example.com",
  password: "password123",
};

describe("loginAction role-aware redirects", () => {
  it("redirects admins to /admin", async () => {
    mockLogin(userPayload({ id: 1, role: "admin", status: "active" }));

    const result = await loginAction(validCredentials);

    expect(result).toMatchObject({ ok: true, redirectTo: "/admin" });
  });

  it("redirects customers to /account", async () => {
    mockLogin(userPayload({ id: 2, role: "customer", status: "active" }));

    const result = await loginAction(validCredentials);

    expect(result).toMatchObject({ ok: true, redirectTo: "/account" });
  });

  it("redirects active vendors to /vendor", async () => {
    mockLogin(userPayload({ id: 3, role: "vendor", status: "active" }));

    const result = await loginAction(validCredentials);

    expect(result).toMatchObject({ ok: true, redirectTo: "/vendor" });
  });

  it("redirects pending vendors to /vendor/onboarding", async () => {
    mockLogin(userPayload({ id: 4, role: "vendor", status: "pending" }));

    const result = await loginAction(validCredentials);

    expect(result).toMatchObject({ ok: true, redirectTo: "/vendor/onboarding" });
  });
});

describe("loginAction role-aware next path", () => {
  it("honors a next path within the user workspace", async () => {
    mockLogin(userPayload({ id: 1, role: "admin", status: "active" }));

    const result = await loginAction(validCredentials, "/admin/users");

    expect(result).toMatchObject({ ok: true, redirectTo: "/admin/users" });
  });

  it("rejects a next path outside the user workspace", async () => {
    mockLogin(userPayload({ id: 1, role: "admin", status: "active" }));

    const result = await loginAction(validCredentials, "/vendor/tools");

    expect(result).toMatchObject({ ok: true, redirectTo: "/admin" });
  });

  it("rejects a customer next path pointing to vendor workspace", async () => {
    mockLogin(userPayload({ id: 2, role: "customer", status: "active" }));

    const result = await loginAction(validCredentials, "/vendor/bookings");

    expect(result).toMatchObject({ ok: true, redirectTo: "/account" });
  });

  it("rejects a vendor next path pointing to admin workspace", async () => {
    mockLogin(userPayload({ id: 3, role: "vendor", status: "active" }));

    const result = await loginAction(validCredentials, "/admin/users");

    expect(result).toMatchObject({ ok: true, redirectTo: "/vendor" });
  });

  it("honors a customer next path within /account", async () => {
    mockLogin(userPayload({ id: 2, role: "customer", status: "active" }));

    const result = await loginAction(
      validCredentials,
      "/account/bookings/123",
    );

    expect(result).toMatchObject({
      ok: true,
      redirectTo: "/account/bookings/123",
    });
  });
});

describe("loginAction session cookie", () => {
  it("sets the session cookie with the token expiry", async () => {
    const expiresAt = new Date(Date.now() + 3600_000).toISOString();
    mockLogin({
      access_token: "sanctum-token",
      expires_at: expiresAt,
      token_type: "Bearer",
      user: {
        id: 1,
        name: "Admin",
        email: "admin@example.com",
        phone: null,
        role: "admin",
        status: "active",
        email_verified_at: "2026-07-03T10:00:00Z",
        created_at: null,
        updated_at: null,
      },
    });

    await loginAction(validCredentials);

    expect(cookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE_NAME,
      "sanctum-token",
      expect.objectContaining({ maxAge: 3600 }),
    );
  });
});
