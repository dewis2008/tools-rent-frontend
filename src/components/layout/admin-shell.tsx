import {
  BookOpen,
  Building,
  CircleDollarSign,
  CircleGauge,
  LogOut,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { logoutAction } from "@/app/login/actions";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

const navigation = [
  { href: "/admin", icon: CircleGauge, label: en.navigation.dashboard },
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
  return (
    <div className="min-h-screen bg-bone text-charcoal lg:grid lg:grid-cols-[14.5rem_minmax(0,1fr)]">
      <aside className="hidden min-h-screen flex-col border-r border-charcoal/25 bg-forest text-bone lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="border-b border-bone/20 px-5 py-4">
          <Wordmark href="/admin" inverted />
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/55">
            {en.admin.workspace}
          </p>
        </div>

        <nav aria-label="Admin workspace" className="flex-1 p-3">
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
          <Wordmark href="/admin" />
          <nav aria-label="Mobile admin workspace" className="min-w-0 flex-1 overflow-x-auto">
            <ul className="flex w-max items-center gap-1">
              {navigation.map(({ href, icon: Icon, label }) => (
                <li key={href}>
                  <Button
                    aria-label={label}
                    render={<Link href={href} />}
                    size="icon"
                    variant="ghost"
                  >
                    <Icon />
                  </Button>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        {children}
      </div>
    </div>
  );
}
