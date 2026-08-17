import { beforeEach, describe, expect, it, vi } from "vitest";

import { updateAccountProfileAction } from "@/features/users/actions";
import { requireUser } from "@/features/auth/queries";
import { updateUser } from "@/features/users/api";
import { clearSession } from "@/lib/server/session";

const { redirectMock, revalidatePathMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((path: string) => {
    throw new Error(`redirect:${path}`);
  }),
  revalidatePathMock: vi.fn(),
}));

vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("next/navigation", () => ({ redirect: redirectMock }));
vi.mock("@/features/auth/queries", () => ({ requireUser: vi.fn() }));
vi.mock("@/features/users/api", () => ({ updateUser: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ clearSession: vi.fn() }));

const requireUserMock = vi.mocked(requireUser);
const updateUserMock = vi.mocked(updateUser);
const clearSessionMock = vi.mocked(clearSession);

const user = {
  email: "customer@example.com",
  id: "7",
  name: "Customer Example",
  phone: "+37060000000",
} as Awaited<ReturnType<typeof requireUser>>;

beforeEach(() => {
  requireUserMock.mockReset().mockResolvedValue(user);
  updateUserMock.mockReset().mockResolvedValue(user);
  clearSessionMock.mockReset().mockResolvedValue();
  redirectMock.mockClear();
  revalidatePathMock.mockReset();
});

describe("updateAccountProfileAction", () => {
  it("normalizes a blank phone to null and omits a blank password", async () => {
    await expect(
      updateAccountProfileAction({
        email: user.email,
        name: user.name,
        password: "",
        phone: "  ",
      }),
    ).resolves.toMatchObject({ ok: true });

    expect(updateUserMock).toHaveBeenCalledWith("7", {
      email: user.email,
      name: user.name,
      phone: null,
    });
    expect(clearSessionMock).not.toHaveBeenCalled();
    expect(revalidatePathMock).toHaveBeenCalledWith("/account", "layout");
    expect(revalidatePathMock).toHaveBeenCalledWith("/vendor", "layout");
  });

  it("clears the session and redirects to verification after an email change", async () => {
    await expect(
      updateAccountProfileAction({
        email: "new@example.com",
        name: user.name,
        password: "",
        phone: user.phone ?? "",
      }),
    ).rejects.toThrow("redirect:/email-verification");

    expect(clearSessionMock).toHaveBeenCalledOnce();
    expect(redirectMock).toHaveBeenCalledWith("/email-verification");
  });

  it("clears the session and redirects to login after a password change", async () => {
    await expect(
      updateAccountProfileAction({
        email: user.email,
        name: user.name,
        password: "new-password",
        phone: user.phone ?? "",
      }),
    ).rejects.toThrow("redirect:/login");

    expect(updateUserMock).toHaveBeenCalledWith("7", {
      email: user.email,
      name: user.name,
      password: "new-password",
      phone: user.phone,
    });
    expect(clearSessionMock).toHaveBeenCalledOnce();
    expect(redirectMock).toHaveBeenCalledWith("/login");
  });
});
