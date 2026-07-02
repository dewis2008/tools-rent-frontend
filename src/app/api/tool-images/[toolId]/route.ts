import { NextResponse } from "next/server";

import { getServerEnv } from "@/config/env";
import { LaravelApiError, laravelFetch } from "@/lib/server/laravel";

function upstreamImagePath(imageId: string): string {
  const template = getServerEnv().LARAVEL_TOOL_IMAGE_PATH;

  return template.replace(":id", encodeURIComponent(imageId));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ toolId: string }> },
) {
  const { toolId: imageId } = await params;

  try {
    const upstream = await laravelFetch(upstreamImagePath(imageId), {
      auth: "optional",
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

