import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  computeSessionMaxAge,
  FALLBACK_SESSION_MAX_AGE,
  resolveSessionExpiry,
  SESSION_COOKIE_NAME,
  setSessionToken,
} from "@/lib/server/session";

const cookieStore = {
  delete: vi.fn(),
  get: vi.fn(),
  set: vi.fn(),
};

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
}));

const NOW = new Date("2026-07-03T12:00:00.000Z");

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  cookieStore.delete.mockReset();
  cookieStore.get.mockReset();
  cookieStore.set.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("resolveSessionExpiry", () => {
  it("returns null for absent values", () => {
    expect(resolveSessionExpiry(undefined)).toBeNull();
    expect(resolveSessionExpiry(null)).toBeNull();
  });

  it("returns null for unparseable timestamps", () => {
    expect(resolveSessionExpiry("not-a-date")).toBeNull();
    expect(resolveSessionExpiry("")).toBeNull();
  });

  it("parses ISO strings and Date instances", () => {
    const iso = "2026-07-10T12:00:00.000Z";

    expect(resolveSessionExpiry(iso)).toEqual(new Date(iso));
    expect(resolveSessionExpiry(new Date(iso))).toEqual(new Date(iso));
  });
});

describe("computeSessionMaxAge", () => {
  it("uses the exact seconds until a future expiry", () => {
    expect(
      computeSessionMaxAge(new Date("2026-07-03T12:05:30.000Z")),
    ).toBe(330);
  });

  it("rounds partial seconds up", () => {
    expect(
      computeSessionMaxAge(new Date("2026-07-03T12:00:00.500Z")),
    ).toBe(1);
  });

  it("falls back to the default when expiry is absent", () => {
    expect(computeSessionMaxAge(undefined)).toBe(FALLBACK_SESSION_MAX_AGE);
    expect(computeSessionMaxAge(null)).toBe(FALLBACK_SESSION_MAX_AGE);
  });

  it("falls back to the default for invalid timestamps", () => {
    expect(computeSessionMaxAge("not-a-date")).toBe(FALLBACK_SESSION_MAX_AGE);
  });

  it("falls back to the default when expiry is already in the past", () => {
    expect(
      computeSessionMaxAge(new Date("2026-07-03T11:00:00.000Z")),
    ).toBe(FALLBACK_SESSION_MAX_AGE);
  });
});

describe("setSessionToken", () => {
  it("sets a cookie whose maxAge matches the token expiry", async () => {
    await setSessionToken(
      "sanctum-token",
      new Date("2026-07-03T13:00:00.000Z").toISOString(),
    );

    expect(cookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE_NAME,
      "sanctum-token",
      expect.objectContaining({ maxAge: 3600 }),
    );
  });

  it("uses the fallback maxAge when no expiry is provided", async () => {
    await setSessionToken("sanctum-token");

    expect(cookieStore.set).toHaveBeenCalledWith(
      SESSION_COOKIE_NAME,
      "sanctum-token",
      expect.objectContaining({ maxAge: FALLBACK_SESSION_MAX_AGE }),
    );
  });

  it("rejects an empty token", async () => {
    await expect(setSessionToken("   ")).rejects.toThrow(
      "Cannot create a session with an empty token.",
    );
    expect(cookieStore.set).not.toHaveBeenCalled();
  });
});
