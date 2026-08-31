import type { ToolItem } from "@/components/home/tool-card";

type Coordinates = {
  latitude: number;
  longitude: number;
};

export const CITY_CENTERS: Record<string, { lat: number; lng: number }> = {
  Vilnius: { lat: 54.6872, lng: 25.2797 },
  Kaunas: { lat: 54.8985, lng: 23.9036 },
  Klaipeda: { lat: 55.7033, lng: 21.1443 },
  Siauliai: { lat: 55.9349, lng: 23.3137 },
};

export const SUPPORTED_CITIES = Object.keys(CITY_CENTERS);

function coordinatesFor(tool: ToolItem): Coordinates | undefined {
  if (
    !Number.isFinite(tool.mapLatitude) ||
    !Number.isFinite(tool.mapLongitude)
  ) {
    return undefined;
  }

  return {
    latitude: tool.mapLatitude as number,
    longitude: tool.mapLongitude as number,
  };
}

export function getMapMarkerTools(tools: ToolItem[]): ToolItem[] {
  return tools.filter((tool) => coordinatesFor(tool));
}

export function findNearestToolCity(
  latitude: number,
  longitude: number,
): string {
  return Object.entries(CITY_CENTERS)
    .map(([city, center]) => {
      const latitudeDelta = center.lat - latitude;
      const longitudeDelta = center.lng - longitude;

      return {
        city,
        distance: latitudeDelta ** 2 + longitudeDelta ** 2,
      };
    })
    .sort((left, right) => left.distance - right.distance)[0].city;
}
