import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createAdminCategoryAction,
  updateAdminUserAction,
} from "@/app/(workspace)/admin/actions";
import { requireAdmin } from "@/features/auth/queries";
import { createCategory } from "@/features/categories/api";
import { updateUser } from "@/features/users/api";
import { LaravelApiError } from "@/lib/server/laravel";

const { redirectMock, revalidatePathMock } = vi.hoisted(() => ({
  redirectMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/features/auth/queries", () => ({ requireAdmin: vi.fn() }));
vi.mock("@/features/categories/api", () => ({ createCategory: vi.fn(), deleteCategory: vi.fn(), updateCategory: vi.fn() }));
vi.mock("@/features/tools/api", () => ({ updateTool: vi.fn() }));
vi.mock("@/features/users/api", () => ({ deleteUser: vi.fn(), updateUser: vi.fn() }));
vi.mock("@/features/vendors/api", () => ({ updateVendor: vi.fn() }));

const requireAdminMock = vi.mocked(requireAdmin);
const createCategoryMock = vi.mocked(createCategory);
const updateUserMock = vi.mocked(updateUser);

beforeEach(() => {
  createCategoryMock.mockReset();
  redirectMock.mockReset();
  requireAdminMock.mockReset();
  revalidatePathMock.mockReset();
  updateUserMock.mockReset();
  requireAdminMock.mockResolvedValue({
    created_at: null,
    email: "admin@example.com",
    email_verified_at: "2026-07-01T09:00:00Z",
    id: "1",
    name: "Admin",
    phone: null,
    role: "admin",
    status: "active",
    updated_at: null,
  });
});

describe("admin server actions", () => {
  it("authenticates before rejecting malformed user mutations", async () => {
    const result = await updateAdminUserAction({ id: "", name: "A" });

    expect(requireAdminMock).toHaveBeenCalledOnce();
    expect(updateUserMock).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    expect(result.fieldErrors?.email).toBeTruthy();
  });

  it("maps Laravel validation errors to actionable field feedback", async () => {
    updateUserMock.mockRejectedValue(
      new LaravelApiError({
        code: "validation_failed",
        kind: "validation",
        message: "The email has already been taken.",
        status: 422,
        validationErrors: { email: ["The email has already been taken."] },
      }),
    );

    const result = await updateAdminUserAction({
      email: "admin@example.com",
      id: "2",
      name: "Admin User",
      phone: "",
      role: "customer",
      status: "active",
    });

    expect(result).toMatchObject({
      fieldErrors: { email: "The email has already been taken." },
      ok: false,
    });
  });

  it("revalidates category consumers after a successful category mutation", async () => {
    createCategoryMock.mockResolvedValue({
      created_at: null,
      id: "9",
      name: "Power tools",
      slug: "power-tools",
      updated_at: null,
    });

    await expect(createAdminCategoryAction({ name: "Power tools", slug: "power-tools" })).resolves.toMatchObject({ ok: true });
    expect(revalidatePathMock).toHaveBeenCalledWith("/admin/categories");
    expect(revalidatePathMock).toHaveBeenCalledWith("/tools");
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor/tools/new");
  });
});
