import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  InvalidVerificationUrlError,
  parseVerificationUrl,
} from "@/features/auth/verification-url";

beforeEach(() => {
  process.env.LARAVEL_API_URL = "https://laravel.test";
});

afterEach(() => {
  vi.restoreAllMocks();
});

const validSignedUrl =
  "https://laravel.test/api/v1/auth/email/verify/3/abc123def456?expires=1751538000&signature=signed-hash-here";

describe("parseVerificationUrl", () => {
  it("extracts id, hash, expires, and signature from a valid signed URL", () => {
    const params = parseVerificationUrl(validSignedUrl);

    expect(params).toEqual({
      expires: "1751538000",
      hash: "abc123def456",
      id: "3",
      signature: "signed-hash-here",
    });
  });

  it("decodes URL-encoded path segments", () => {
    const url =
      "https://laravel.test/api/v1/auth/email/verify/3/a%2Bb%3Dc?expires=123&signature=sig";

    expect(parseVerificationUrl(url)).toEqual({
      expires: "123",
      hash: "a+b=c",
      id: "3",
      signature: "sig",
    });
  });

  it("throws for an empty string", () => {
    expect(() => parseVerificationUrl("")).toThrow(InvalidVerificationUrlError);
  });

  it("throws for a malformed URL", () => {
    expect(() => parseVerificationUrl("not-a-url")).toThrow(
      InvalidVerificationUrlError,
    );
  });

  it("throws when the origin does not match the configured Laravel API URL", () => {
    const foreignUrl =
      "https://evil.example/api/v1/auth/email/verify/3/abc?expires=123&signature=sig";

    expect(() => parseVerificationUrl(foreignUrl)).toThrow(
      InvalidVerificationUrlError,
    );
  });

  it("throws when the path does not match the verification route", () => {
    const wrongPath =
      "https://laravel.test/api/v1/auth/login/3/abc?expires=123&signature=sig";

    expect(() => parseVerificationUrl(wrongPath)).toThrow(
      InvalidVerificationUrlError,
    );
  });

  it("throws when expires or signature is missing", () => {
    const missingParams =
      "https://laravel.test/api/v1/auth/email/verify/3/abc";

    expect(() => parseVerificationUrl(missingParams)).toThrow(
      InvalidVerificationUrlError,
    );
  });

  it("throws when only signature is missing", () => {
    const url =
      "https://laravel.test/api/v1/auth/email/verify/3/abc?expires=123";

    expect(() => parseVerificationUrl(url)).toThrow(InvalidVerificationUrlError);
  });
});
