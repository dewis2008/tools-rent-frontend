"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  CITY_CENTERS,
  getMapMarkerTools,
} from "@/components/home/location-utils";
import type { ToolItem } from "@/components/home/tool-card";
import { publicEnv } from "@/config/public-env";

const DEFAULT_MAP_LOCATION = "Lithuania";
const DEFAULT_CENTER = { lat: 55.1694, lng: 23.8813 };

type GoogleMap = {
  fitBounds: (bounds: GoogleLatLngBounds) => void;
  setCenter: (center: { lat: number; lng: number }) => void;
  setZoom: (zoom: number) => void;
};

type GoogleMarker = { setMap: (map: GoogleMap | null) => void };

type GoogleLatLngBounds = {
  extend: (position: { lat: number; lng: number }) => void;
};

type GoogleMapsApi = {
  maps: {
    LatLngBounds: new () => GoogleLatLngBounds;
    Map: new (
      element: HTMLElement,
      options: { center: { lat: number; lng: number }; zoom: number },
    ) => GoogleMap;
    Marker: new (options: {
      map: GoogleMap;
      position: { lat: number; lng: number };
      title: string;
    }) => GoogleMarker;
  };
};

declare global {
  interface Window {
    google?: GoogleMapsApi;
  }
}

let googleMapsLoader: Promise<GoogleMapsApi> | undefined;

function loadGoogleMaps(apiKey: string): Promise<GoogleMapsApi> {
  if (window.google?.maps) return Promise.resolve(window.google);

  if (!googleMapsLoader) {
    googleMapsLoader = new Promise((resolve, reject) => {
      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[data-tool-rent-google-maps="true"]',
      );
      const handleLoad = () => {
        if (window.google?.maps) resolve(window.google);
        else reject(new Error("Google Maps API did not initialize."));
      };

      if (existingScript) {
        existingScript.addEventListener("load", handleLoad, { once: true });
        existingScript.addEventListener(
          "error",
          () => reject(new Error("Google Maps failed to load.")),
          { once: true },
        );
        return;
      }

      const script = document.createElement("script");
      script.async = true;
      script.dataset.toolRentGoogleMaps = "true";
      script.defer = true;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}`;
      script.addEventListener("load", handleLoad, { once: true });
      script.addEventListener(
        "error",
        () => reject(new Error("Google Maps failed to load.")),
        { once: true },
      );
      document.head.append(script);
    });
  }

  return googleMapsLoader;
}

function getMapLocation(location?: string) {
  const value = location?.trim();

  if (!value) return DEFAULT_MAP_LOCATION;
  if (/^(?:lithuania|lietuva)$/i.test(value)) return value;
  if (/(?:,|\s)(?:lithuania|lietuva)$/i.test(value)) return value;

  return `${value}, Lithuania`;
}

function getCityCenter(location?: string) {
  const city = location?.trim().toLowerCase();
  const entry = Object.entries(CITY_CENTERS).find(
    ([name]) => name.toLowerCase() === city,
  );

  return entry?.[1] || DEFAULT_CENTER;
}

export function createGoogleMapsEmbedUrl(apiKey: string, location?: string) {
  const url = new URL("https://www.google.com/maps/embed/v1/place");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("q", getMapLocation(location));

  return url.toString();
}

export function createGoogleMapsSearchUrl(location?: string) {
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", getMapLocation(location));

  return url.toString();
}

export function MapWidget({
  location,
  selectedToolId,
  tools = [],
}: {
  location?: string;
  selectedToolId?: string;
  tools?: ToolItem[];
}) {
  const apiKey = publicEnv.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapLocation = getMapLocation(location);
  const mapElementRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);
  const markerTools = useMemo(() => getMapMarkerTools(tools), [tools]);

  useEffect(() => {
    if (!apiKey || !mapElementRef.current) return;

    let disposed = false;
    let markers: GoogleMarker[] = [];

    loadGoogleMaps(apiKey)
      .then((google) => {
        if (disposed || !mapElementRef.current) return;

        const map = new google.maps.Map(mapElementRef.current, {
          center: getCityCenter(location),
          zoom: markerTools.length > 1 ? 11 : 13,
        });
        markers = markerTools.map(
          (tool) =>
            new google.maps.Marker({
              map,
              position: {
                lat: tool.mapLatitude as number,
                lng: tool.mapLongitude as number,
              },
              title: tool.title,
            }),
        );

        if (markers.length > 1) {
          const bounds = new google.maps.LatLngBounds();
          markerTools.forEach((tool) => {
            bounds.extend({
              lat: tool.mapLatitude as number,
              lng: tool.mapLongitude as number,
            });
          });
          map.fitBounds(bounds);
        } else if (markers.length === 1) {
          const tool = markerTools[0];
          map.setCenter({
            lat: tool.mapLatitude as number,
            lng: tool.mapLongitude as number,
          });
        }

        const selectedTool = markerTools.find((tool) => tool.id === selectedToolId);
        if (selectedTool) {
          map.setCenter({
            lat: selectedTool.mapLatitude as number,
            lng: selectedTool.mapLongitude as number,
          });
          map.setZoom(14);
        }
        setMapError(false);
      })
      .catch(() => {
        if (!disposed) setMapError(true);
      });

    return () => {
      disposed = true;
      markers.forEach((marker) => marker.setMap(null));
    };
  }, [apiKey, location, markerTools, selectedToolId]);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
      <div className="p-3.5 pb-2">
        <h2 className="text-sm font-bold text-gray-900">Explore in map</h2>
        <p className="mt-0.5 text-xs text-gray-500">{mapLocation}</p>
      </div>

      <div className="relative h-56 w-full overflow-hidden bg-gray-100">
        {apiKey && !mapError ? (
          <div ref={mapElementRef} aria-label="Map of available tools" className="size-full" />
        ) : apiKey ? (
          <div className="flex size-full items-center justify-center px-6 text-center text-sm text-gray-600">
            The map is temporarily unavailable. Use the larger map link below.
          </div>
        ) : (
          <div className="flex size-full items-center justify-center px-6 text-center text-sm text-gray-600">
            Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to display the interactive map.
          </div>
        )}

        {apiKey && markerTools.length === 0 && !mapError && (
          <p className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-white/95 px-3 py-1 text-[11px] text-gray-600 shadow-sm">
            No public tool locations available yet.
          </p>
        )}

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <a
            className="rounded-full border border-gray-200 bg-white/95 px-3 py-1 text-[11px] font-bold text-gray-800 shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
            href={createGoogleMapsSearchUrl(mapLocation)}
            rel="noreferrer"
            target="_blank"
          >
            View larger map
          </a>
        </div>
      </div>
    </div>
  );
}
