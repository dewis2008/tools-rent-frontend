"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, Truck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  findNearestToolCity,
  SUPPORTED_CITIES,
} from "@/components/home/location-utils";
import type { ToolItem } from "@/components/home/tool-card";

export function FiltersSidebar({
  initialTools = [],
  location,
}: {
  initialTools?: ToolItem[];
  location?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [distance, setDistance] = useState(25);
  const [locationOpen, setLocationOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(false);
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [conditionOpen, setConditionOpen] = useState(false);
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [locationStatus, setLocationStatus] = useState<"idle" | "loading" | "error">("idle");
  const hasRequestedLocation = useRef(false);

  const [minPrice, setMinPrice] = useState(searchParams.get("min_price") ?? "10");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("max_price") ?? "200");
  const displayedLocation =
    location?.trim() || searchParams.get("city")?.trim() || "Lithuania";
  const selectedCity = searchParams.get("city")?.trim() ?? "";
  const cities = Array.from(
    new Set([
      ...SUPPORTED_CITIES,
      ...initialTools.map((tool) => tool.city?.trim()).filter(Boolean),
    ]),
  );

  const updateCity = useCallback((city: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (city) params.set("city", city);
    else params.delete("city");
    params.delete("page");
    const query = params.toString();
    router.replace(query ? `/?${query}` : "/");
  }, [router, searchParams]);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus("error");
      return;
    }

    setLocationStatus("loading");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const city = findNearestToolCity(coords.latitude, coords.longitude);
        updateCity(city);
        setLocationStatus("idle");
      },
      () => setLocationStatus("error"),
      { maximumAge: 300_000, timeout: 8_000 },
    );
  }, [updateCity]);

  useEffect(() => {
    if (selectedCity || hasRequestedLocation.current) return;

    hasRequestedLocation.current = true;
    requestLocation();
  }, [requestLocation, selectedCity]);

  const handlePriceApply = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (minPrice) params.set("min_price", minPrice);
    else params.delete("min_price");

    if (maxPrice) params.set("max_price", maxPrice);
    else params.delete("max_price");

    router.push(`/?${params.toString()}`);
  };

  return (
    <aside className="w-full space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-2xs">
      {/* Filters Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="text-sm font-bold text-gray-900">Filters</h2>
        <Link
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline"
          href="/"
        >
          Clear all
        </Link>
      </div>

      {/* Location Filter Section */}
      <div className="border-b border-gray-100 pb-4">
        <button
          className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-gray-900"
          onClick={() => setLocationOpen(!locationOpen)}
          type="button"
        >
          <span>Location</span>
          {locationOpen ? (
            <ChevronUp className="size-4 text-gray-400" />
          ) : (
            <ChevronDown className="size-4 text-gray-400" />
          )}
        </button>
        {locationOpen && (
          <div className="mt-2 space-y-2.5">
            <p className="text-xs text-gray-600">{displayedLocation}</p>
            {cities.length > 0 && (
              <label className="block text-xs text-gray-500" htmlFor="city-select">
                <span className="sr-only">Choose city</span>
                <select
                  className="mt-1 w-full rounded-md border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700"
                  id="city-select"
                  onChange={(event) => updateCity(event.target.value)}
                  value={selectedCity}
                >
                  <option value="">All cities</option>
                  {cities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline disabled:cursor-wait disabled:opacity-60"
              disabled={locationStatus === "loading"}
              onClick={requestLocation}
              type="button"
            >
              {locationStatus === "loading" ? "Finding you…" : "Use my location"}
            </button>
            {locationStatus === "error" && (
              <p className="text-[11px] text-gray-500">
                Location unavailable. Choose a city manually.
              </p>
            )}
            <div className="space-y-1">
              <input
                aria-label="Distance range"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-gray-200 accent-[#F3AA18]"
                max="50"
                min="5"
                onChange={(e) => setDistance(Number(e.target.value))}
                type="range"
                value={distance}
              />
              <div className="flex justify-between text-[11px] text-gray-400">
                <span>5 km</span>
                <span>50 km</span>
              </div>
            </div>
            <p className="text-xs text-gray-500">Within {distance} kilometers</p>
          </div>
        )}
      </div>

      {/* Price Per Day Section */}
      <div className="border-b border-gray-100 pb-4">
        <button
          className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-gray-900"
          onClick={() => setPriceOpen(!priceOpen)}
          type="button"
        >
          <span>Price per day</span>
          {priceOpen ? (
            <ChevronUp className="size-4 text-gray-400" />
          ) : (
            <ChevronDown className="size-4 text-gray-400" />
          )}
        </button>
        <p className="text-xs text-gray-500">
          ${minPrice} - ${maxPrice}+
        </p>
        {priceOpen && (
          <div className="mt-3 space-y-2 pt-1">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="text-[10px] text-gray-500" htmlFor="min_price">
                  Min ($)
                </label>
                <input
                  className="w-full rounded-md border border-gray-200 px-2 py-1 text-xs"
                  id="min_price"
                  onChange={(e) => setMinPrice(e.target.value)}
                  type="number"
                  value={minPrice}
                />
              </div>
              <div className="flex-1">
                <label className="text-[10px] text-gray-500" htmlFor="max_price">
                  Max ($)
                </label>
                <input
                  className="w-full rounded-md border border-gray-200 px-2 py-1 text-xs"
                  id="max_price"
                  onChange={(e) => setMaxPrice(e.target.value)}
                  type="number"
                  value={maxPrice}
                />
              </div>
            </div>
            <button
              className="w-full rounded-md bg-gray-900 py-1 text-xs font-semibold text-white transition-colors hover:bg-gray-800"
              onClick={handlePriceApply}
              type="button"
            >
              Apply Price
            </button>
          </div>
        )}
      </div>

      {/* Availability Section */}
      <div className="border-b border-gray-100 pb-4">
        <button
          className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-gray-900"
          onClick={() => setAvailabilityOpen(!availabilityOpen)}
          type="button"
        >
          <span>Availability</span>
          {availabilityOpen ? (
            <ChevronUp className="size-4 text-gray-400" />
          ) : (
            <ChevronDown className="size-4 text-gray-400" />
          )}
        </button>
        <p className="text-xs text-gray-500">Any time</p>
      </div>

      {/* Condition Section */}
      <div className="border-b border-gray-100 pb-4">
        <button
          className="flex w-full items-center justify-between py-1 text-left text-xs font-semibold text-gray-900"
          onClick={() => setConditionOpen(!conditionOpen)}
          type="button"
        >
          <span>Condition</span>
          {conditionOpen ? (
            <ChevronUp className="size-4 text-gray-400" />
          ) : (
            <ChevronDown className="size-4 text-gray-400" />
          )}
        </button>
        <p className="text-xs text-gray-500">Any condition</p>
      </div>

      {/* Delivery Available Toggle */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <Truck className="size-4 text-gray-600" />
          <span className="text-xs font-medium text-gray-800">
            Delivery available
          </span>
        </div>
        <button
          aria-checked={deliveryAvailable}
          aria-label="Toggle delivery available"
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
            deliveryAvailable ? "bg-[#F3AA18]" : "bg-gray-300"
          }`}
          onClick={() => setDeliveryAvailable(!deliveryAvailable)}
          role="switch"
          type="button"
        >
          <span
            className={`pointer-events-none inline-block size-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
              deliveryAvailable ? "translate-x-4" : "translate-x-0"
            }`}
          />
        </button>
      </div>
    </aside>
  );
}
