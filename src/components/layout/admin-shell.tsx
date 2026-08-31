"use client";

import {
  BookOpen,
  Building,
  CircleDollarSign,
  CircleGauge,
  Compass,
  LogOut,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { logoutAction } from "@/app/login/actions";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/admin", icon: CircleGauge, label: en.navigation.dashboard, exact: true },
  { href: "/admin/users", icon: Users, label: en.admin.users },
  { href: "/admin/vendors", icon: Building, label: en.admin.vendors },
  { href: "/admin/tools", icon: Wrench, label: en.admin.tools },
  { href: "/admin/categories", icon: Tag, label: en.admin.categories },
  { href: "/admin/bookings", icon: BookOpen, label: en.admin.bookings },
  { href: "/admin/payments", icon: CircleDollarSign, label: en.admin.payments },
];

export function AdminShell({
  children,
  userName,
}: {
  children: ReactNode;
  userName: string;
}) {
  const pathname = usePathname();

  const isNavActive = (href: string, exact?: boolean) => {
    if (exact) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (name.slice(0, 2) || "AD").toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-900 lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Desktop Sidebar */}
      <aside className="hidden min-h-screen flex-col border-r border-white/10 bg-[#16191E] text-white lg:sticky lg:top-0 lg:flex lg:h-screen">
        {/* Brand Header */}
        <div className="border-b border-white/10 px-6 py-5">
          <Wordmark href="/admin" />
          <div className="mt-2.5 flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-[#F3AA18]/15 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#F3AA18]">
              ADMIN PORTAL
            </span>
            <span className="text-[11px] text-gray-400">Operations</span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav aria-label="Admin workspace" className="flex-1 space-y-1 p-3.5">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
            Management
          </p>
          <ul className="space-y-1">
            {navigation.map(({ href, icon: Icon, label, exact }) => {
              const active = isNavActive(href, exact);
              return (
                <li key={href}>
                  <Link
                    className={cn(
                      "group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-all",
                      active
                        ? "bg-[#F3AA18] font-bold text-gray-950 shadow-sm"
                        : "text-gray-300 hover:bg-white/8 hover:text-white"
                    )}
                    href={href}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0 transition-colors",
                        active ? "text-gray-950" : "text-gray-400 group-hover:text-white"
                      )}
                    />
                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="pt-4">
            <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
              Quick links
            </p>
            <Link
              className="flex h-9 items-center gap-3 rounded-lg px-3 text-xs font-medium text-gray-400 transition-colors hover:bg-white/5 hover:text-gray-200"
              href="/"
              target="_blank"
            >
              <Compass className="size-4 shrink-0" />
              <span>Public Storefront</span>
            </Link>
          </div>
        </nav>

        {/* User Profile & Sign Out Footer */}
        <div className="border-t border-white/10 bg-black/20 p-3.5">
          <div className="mb-3 flex items-center gap-3 px-1.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 font-mono text-xs font-bold text-[#F3AA18] ring-1 ring-[#F3AA18]/40">
              {getInitials(userName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{userName}</p>
              <p className="font-mono text-[10px] text-gray-400">Administrator</p>
            </div>
          </div>
          <form action={logoutAction}>
            <Button
              className="w-full justify-center border-white/15 bg-white/5 text-xs text-gray-200 hover:bg-white/10 hover:text-white"
              type="submit"
              variant="outline"
            >
              <LogOut data-icon="inline-start" className="size-3.5" /> {en.common.signOut}
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#16191E] px-4 text-white shadow-sm lg:hidden">
          <Wordmark href="/admin" />
          <nav aria-label="Mobile admin workspace" className="min-w-0 overflow-x-auto">
            <ul className="flex items-center gap-1">
              {navigation.map(({ href, icon: Icon, label, exact }) => {
                const active = isNavActive(href, exact);
                return (
                  <li key={href}>
                    <Button
                      aria-label={label}
                      className={cn(
                        "size-8 rounded-lg",
                        active ? "bg-[#F3AA18] text-gray-950 hover:bg-[#d99000]" : "text-gray-300 hover:bg-white/10 hover:text-white"
                      )}
                      render={<Link href={href} />}
                      size="icon"
                      variant="ghost"
                    >
                      <Icon className="size-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </header>

        {children}
      </div>
    </div>
  );
}
