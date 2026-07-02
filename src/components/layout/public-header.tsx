import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

export function PublicHeader() {
  return (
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
          <Button render={<Link href="/login" />}>{en.common.signIn}</Button>
        </nav>
      </div>
    </header>
  );
}
