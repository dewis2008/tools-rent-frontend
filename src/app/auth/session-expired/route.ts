import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { clearSession } from "@/lib/server/session";

function safeRedirectPath(value: string | null): string {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/login";
}

export async function GET(request: NextRequest) {
  await clearSession();

  return NextResponse.redirect(
    new URL(safeRedirectPath(request.nextUrl.searchParams.get("next")), request.url),
  );
}
