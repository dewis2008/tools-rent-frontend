import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { getOptionalUser } from "@/features/auth/queries";
import { en } from "@/i18n/messages/en";

export async function PublicHeader() {
  const user = await getOptionalUser();
  const workspaceHref =
    user?.role === "admin"
      ? "/admin"
      : user?.role === "vendor"
        ? "/vendor"
        : "/account";
  const workspaceLabel =
    user?.role === "admin"
      ? en.admin.workspace
      : user?.role === "customer"
        ? en.account.workspace
        : en.navigation.workspace;

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-charcoal focus:bg-amber focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:outline-none"
        href="#main-content"
      >
        Skip to main content
      </a>
      <header className="border-b border-charcoal/25 bg-bone">
        <div className="mx-auto flex h-14 max-w-[90rem] items-center justify-between px-4 sm:px-6 lg:px-10">
          <Wordmark />
          <nav aria-label="Public navigation" className="flex items-center gap-1 sm:gap-2">
            <Button render={<Link href="/tools" />} variant="ghost">
              {en.common.browseTools}
            </Button>
            <Button
              className="hidden sm:inline-flex"
              render={<Link href="/about" />}
              variant="ghost"
            >
              {en.common.about}
            </Button>
            <Button render={<Link href={user ? workspaceHref : "/login"} />}>
              {user ? workspaceLabel : en.common.signIn}
            </Button>
          </nav>
        </div>
      </header>
    </>
  );
}
