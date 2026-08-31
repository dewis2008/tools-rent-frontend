import { beforeEach, describe, expect, it, vi } from "vitest";

const { listToolsMock } = vi.hoisted(() => ({
  listToolsMock: vi.fn(),
}));

vi.mock("@/features/tools/api", () => ({
  getTool: vi.fn(),
  getToolAvailability: vi.fn(),
  listTools: listToolsMock,
}));
vi.mock("@/features/auth/queries", () => ({ requireVendor: vi.fn() }));
vi.mock("@/features/vendors/api", () => ({ getMyVendorProfile: vi.fn() }));

import { getPublicTools } from "@/features/tools/queries";

beforeEach(() => {
  listToolsMock.mockReset().mockResolvedValue({
    items: [],
    pagination: { current_page: 1, last_page: 1, per_page: 12, total: 0 },
  });
});

describe("public tool queries", () => {
  it("does not forward the signed-in user to the public catalog", async () => {
    await getPublicTools({ page: 2, vendorId: "7" });

    expect(listToolsMock).toHaveBeenCalledWith(
      { page: 2, vendorId: "7" },
      "none",
    );
  });
});
