import { NextResponse } from "next/server";

import { LaravelApiError, laravelFetch } from "@/lib/server/laravel";

function upstreamImagePath(toolId: string): string {
  const template =
    process.env.LARAVEL_TOOL_IMAGE_PATH ?? "/api/tools/:id/image";

  if (!template.includes(":id")) {
    throw new Error("LARAVEL_TOOL_IMAGE_PATH must contain an :id placeholder.");
  }

  return template.replace(":id", encodeURIComponent(toolId));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ toolId: string }> },
) {
  const { toolId } = await params;

  try {
    const upstream = await laravelFetch(upstreamImagePath(toolId), {
      headers: { Accept: "image/*" },
    });
    const contentType = upstream.headers.get("content-type") ?? "";

    if (!contentType.startsWith("image/")) {
      return NextResponse.json(
        { message: "The upstream response was not an image." },
        { status: 502 },
      );
    }

    const headers = new Headers({
      "Cache-Control": "private, no-store",
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
    });
    const contentLength = upstream.headers.get("content-length");

    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    return new Response(upstream.body, { headers, status: 200 });
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { message: "The tool image could not be loaded." },
      { status: 502 },
    );
  }
}
