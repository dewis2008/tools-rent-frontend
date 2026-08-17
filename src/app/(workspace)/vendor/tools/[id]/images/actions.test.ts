import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  deleteToolImageAction,
  setMainToolImageAction,
  uploadToolImageAction,
} from "@/app/(workspace)/vendor/tools/[id]/images/actions";
import { requireVendor } from "@/features/auth/queries";
import {
  createToolImage,
  deleteToolImage,
  updateToolImage,
} from "@/features/tool-images/api";
import { getTool } from "@/features/tools/api";
import { getMyVendorProfile } from "@/features/vendors/api";

const { revalidatePathMock } = vi.hoisted(() => ({ revalidatePathMock: vi.fn() }));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/auth/queries", () => ({ requireVendor: vi.fn() }));
vi.mock("@/features/tool-images/api", () => ({
  createToolImage: vi.fn(),
  deleteToolImage: vi.fn(),
  updateToolImage: vi.fn(),
}));
vi.mock("@/features/tools/api", () => ({ getTool: vi.fn() }));
vi.mock("@/features/vendors/api", () => ({ getMyVendorProfile: vi.fn() }));

const requireVendorMock = vi.mocked(requireVendor);
const createImageMock = vi.mocked(createToolImage);
const deleteImageMock = vi.mocked(deleteToolImage);
const updateImageMock = vi.mocked(updateToolImage);
const getToolMock = vi.mocked(getTool);
const getVendorMock = vi.mocked(getMyVendorProfile);

beforeEach(() => {
  requireVendorMock.mockReset().mockResolvedValue({} as Awaited<ReturnType<typeof requireVendor>>);
  createImageMock.mockReset().mockResolvedValue({ id: "8" } as Awaited<ReturnType<typeof createToolImage>>);
  deleteImageMock.mockReset().mockResolvedValue();
  updateImageMock.mockReset().mockResolvedValue({ id: "8" } as Awaited<ReturnType<typeof updateToolImage>>);
  getToolMock.mockReset().mockResolvedValue({ id: "55", vendor_id: "12", images: [] } as unknown as Awaited<ReturnType<typeof getTool>>);
  getVendorMock.mockReset().mockResolvedValue({ id: "12" } as Awaited<ReturnType<typeof getMyVendorProfile>>);
  revalidatePathMock.mockReset();
});

function formDataWith(file: File) {
  const formData = new FormData();
  formData.set("image", file);
  return formData;
}

describe("tool image actions", () => {
  it("rejects unsupported files before touching the API", async () => {
    const result = await uploadToolImageAction(
      "55",
      formDataWith(new File(["not an image"], "notes.txt", { type: "text/plain" })),
    );

    expect(result.ok).toBe(false);
    expect(createImageMock).not.toHaveBeenCalled();
  });

  it("marks the first uploaded image as the main image", async () => {
    const file = new File(["png"], "tool.png", { type: "image/png" });

    await expect(uploadToolImageAction("55", formDataWith(file))).resolves.toMatchObject({ ok: true });
    expect(createImageMock).toHaveBeenCalledWith({ image: file, is_main: true, tool_id: "55" });
  });

  it("supports main-image selection and deletion", async () => {
    await expect(setMainToolImageAction("55", "8")).resolves.toMatchObject({ ok: true });
    await expect(deleteToolImageAction("55", "8")).resolves.toMatchObject({ ok: true });
    expect(updateImageMock).toHaveBeenCalledWith("8", { is_main: true });
    expect(deleteImageMock).toHaveBeenCalledWith("8");
  });
});
