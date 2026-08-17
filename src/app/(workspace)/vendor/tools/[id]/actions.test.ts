import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  deleteToolAction,
  updateToolAction,
} from "@/app/(workspace)/vendor/tools/[id]/actions";
import { requireVendor } from "@/features/auth/queries";
import { deleteTool, getTool, updateTool } from "@/features/tools/api";
import { getMyVendorProfile } from "@/features/vendors/api";

const { revalidatePathMock } = vi.hoisted(() => ({ revalidatePathMock: vi.fn() }));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/auth/queries", () => ({ requireVendor: vi.fn() }));
vi.mock("@/features/tools/api", () => ({ deleteTool: vi.fn(), getTool: vi.fn(), updateTool: vi.fn() }));
vi.mock("@/features/vendors/api", () => ({ getMyVendorProfile: vi.fn() }));

const requireVendorMock = vi.mocked(requireVendor);
const deleteToolMock = vi.mocked(deleteTool);
const getToolMock = vi.mocked(getTool);
const updateToolMock = vi.mocked(updateTool);
const getVendorMock = vi.mocked(getMyVendorProfile);
const input = {
  address: "E2E Workshop",
  category_id: "1",
  city: "Vilnius",
  deposit_amount: "40",
  description: "Updated tool.",
  price_per_day: "20",
  title: "E2E Tool Updated",
};

beforeEach(() => {
  requireVendorMock.mockReset().mockResolvedValue({} as Awaited<ReturnType<typeof requireVendor>>);
  deleteToolMock.mockReset().mockResolvedValue();
  getToolMock.mockReset().mockResolvedValue({ id: "55", vendor_id: "12" } as Awaited<ReturnType<typeof getTool>>);
  updateToolMock.mockReset().mockResolvedValue({ id: "55" } as Awaited<ReturnType<typeof updateTool>>);
  getVendorMock.mockReset().mockResolvedValue({ id: "12" } as Awaited<ReturnType<typeof getMyVendorProfile>>);
  revalidatePathMock.mockReset();
});

describe("vendor tool edit actions", () => {
  it("rejects edits to a tool owned by another vendor", async () => {
    getToolMock.mockResolvedValue({ id: "55", vendor_id: "99" } as Awaited<ReturnType<typeof getTool>>);

    await expect(updateToolAction("55", input)).resolves.toMatchObject({ ok: false });
    expect(updateToolMock).not.toHaveBeenCalled();
  });

  it("updates an owned tool and revalidates its detail route", async () => {
    await expect(updateToolAction("55", input)).resolves.toMatchObject({ ok: true });
    expect(updateToolMock).toHaveBeenCalledWith("55", expect.objectContaining({ title: "E2E Tool Updated" }));
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor/tools/55");
  });

  it("deletes an owned tool and returns success for client navigation", async () => {
    await expect(deleteToolAction("55")).resolves.toMatchObject({ ok: true });
    expect(deleteToolMock).toHaveBeenCalledWith("55");
  });
});
