"use client";

import { MapPin, Minus, Plus } from "lucide-react";
import { useState } from "react";

const VENDOR_PINS = [
  { id: "1", name: "ToolHub LA", lat: "35%", lng: "45%" },
  { id: "2", name: "ProTools Rentals", lat: "22%", lng: "28%" },
  { id: "3", name: "CleanPro Rentals", lat: "68%", lng: "48%" },
  { id: "4", name: "BuildBetter", lat: "60%", lng: "32%" },
  { id: "5", name: "Metro Hardware", lat: "30%", lng: "75%" },
  { id: "6", name: "Apex Equipment", lat: "48%", lng: "70%" },
];

export function MapWidget() {
  const [zoom, setZoom] = useState(1);
  const [activePin, setActivePin] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
      <div className="p-3.5 pb-2">
        <h2 className="text-sm font-bold text-gray-900">Explore in map</h2>
      </div>

      {/* Map Canvas Visual */}
      <div className="relative h-48 w-full overflow-hidden bg-[#EBF0F2]">
        {/* Subtle Map SVG Grid / Streets Graphic */}
        <svg
          className="absolute inset-0 size-full stroke-gray-300/80 stroke-[1.5]"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Main roads */}
          <path d="M-20 40 Q 100 80, 300 45 T 600 90" fill="none" stroke="#D1D5DB" strokeWidth="4" />
          <path d="M60 -20 Q 80 100, 140 250" fill="none" stroke="#D1D5DB" strokeWidth="3" />
          <path d="M220 -20 Q 200 90, 240 250" fill="none" stroke="#D1D5DB" strokeWidth="3.5" />
          <path d="M-20 130 Q 150 150, 400 120" fill="none" stroke="#D1D5DB" strokeWidth="3" />
          <path d="M-10 180 Q 200 160, 400 210" fill="none" stroke="#E5E7EB" strokeWidth="2" />
          {/* Secondary streets */}
          <path d="M20 10 L 280 20 M10 70 L 320 60 M30 110 L 300 115 M10 160 L 340 155" fill="none" stroke="#E5E7EB" strokeWidth="1" />
          <path d="M30 10 L 40 200 M110 5 L 90 200 M170 10 L 190 200 M270 5 L 260 200" fill="none" stroke="#E5E7EB" strokeWidth="1" />
        </svg>

        {/* City / Neighborhood Labels */}
        <span className="pointer-events-none absolute top-7 left-5 text-[10px] font-semibold text-gray-500">
          Beverly Hills
        </span>
        <span className="pointer-events-none absolute top-14 left-24 text-[11px] font-bold text-gray-700">
          Los Angeles
        </span>
        <span className="pointer-events-none absolute bottom-6 left-6 text-[10px] font-semibold text-gray-500">
          Inglewood
        </span>

        {/* Vendor Location Pins */}
        {VENDOR_PINS.map((pin) => (
          <button
            aria-label={pin.name}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125 ${
              pin.id === "1" ? "z-20" : "z-10"
            }`}
            key={pin.id}
            onClick={() => setActivePin(pin.id === activePin ? null : pin.id)}
            style={{ top: pin.lat, left: pin.lng }}
            type="button"
          >
            <div
              className={`flex size-6 items-center justify-center rounded-full shadow-md ${
                pin.id === "1"
                  ? "bg-blue-600 text-white ring-4 ring-blue-400/30"
                  : "bg-gray-950 text-white"
              }`}
            >
              <MapPin className="size-3.5 fill-current" />
            </div>
            {activePin === pin.id && (
              <span className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs">
                {pin.name}
              </span>
            )}
          </button>
        ))}

        {/* Zoom Controls (+ / -) */}
        <div className="absolute top-2 right-2 flex flex-col rounded-md border border-gray-200 bg-white shadow-sm">
          <button
            aria-label="Zoom in"
            className="flex size-6 items-center justify-center border-b border-gray-200 text-gray-700 hover:bg-gray-50"
            onClick={() => setZoom(Math.min(zoom + 0.2, 2))}
            type="button"
          >
            <Plus className="size-3" />
          </button>
          <button
            aria-label="Zoom out"
            className="flex size-6 items-center justify-center text-gray-700 hover:bg-gray-50"
            onClick={() => setZoom(Math.max(zoom - 0.2, 0.8))}
            type="button"
          >
            <Minus className="size-3" />
          </button>
        </div>

        {/* View larger map Button */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
          <button
            className="rounded-full border border-gray-200 bg-white/95 px-3 py-1 text-[11px] font-bold text-gray-800 shadow-sm backdrop-blur-xs transition-colors hover:bg-white"
            type="button"
          >
            View larger map
          </button>
        </div>
      </div>
    </div>
  );
}
