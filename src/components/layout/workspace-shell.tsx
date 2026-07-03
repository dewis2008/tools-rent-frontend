import {
  CalendarRange,
  CircleGauge,
  LogOut,
  PackageOpen,
  Search,
  Settings,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { logoutAction } from "@/app/login/actions";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

const navigation = [
  { href: "/vendor", icon: CircleGauge, label: en.navigation.dashboard },
  { href: "/vendor/bookings", icon: CalendarRange, label: en.navigation.rentals },
  { href: "/vendor/tools", icon: PackageOpen, label: en.navigation.inventory },
  { href: "/vendor/profile", icon: Settings, label: en.navigation.settings },
  { href: "/tools", icon: Search, label: en.common.browseTools },
];

export function WorkspaceShell({
  children,
  userName,
}: {
  children: ReactNode;
  userName: string;
}) {
  return (
    <div className="min-h-screen bg-bone text-charcoal lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col border-r border-charcoal/25 bg-forest text-bone lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-bone/20 px-5 py-4">
          <Wordmark href="/vendor" inverted />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/55">
            {en.navigation.workspace}
          </p>
        </div>

        <nav aria-label="Workspace" className="flex-1 p-3">
          <ul className="space-y-1">
            {navigation.map(({ href, icon: Icon, label }, index) => (
              <li key={`${label}-${index}`}>
                <Link
                  className="flex h-9 items-center gap-2.5 border border-transparent px-2.5 text-sm text-bone/72 transition-colors hover:border-bone/20 hover:bg-bone/8 hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
                  href={href}
                >
                  <Icon className="size-4" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-bone/20 p-3">
          <div className="mb-3 flex items-center gap-2.5 px-2">
            <span className="size-2 bg-amber" />
            <div>
              <p className="text-xs font-medium">{userName}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-bone/50">
                Europe/Vilnius
              </p>
            </div>
          </div>
          <form action={logoutAction}>
            <Button
              className="w-full border-bone/25 bg-transparent text-bone hover:bg-bone/10 hover:text-bone"
              type="submit"
              variant="outline"
            >
              <LogOut data-icon="inline-start" /> {en.common.signOut}
            </Button>
          </form>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-charcoal/25 bg-bone/95 px-4 backdrop-blur-sm lg:hidden">
          <Wordmark href="/vendor" />
          <nav aria-label="Mobile workspace">
            <div className="flex items-center gap-1">
              <Button
                aria-label={en.navigation.dashboard}
                render={<Link href="/vendor" />}
                size="icon"
                variant="ghost"
              >
                <CircleGauge />
              </Button>
              <Button
                aria-label={en.navigation.rentals}
                render={<Link href="/vendor/bookings" />}
                size="icon"
                variant="ghost"
              >
                <CalendarRange />
              </Button>
              <Button
                aria-label={en.navigation.inventory}
                render={<Link href="/vendor/tools" />}
                size="icon"
                variant="ghost"
              >
                <PackageOpen />
              </Button>
              <Button
                aria-label={en.navigation.settings}
                render={<Link href="/vendor/profile" />}
                size="icon"
                variant="ghost"
              >
                <Settings />
              </Button>
            </div>
          </nav>
        </header>
        {children}
      </div>
    </div>
  );
}
