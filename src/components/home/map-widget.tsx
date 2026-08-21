import { publicEnv } from "@/config/public-env";

const LOS_ANGELES_CENTER = "34.0522,-118.2437";

export function createGoogleMapsEmbedUrl(apiKey: string) {
  const url = new URL("https://www.google.com/maps/embed/v1/view");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("center", LOS_ANGELES_CENTER);
  url.searchParams.set("zoom", "10");

  return url.toString();
}

export function MapWidget() {
  const apiKey = publicEnv.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
      <div className="p-3.5 pb-2">
        <h2 className="text-sm font-bold text-gray-900">Explore in map</h2>
      </div>

      <div className="relative h-56 w-full overflow-hidden bg-gray-100">
        {apiKey ? (
          <iframe
            allowFullScreen
            className="size-full border-0"
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            src={createGoogleMapsEmbedUrl(apiKey)}
            title="Google Map of Los Angeles"
          />
        ) : (
          <div className="flex size-full items-center justify-center px-6 text-center text-sm text-gray-600">
            Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to display the interactive map.
          </div>
        )}

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <a
            className="rounded-full border border-gray-200 bg-white/95 px-3 py-1 text-[11px] font-bold text-gray-800 shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
            href={`https://www.google.com/maps/search/?api=1&query=${LOS_ANGELES_CENTER}`}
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
