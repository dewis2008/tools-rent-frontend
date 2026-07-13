import { beforeEach, describe, expect, it, vi } from "vitest";

import { fetchCurrentUser } from "@/features/auth/api";
import { requireAdmin } from "@/features/auth/queries";

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
}));

vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/features/auth/api", () => ({ fetchCurrentUser: vi.fn() }));

const fetchCurrentUserMock = vi.mocked(fetchCurrentUser);

beforeEach(() => {
  fetchCurrentUserMock.mockReset();
  redirectMock.mockClear();
});

describe("requireAdmin", () => {
  it("returns active administrators", async () => {
    fetchCurrentUserMock.mockResolvedValue({
      created_at: null,
      email: "admin@example.com",
      email_verified_at: "2026-07-03T10:00:00Z",
      id: "1",
      name: "Admin",
      phone: null,
      role: "admin",
      status: "active",
      updated_at: null,
    });

    await expect(requireAdmin("/admin")).resolves.toMatchObject({
      role: "admin",
    });
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it("redirects customers to their own workspace", async () => {
    fetchCurrentUserMock.mockResolvedValue({
      created_at: null,
      email: "customer@example.com",
      email_verified_at: "2026-07-03T10:00:00Z",
      id: "2",
      name: "Customer",
      phone: null,
      role: "customer",
      status: "active",
      updated_at: null,
    });

    await expect(requireAdmin("/admin")).rejects.toThrow("redirect:/account");
  });

  it("does not admit inactive administrators", async () => {
    fetchCurrentUserMock.mockResolvedValue({
      created_at: null,
      email: "inactive-admin@example.com",
      email_verified_at: "2026-07-03T10:00:00Z",
      id: "3",
      name: "Inactive admin",
      phone: null,
      role: "admin",
      status: "blocked",
      updated_at: null,
    });

    await expect(requireAdmin("/admin")).rejects.toThrow("redirect:/tools");
  });
});
