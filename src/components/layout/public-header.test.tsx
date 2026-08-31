import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PublicHeader } from "@/components/layout/public-header";
import { getOptionalUser } from "@/features/auth/queries";
import type { User } from "@/features/auth/api";

vi.mock("@/features/auth/queries", () => ({
  getOptionalUser: vi.fn(),
}));

const mockGetOptionalUser = vi.mocked(getOptionalUser);

const customerUser: User = {
  id: "1",
  name: "Sarah Connor",
  email: "sarah@example.com",
  role: "customer",
  status: "active",
  phone: "+37060000001",
  email_verified_at: "2026-01-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const vendorUser: User = {
  id: "2",
  name: "Bob Builder",
  email: "bob@builder.test",
  role: "vendor",
  status: "active",
  phone: "+37060000002",
  email_verified_at: "2026-01-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

const adminUser: User = {
  id: "3",
  name: "Master Admin",
  email: "admin@tools-rent.test",
  role: "admin",
  status: "active",
  phone: "+37060000003",
  email_verified_at: "2026-01-01T00:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("PublicHeader", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders guest sign in and sign up controls when not logged in", async () => {
    mockGetOptionalUser.mockResolvedValue(null);

    const header = await PublicHeader();
    render(header);

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login",
    );
    expect(screen.getByRole("link", { name: "Sign up" })).toHaveAttribute(
      "href",
      "/register",
    );
    expect(screen.getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
    expect(screen.getByRole("link", { name: "Help" })).toHaveAttribute(
      "href",
      "/help",
    );
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    expect(screen.queryByText("Hi, Alex")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Become a vendor" })).not.toBeInTheDocument();
  });

  it("renders authenticated customer greeting, initials avatar and user menu options", async () => {
    mockGetOptionalUser.mockResolvedValue(customerUser);

    const header = await PublicHeader();
    render(header);

    // Shows dynamic first name and initials
    expect(screen.getByText("Hi, Sarah")).toBeInTheDocument();
    expect(screen.getByText("SC")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();

    // Open user menu
    const trigger = screen.getByRole("button", {
      name: /User menu for Sarah Connor/i,
    });
    await userEvent.click(trigger);

    // Check menu details
    expect(screen.getByText("Sarah Connor")).toBeInTheDocument();
    expect(screen.getByText("sarah@example.com")).toBeInTheDocument();
    expect(screen.getByText("Customer")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /My Dashboard/i })).toHaveAttribute(
      "href",
      "/account",
    );
    expect(screen.getByRole("menuitem", { name: /My Bookings/i })).toHaveAttribute(
      "href",
      "/account/bookings",
    );
    expect(screen.getByRole("menuitem", { name: /Account Settings/i })).toHaveAttribute(
      "href",
      "/account/profile",
    );
    expect(screen.getByRole("menuitem", { name: /Sign out/i })).toBeInTheDocument();
  });

  it("renders authenticated vendor controls and workspace links", async () => {
    mockGetOptionalUser.mockResolvedValue(vendorUser);

    const header = await PublicHeader();
    render(header);

    expect(screen.getByText("Hi, Bob")).toBeInTheDocument();
    expect(screen.getByText("BB")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Vendor portal" })).toHaveAttribute(
      "href",
      "/vendor",
    );

    const trigger = screen.getByRole("button", {
      name: /User menu for Bob Builder/i,
    });
    await userEvent.click(trigger);

    expect(screen.getByText("Vendor")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Vendor Workspace/i })).toHaveAttribute(
      "href",
      "/vendor",
    );
    expect(screen.getByRole("menuitem", { name: /Tool Inventory/i })).toHaveAttribute(
      "href",
      "/vendor/tools",
    );
  });

  it("renders authenticated admin controls and admin workspace link", async () => {
    mockGetOptionalUser.mockResolvedValue(adminUser);

    const header = await PublicHeader();
    render(header);

    expect(screen.getByText("Hi, Master")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Admin portal" })).toHaveAttribute(
      "href",
      "/admin",
    );

    const trigger = screen.getByRole("button", {
      name: /User menu for Master Admin/i,
    });
    await userEvent.click(trigger);

    expect(screen.getByText("Admin")).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Admin Dashboard/i })).toHaveAttribute(
      "href",
      "/admin",
    );
    expect(screen.getByRole("menuitem", { name: /User Management/i })).toHaveAttribute(
      "href",
      "/admin/users",
    );
    expect(screen.getByRole("menuitem", { name: /Tool Moderation/i })).toHaveAttribute(
      "href",
      "/admin/tools",
    );
  });
});
