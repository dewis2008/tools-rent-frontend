import { render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createGoogleMapsEmbedUrl,
  createGoogleMapsSearchUrl,
  MapWidget,
} from "@/components/home/map-widget";
import { getMapMarkerTools } from "@/components/home/location-utils";

vi.mock("@/config/public-env", () => ({
  publicEnv: { NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: "test-key" },
}));

afterEach(() => {
  Reflect.deleteProperty(window, "google");
});

describe("createGoogleMapsEmbedUrl", () => {
  it("creates a place URL for a tool city in Lithuania", () => {
    const url = new URL(createGoogleMapsEmbedUrl("test-key", "Kaunas"));

    expect(url.origin).toBe("https://www.google.com");
    expect(url.pathname).toBe("/maps/embed/v1/place");
    expect(url.searchParams.get("key")).toBe("test-key");
    expect(url.searchParams.get("q")).toBe("Kaunas, Lithuania");
  });

  it("keeps an explicit country suffix and falls back to Lithuania", () => {
    expect(
      new URL(createGoogleMapsEmbedUrl("test-key", "Vilnius, Lithuania"))
        .searchParams.get("q"),
    ).toBe("Vilnius, Lithuania");
    expect(
      new URL(createGoogleMapsEmbedUrl("test-key", "Lithuania"))
        .searchParams.get("q"),
    ).toBe("Lithuania");
    expect(
      new URL(createGoogleMapsEmbedUrl("test-key")).searchParams.get("q"),
    ).toBe("Lithuania");
  });

  it("uses the same location for the larger-map link", () => {
    const url = new URL(createGoogleMapsSearchUrl("Kaunas"));

    expect(url.searchParams.get("api")).toBe("1");
    expect(url.searchParams.get("query")).toBe("Kaunas, Lithuania");
  });

  it("supports a concrete public address without exposing a tool pickup address", () => {
    const address = "Gedimino pr. 12, Vilnius";

    expect(
      new URL(createGoogleMapsEmbedUrl("test-key", address)).searchParams.get("q"),
    ).toBe(`${address}, Lithuania`);
    expect(
      new URL(createGoogleMapsSearchUrl(address)).searchParams.get("query"),
    ).toBe(`${address}, Lithuania`);
  });
});

describe("getMapMarkerTools", () => {
  it("keeps only tools with both public coordinates", () => {
    expect(
      getMapMarkerTools([
        { id: "1", title: "Drill", pricePerDay: 18, vendorName: "Tools", mapLatitude: 54.7, mapLongitude: 25.3 },
        { id: "2", title: "Saw", pricePerDay: 12, vendorName: "Tools", mapLatitude: 54.7 },
      ]),
    ).toHaveLength(1);
  });
});

describe("MapWidget", () => {
  it("renders a marker for every tool with a complete public coordinate pair", async () => {
    const markerCalls: Array<{ position: { lat: number; lng: number }; title: string }> = [];
    const map = {
      fitBounds: vi.fn(),
      setCenter: vi.fn(),
      setZoom: vi.fn(),
    };
    const Marker = vi.fn((options: (typeof markerCalls)[number]) => {
      markerCalls.push(options);
      return { setMap: vi.fn() };
    });

    window.google = {
      maps: {
        LatLngBounds: vi.fn(() => ({ extend: vi.fn() })),
        Map: vi.fn(() => map),
        Marker,
      },
    } as unknown as typeof window.google;

    render(
      <MapWidget
        tools={[
          {
            id: "1",
            title: "Drill",
            pricePerDay: 18,
            vendorName: "Tools",
            mapLatitude: 54.7,
            mapLongitude: 25.3,
          },
          {
            id: "2",
            title: "Saw",
            pricePerDay: 12,
            vendorName: "Tools",
            mapLatitude: 54.8,
            mapLongitude: 25.4,
          },
          {
            id: "3",
            title: "Missing location",
            pricePerDay: 10,
            vendorName: "Tools",
            mapLatitude: 54.9,
          },
        ]}
      />,
    );

    await waitFor(() => expect(Marker).toHaveBeenCalledTimes(2));
    expect(markerCalls.map(({ position }) => position)).toEqual([
      { lat: 54.7, lng: 25.3 },
      { lat: 54.8, lng: 25.4 },
    ]);
  });
});
