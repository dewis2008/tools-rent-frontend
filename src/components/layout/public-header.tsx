import Link from "next/link";
import { ChevronDown, MapPin, Search } from "lucide-react";

import { Wordmark } from "@/components/brand/wordmark";
import { HeaderUserMenu } from "@/components/layout/header-user-menu";
import { getOptionalUser } from "@/features/auth/queries";

export async function PublicHeader({ location }: { location?: string } = {}) {
  const user = await getOptionalUser();
  const displayedLocation = location?.trim() || "Lithuania";

  const partnerLink =
    user?.role === "admin"
      ? { href: "/admin", label: "Admin portal" }
      : user?.role === "vendor"
        ? { href: "/vendor", label: "Vendor portal" }
        : null;

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-amber-400 focus:bg-[#F3AA18] focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-black focus:outline-none"
        href="#main-content"
      >
        Skip to main content
      </a>
      <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#16191E] text-white">
        <div className="mx-auto flex h-18 max-w-[94rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex shrink-0 items-center">
            <Wordmark />
          </div>

          {/* Central Search & Location Bar */}
          <div className="hidden max-w-2xl flex-1 items-center md:flex">
            <form
              action="/"
              className="flex w-full items-center rounded-lg bg-white p-1 text-charcoal shadow-inner"
              method="get"
            >
              {/* Tool Search Input */}
              <div className="relative flex flex-1 items-center">
                <Search className="pointer-events-none absolute left-3 size-4 text-gray-400" />
                <input
                  aria-label="Search tools, categories or brands"
                  className="w-full bg-transparent py-1.5 pr-3 pl-9 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none"
                  name="query"
                  placeholder="Search tools, categories or brands"
                  type="text"
                />
              </div>

              {/* Divider */}
              <div className="h-5 w-px bg-gray-200" />

              {/* Location Selector */}
              <div className="flex items-center gap-1.5 px-3 py-1 text-sm font-medium text-gray-700">
                <MapPin className="size-4 text-gray-500" />
                <span className="text-xs sm:text-sm">{displayedLocation}</span>
                <ChevronDown className="size-3.5 text-gray-400" />
              </div>

              {/* Search Submit Button */}
              <button
                aria-label="Search"
                className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#F3AA18] font-bold text-gray-900 transition-colors hover:bg-[#d99000]"
                type="submit"
              >
                <Search className="size-4" />
              </button>
            </form>
          </div>

          {/* Right Navigation & User Actions */}
          <nav aria-label="Main Navigation" className="flex items-center gap-3 sm:gap-5">
            <div className="hidden items-center gap-5 text-xs font-medium text-gray-300 xl:flex">
              <Link className="transition-colors hover:text-white" href="/how-it-works">
                How it works
              </Link>
              {partnerLink ? (
                <Link className="transition-colors hover:text-white" href={partnerLink.href}>
                  {partnerLink.label}
                </Link>
              ) : null}
              <Link className="transition-colors hover:text-white" href="/help">
                Help
              </Link>
            </div>

            {/* User Profile or Sign-in Controls */}
            {user ? (
              <HeaderUserMenu user={user} />
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-gray-200 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F3AA18]"
                  href="/login"
                >
                  Sign in
                </Link>
                <Link
                  className="inline-flex items-center justify-center rounded-md bg-[#F3AA18] px-3.5 py-1.5 text-xs font-bold text-gray-900 shadow-sm transition-colors hover:bg-[#d99000] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F3AA18]"
                  href="/register"
                >
                  Sign up
                </Link>
              </div>
            )}
          </nav>
        </div>

        {/* Mobile Search Bar */}
        <div className="border-t border-white/10 px-4 py-2.5 md:hidden">
          <form
            action="/"
            className="flex w-full items-center rounded-lg bg-white p-1 text-charcoal shadow-inner"
            method="get"
          >
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none absolute left-3 size-4 text-gray-400" />
              <input
                aria-label="Search tools"
                className="w-full bg-transparent py-1.5 pr-3 pl-9 text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none"
                name="query"
                placeholder="Search tools, categories or brands"
                type="text"
              />
            </div>
            <button
              aria-label="Search"
              className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#F3AA18] text-gray-900"
              type="submit"
            >
              <Search className="size-3.5" />
            </button>
          </form>
        </div>
      </header>
    </>
  );
}
