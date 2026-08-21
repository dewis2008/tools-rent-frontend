import { describe, expect, it } from "vitest";

import { createGoogleMapsEmbedUrl } from "@/components/home/map-widget";

describe("createGoogleMapsEmbedUrl", () => {
  it("creates a Google Maps Embed API view URL centered on Los Angeles", () => {
    const url = new URL(createGoogleMapsEmbedUrl("test-key"));

    expect(url.origin).toBe("https://www.google.com");
    expect(url.pathname).toBe("/maps/embed/v1/view");
    expect(url.searchParams.get("key")).toBe("test-key");
    expect(url.searchParams.get("center")).toBe("34.0522,-118.2437");
    expect(url.searchParams.get("zoom")).toBe("10");
  });
});
