"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CalendarRange,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  PackageOpen,
  Settings,
  ShieldCheck,
  Store,
  User as UserIcon,
} from "lucide-react";

import { logoutAction } from "@/app/login/actions";
import type { User } from "@/features/auth/api";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function HeaderUserMenu({ user }: { user: User }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const initials = getInitials(user.name);
  const firstName = user.name.trim().split(/\s+/)[0] || "User";

  const workspaceHref =
    user.role === "admin"
      ? "/admin"
      : user.role === "vendor"
        ? user.status === "active"
          ? "/vendor"
          : "/vendor/onboarding"
        : "/account";

  const roleLabel =
    user.role === "admin"
      ? "Admin"
      : user.role === "vendor"
        ? "Vendor"
        : "Customer";

  const roleBadgeStyle =
    user.role === "admin"
      ? "bg-purple-500/20 text-purple-300 border-purple-400/30"
      : user.role === "vendor"
        ? "bg-amber-500/20 text-amber-300 border-amber-400/30"
        : "bg-blue-500/20 text-blue-300 border-blue-400/30";

  // Close dropdown on outside click or escape key
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="relative" ref={containerRef}>
      {/* Profile Trigger Button */}
      <button
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`User menu for ${user.name}`}
        className="flex items-center gap-2 rounded-full py-1 pr-2.5 pl-1 transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F3AA18]"
        onClick={() => setIsOpen((prev) => !prev)}
        type="button"
      >
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-gradient-to-br from-amber-500/30 to-amber-600/50 text-xs font-bold text-amber-200 shadow-sm">
          {initials}
        </div>
        <span className="hidden text-xs font-semibold text-gray-200 sm:inline-block">
          Hi, {firstName}
        </span>
        <ChevronDown
          className={`size-3 text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-amber-400" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          aria-label="User account menu"
          className="absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-xl border border-white/15 bg-[#1A1D24] p-1.5 text-white shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150"
          role="menu"
        >
          {/* User Details Header */}
          <div className="border-b border-white/10 px-3 py-3">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-gradient-to-br from-amber-500/30 to-amber-600/50 text-sm font-bold text-amber-200">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-white">
                  {user.name}
                </p>
                <p className="truncate text-xs text-gray-400">{user.email}</p>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${roleBadgeStyle}`}
              >
                {user.role === "admin" ? (
                  <ShieldCheck className="size-3" />
                ) : user.role === "vendor" ? (
                  <Store className="size-3" />
                ) : (
                  <UserIcon className="size-3" />
                )}
                {roleLabel}
              </span>
              {user.status !== "active" && (
                <span className="text-[10px] text-amber-400 capitalize">
                  {user.status}
                </span>
              )}
            </div>
          </div>

          {/* Navigation Links */}
          <div className="py-1">
            <Link
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
              href={workspaceHref}
              onClick={() => setIsOpen(false)}
              role="menuitem"
            >
              <LayoutDashboard className="size-4 text-amber-400" />
              {user.role === "admin"
                ? "Admin Dashboard"
                : user.role === "vendor"
                  ? "Vendor Workspace"
                  : "My Dashboard"}
            </Link>

            {user.role === "customer" && (
              <>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/account/bookings"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <CalendarRange className="size-4 text-gray-400" />
                  My Bookings
                </Link>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/account/profile"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <Settings className="size-4 text-gray-400" />
                  Account Settings
                </Link>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-500/10 hover:text-amber-200"
                  href="/vendor"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <Store className="size-4 text-amber-400" />
                  Become a Vendor
                </Link>
              </>
            )}

            {user.role === "vendor" && (
              <>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/vendor/bookings"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <CalendarRange className="size-4 text-gray-400" />
                  Rental Bookings
                </Link>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/vendor/tools"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <PackageOpen className="size-4 text-gray-400" />
                  Tool Inventory
                </Link>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/vendor/profile"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <Settings className="size-4 text-gray-400" />
                  Store Settings
                </Link>
              </>
            )}

            {user.role === "admin" && (
              <>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/admin/bookings"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <CalendarRange className="size-4 text-gray-400" />
                  All Bookings
                </Link>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/admin/users"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <UserIcon className="size-4 text-gray-400" />
                  User Management
                </Link>
                <Link
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:bg-white/10 hover:text-white"
                  href="/admin/tools"
                  onClick={() => setIsOpen(false)}
                  role="menuitem"
                >
                  <PackageOpen className="size-4 text-gray-400" />
                  Tool Moderation
                </Link>
              </>
            )}
          </div>

          {/* Sign Out Action */}
          <div className="border-t border-white/10 pt-1">
            <form action={logoutAction}>
              <button
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400"
                role="menuitem"
                type="submit"
              >
                <LogOut className="size-4" />
                Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
