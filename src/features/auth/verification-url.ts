import "server-only";

import { getServerEnv } from "@/config/env";

export type ParsedVerificationParams = {
  expires: string;
  hash: string;
  id: string;
  signature: string;
};

const VERIFICATION_PATH_PATTERN =
  /^\/api\/v1\/auth\/email\/verify\/([^/]+)\/([^/]+)$/;

export class InvalidVerificationUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidVerificationUrlError";
  }
}

export function parseVerificationUrl(
  verificationUrl: string,
): ParsedVerificationParams {
  if (!verificationUrl.trim()) {
    throw new InvalidVerificationUrlError(
      "The verification link is missing.",
    );
  }

  let url: URL;

  try {
    url = new URL(verificationUrl);
  } catch {
    throw new InvalidVerificationUrlError(
      "The verification link is malformed.",
    );
  }

  const base = new URL(getServerEnv().LARAVEL_API_URL);

  if (url.origin !== base.origin) {
    throw new InvalidVerificationUrlError(
      "The verification link does not match the expected origin.",
    );
  }

  const match = VERIFICATION_PATH_PATTERN.exec(url.pathname);

  if (!match) {
    throw new InvalidVerificationUrlError(
      "The verification link has an unexpected structure.",
    );
  }

  const [, id, hash] = match;
  const expires = url.searchParams.get("expires");
  const signature = url.searchParams.get("signature");

  if (!expires || !signature) {
    throw new InvalidVerificationUrlError(
      "The verification link is missing required signed parameters.",
    );
  }

  return {
    expires,
    hash: decodeURIComponent(hash),
    id: decodeURIComponent(id),
    signature,
  };
}
