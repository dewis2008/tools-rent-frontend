import { beforeEach, describe, expect, it, vi } from "vitest";

const { getPublicVendorMock, notFoundMock } = vi.hoisted(() => ({
  getPublicVendorMock: vi.fn(),
  notFoundMock: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

vi.mock("next/navigation", () => ({ notFound: notFoundMock }));
vi.mock("@/features/vendors/api", () => ({ getPublicVendor: getPublicVendorMock }));

import { getPublicVendorProfile } from "@/features/vendors/queries";
import { LaravelApiError } from "@/lib/server/laravel";

beforeEach(() => {
  getPublicVendorMock.mockReset();
  notFoundMock.mockClear();
});

describe("getPublicVendorProfile", () => {
  it("maps a missing public vendor to notFound", async () => {
    getPublicVendorMock.mockRejectedValue(
      new LaravelApiError({
        code: "not_found",
        kind: "not_found",
        message: "Vendor not found.",
        status: 404,
      }),
    );

    await expect(getPublicVendorProfile("missing")).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFoundMock).toHaveBeenCalledOnce();
  });
});
