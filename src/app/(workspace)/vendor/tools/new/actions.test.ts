import { beforeEach, describe, expect, it, vi } from "vitest";

import { createToolAction } from "@/app/(workspace)/vendor/tools/new/actions";
import { requireVendor } from "@/features/auth/queries";
import { createTool } from "@/features/tools/api";
import { getMyVendorProfile } from "@/features/vendors/api";

const { redirectMock, revalidatePathMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/features/auth/queries", () => ({ requireVendor: vi.fn() }));
vi.mock("@/features/tools/api", () => ({ createTool: vi.fn() }));
vi.mock("@/features/vendors/api", () => ({ getMyVendorProfile: vi.fn() }));

const requireVendorMock = vi.mocked(requireVendor);
const createToolMock = vi.mocked(createTool);
const getVendorMock = vi.mocked(getMyVendorProfile);
const input = {
  address: "E2E Workshop",
  category_id: "1",
  city: "Vilnius",
  deposit_amount: "40",
  description: "A useful rental tool.",
  price_per_day: "20",
  title: "E2E Tool",
};

beforeEach(() => {
  requireVendorMock.mockReset().mockResolvedValue({} as Awaited<ReturnType<typeof requireVendor>>);
  createToolMock.mockReset().mockResolvedValue({ id: "55" } as Awaited<ReturnType<typeof createTool>>);
  getVendorMock.mockReset().mockResolvedValue({ id: "12" } as Awaited<ReturnType<typeof getMyVendorProfile>>);
  redirectMock.mockClear();
  revalidatePathMock.mockReset();
});

describe("createToolAction", () => {
  it("validates and authenticates before creating a listing", async () => {
    await expect(createToolAction({ ...input, title: "" })).resolves.toMatchObject({ ok: false });
    expect(requireVendorMock).toHaveBeenCalledOnce();
    expect(createToolMock).not.toHaveBeenCalled();
  });

  it("creates a vendor-owned listing and returns its detail id", async () => {
    await expect(createToolAction(input)).resolves.toEqual({ ok: true, toolId: "55" });
    expect(createToolMock).toHaveBeenCalledWith(expect.objectContaining({
      category_id: 1,
      vendor_id: "12",
      price_per_day: 20,
    }));
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor/tools");
  });
});
