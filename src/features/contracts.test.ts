import { beforeEach, describe, expect, it, vi } from "vitest";

import { getAdminSummary } from "@/features/admin/api";
import { createCategory } from "@/features/categories/api";
import { listBookings } from "@/features/bookings/api";
import {
  requestPasswordReset,
  verifyEmail,
} from "@/features/auth/api";
import { revealLockCode } from "@/features/lock-codes/api";
import { updateToolImage } from "@/features/tool-images/api";
import { createTool } from "@/features/tools/api";
import { listUsers } from "@/features/users/api";
import { updateVendor } from "@/features/vendors/api";
import { listPayments } from "@/features/payments/api";
import { laravelRequest } from "@/lib/server/laravel";

vi.mock("@/lib/server/laravel", () => ({
  laravelRequest: vi.fn(),
}));

const laravelRequestMock = vi.mocked(laravelRequest);

const userPayload = {
  created_at: null,
  email: "admin@example.com",
  email_verified_at: "2026-07-03T10:00:00Z",
  id: 1,
  name: "Admin",
  phone: null,
  role: "admin",
  status: "active",
  updated_at: null,
};

const vendorPayload = {
  business_name: "Tools UAB",
  company_code: "123456789",
  created_at: null,
  id: 8,
  rating: "4.75",
  updated_at: null,
  user: null,
  user_id: 4,
  vat_code: null,
  verification_status: "approved",
};

const toolPayload = {
  address: "Workshop street 1",
  category: null,
  category_id: 2,
  city: "Vilnius",
  created_at: null,
  deposit_amount: "40.00",
  description: null,
  id: 10,
  images: [],
  main_image: null,
  price_per_day: "18.00",
  status: "pending",
  title: "Hammer drill",
  updated_at: null,
  vendor: null,
  vendor_id: 8,
};

const toolImagePayload = {
  created_at: null,
  id: 3,
  is_main: true,
  sort_order: 0,
  tool_id: 10,
  url: "https://api.tools.test/api/v1/tool-images/3/file",
};

beforeEach(() => {
  laravelRequestMock.mockReset();
});

describe("contract adapters", () => {
  it("sends password reset requests without authentication", async () => {
    laravelRequestMock.mockResolvedValue({ message: "Reset link sent." });

    await expect(requestPasswordReset("person@example.com")).resolves.toEqual({
      message: "Reset link sent.",
    });
    expect(laravelRequestMock).toHaveBeenCalledWith(
      "/api/v1/auth/forgot-password",
      {
        auth: "none",
        body: JSON.stringify({ email: "person@example.com" }),
        method: "POST",
      },
    );
  });

  it("preserves signed email verification query parameters", async () => {
    laravelRequestMock.mockResolvedValue({
      message: "Email address verified.",
      requires_vendor_approval: false,
      user: userPayload,
    });

    await verifyEmail({
      expires: "1783072800",
      hash: "email-hash",
      id: 1,
      signature: "signed/value",
    });

    expect(laravelRequestMock).toHaveBeenCalledWith(
      "/api/v1/auth/email/verify/1/email-hash?expires=1783072800&signature=signed%2Fvalue",
      { auth: "none" },
    );
  });

  it("maps typed user filters to Laravel query parameters", async () => {
    laravelRequestMock.mockResolvedValue({
      data: [userPayload],
      meta: { current_page: 1, last_page: 1, per_page: 25, total: 1 },
    });

    const result = await listUsers({
      emailVerified: true,
      pageSize: 25,
      query: "Admin",
      role: "admin",
    });

    expect(laravelRequestMock.mock.calls[0]?.[0]).toBe(
      "/api/v1/users?email_verified=true&page_size=25&query=Admin&role=admin",
    );
    expect(result.items[0]?.id).toBe("1");
  });

  it("maps category mutations to the categories resource", async () => {
    laravelRequestMock.mockResolvedValue({
      created_at: null,
      id: 4,
      name: "Power tools",
      slug: "power-tools",
      updated_at: null,
    });

    await expect(createCategory({ name: "Power tools", slug: "power-tools" })).resolves.toMatchObject({ id: "4" });
    expect(laravelRequestMock).toHaveBeenCalledWith("/api/v1/categories", {
      body: JSON.stringify({ name: "Power tools", slug: "power-tools" }),
      method: "POST",
    });
  });

  it("maps admin booking relationship filters", async () => {
    laravelRequestMock.mockResolvedValue({
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 0 },
    });

    await listBookings({ customerId: "4", toolId: "12", vendorId: "8" });
    expect(laravelRequestMock.mock.calls[0]?.[0]).toBe(
      "/api/v1/bookings?customer_id=4&tool_id=12&vendor_id=8",
    );
  });

  it("maps payment filters and parses relationship-ready collections", async () => {
    laravelRequestMock.mockResolvedValue({
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 0 },
    });

    await listPayments({ currency: "EUR", maxAmount: 100, minAmount: 10, status: "paid" });
    expect(laravelRequestMock.mock.calls[0]?.[0]).toBe(
      "/api/v1/payments?currency=EUR&max_amount=100&min_amount=10&status=paid",
    );
  });

  it("parses the admin summary contract", async () => {
    laravelRequestMock.mockResolvedValue({
      active_bookings: 2,
      bookings: 10,
      categories: 4,
      payments: 8,
      pending_tools: 3,
      pending_vendors: 1,
      tools: 12,
      users: 20,
      vendors: 5,
    });

    await expect(getAdminSummary()).resolves.toMatchObject({
      pending_tools: 3,
      users: 20,
    });
  });

  it("creates tools through the typed mutation adapter", async () => {
    laravelRequestMock.mockResolvedValue(toolPayload);

    await createTool({
      category_id: 2,
      city: "Vilnius",
      price_per_day: 18,
      title: "Hammer drill",
      vendor_id: 8,
    });

    expect(laravelRequestMock).toHaveBeenCalledWith("/api/v1/tools", {
      body: JSON.stringify({
        category_id: 2,
        city: "Vilnius",
        price_per_day: 18,
        title: "Hammer drill",
        vendor_id: 8,
      }),
      method: "POST",
    });
  });

  it("uses method override for multipart image updates", async () => {
    laravelRequestMock.mockResolvedValue(toolImagePayload);

    await updateToolImage(3, { is_main: true, sort_order: 0 });

    const [, options] = laravelRequestMock.mock.calls[0] ?? [];
    expect(laravelRequestMock.mock.calls[0]?.[0]).toBe(
      "/api/v1/tool-images/3",
    );
    expect(options?.method).toBe("POST");
    expect(options?.body).toBeInstanceOf(FormData);
    expect((options?.body as FormData).get("_method")).toBe("PATCH");
  });

  it("updates vendor moderation fields through the vendor adapter", async () => {
    laravelRequestMock.mockResolvedValue(vendorPayload);

    await expect(
      updateVendor(8, { verification_status: "approved" }),
    ).resolves.toMatchObject({ id: "8", rating: 4.75 });
    expect(laravelRequestMock).toHaveBeenCalledWith("/api/v1/vendors/8", {
      body: JSON.stringify({ verification_status: "approved" }),
      method: "PATCH",
    });
  });

  it("keeps lock code secrets confined to the reveal endpoint", async () => {
    laravelRequestMock.mockResolvedValue({ code: "4831" });

    await expect(revealLockCode(6)).resolves.toEqual({ code: "4831" });
    expect(laravelRequestMock).toHaveBeenCalledWith(
      "/api/v1/lock-codes/6/reveal",
      { method: "POST" },
    );
  });
});
