import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FiltersSidebar } from "@/components/home/filters-sidebar";

const push = vi.fn();
const replace = vi.fn();
const searchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace }),
  useSearchParams: () => searchParams,
}));

afterEach(() => {
  Reflect.deleteProperty(navigator, "geolocation");
  Array.from(searchParams.keys()).forEach((key) => searchParams.delete(key));
  push.mockReset();
  replace.mockReset();
});

describe("FiltersSidebar", () => {
  it("renders location slider, sections, and delivery toggle", async () => {
    const user = userEvent.setup();
    render(<FiltersSidebar location="Kaunas" />);

    expect(screen.getByText("Filters")).toBeInTheDocument();
    expect(screen.getByText("Location")).toBeInTheDocument();
    expect(screen.getByText("Kaunas", { selector: "p" })).toBeInTheDocument();
    expect(screen.getByText("Within 25 kilometers")).toBeInTheDocument();
    expect(screen.getByText("Delivery available")).toBeInTheDocument();

    const deliverySwitch = screen.getByRole("switch");
    expect(deliverySwitch).toHaveAttribute("aria-checked", "true");
    await user.click(deliverySwitch);
    expect(deliverySwitch).toHaveAttribute("aria-checked", "false");
  });

  it("uses GPS to choose the nearest tool city", async () => {
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: (success: PositionCallback) =>
          success({
            coords: {
              latitude: 54.9,
              longitude: 23.91,
            } as GeolocationCoordinates,
          } as GeolocationPosition),
      },
    });

    render(
      <FiltersSidebar
        initialTools={[
          {
            city: "Vilnius",
            id: "vilnius-tool",
            mapLatitude: 54.6872,
            mapLongitude: 25.2797,
            pricePerDay: 18,
            title: "Drill",
            vendorName: "Tools",
          },
        ]}
      />,
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/?city=Kaunas"));
  });

  it("does not request or overwrite an explicit city", () => {
    searchParams.set("city", "Vilnius");
    const getCurrentPosition = vi.fn();
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    render(<FiltersSidebar location="Vilnius" />);

    expect(getCurrentPosition).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });

  it("keeps the catalog usable after unavailable GPS and supports manual city selection", async () => {
    const user = userEvent.setup();
    render(<FiltersSidebar />);

    await waitFor(() =>
      expect(screen.getByText("Location unavailable. Choose a city manually.")).toBeInTheDocument(),
    );
    await user.selectOptions(screen.getByRole("combobox"), "Kaunas");

    expect(replace).toHaveBeenCalledWith("/?city=Kaunas");
  });

  it("preserves other query filters and resets pagination after GPS selection", async () => {
    searchParams.set("min_price", "20");
    searchParams.set("max_price", "100");
    searchParams.set("page", "3");
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: {
        getCurrentPosition: (success: PositionCallback) =>
          success({
            coords: {
              latitude: 54.9,
              longitude: 23.91,
            } as GeolocationCoordinates,
          } as GeolocationPosition),
      },
    });

    render(<FiltersSidebar />);

    await waitFor(() =>
      expect(replace).toHaveBeenCalledWith(
        "/?min_price=20&max_price=100&city=Kaunas",
      ),
    );
  });
});
