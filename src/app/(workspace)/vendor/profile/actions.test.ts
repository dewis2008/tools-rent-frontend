import { beforeEach, describe, expect, it, vi } from "vitest";

import { updateVendorProfileAction } from "@/app/(workspace)/vendor/profile/actions";
import { getMyVendorProfile, updateVendor } from "@/features/vendors/api";

const { revalidatePathMock } = vi.hoisted(() => ({ revalidatePathMock: vi.fn() }));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/vendors/api", () => ({
  getMyVendorProfile: vi.fn(),
  updateVendor: vi.fn(),
}));

const getVendorMock = vi.mocked(getMyVendorProfile);
const updateVendorMock = vi.mocked(updateVendor);
const input = {
  business_name: "Updated Workshop",
  company_code: "E2E-2",
  vat_code: "LT-E2E-2",
};

beforeEach(() => {
  getVendorMock.mockReset().mockResolvedValue({ id: "12" } as Awaited<ReturnType<typeof getMyVendorProfile>>);
  updateVendorMock.mockReset().mockResolvedValue({
    verification_status: "pending",
  } as Awaited<ReturnType<typeof updateVendor>>);
  revalidatePathMock.mockReset();
});

describe("updateVendorProfileAction", () => {
  it("reports missing vendor profiles without calling the update API", async () => {
    getVendorMock.mockResolvedValue(null);

    await expect(updateVendorProfileAction(input)).resolves.toMatchObject({ ok: false });
    expect(updateVendorMock).not.toHaveBeenCalled();
  });

  it("updates the current profile and revalidates vendor surfaces", async () => {
    await expect(updateVendorProfileAction(input)).resolves.toMatchObject({
      ok: true,
      verificationStatus: "pending",
    });
    expect(updateVendorMock).toHaveBeenCalledWith("12", input);
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor/profile");
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor/onboarding");
  });
});
