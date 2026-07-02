import Link from "next/link";

import { en } from "@/i18n/messages/en";
import { cn } from "@/lib/utils";

export function Wordmark({
  className,
  href = "/",
  inverted = false,
}: {
  className?: string;
  href?: string;
  inverted?: boolean;
}) {
  return (
    <Link
      aria-label={en.brand.name}
      className={cn("inline-flex items-center gap-2.5", className)}
      href={href}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-7 place-items-center border font-mono text-[10px] font-bold tracking-[-0.08em]",
          inverted
            ? "border-amber bg-amber text-charcoal"
            : "border-charcoal bg-charcoal text-bone",
        )}
      >
        TR
      </span>
      <span className="text-sm font-semibold tracking-[-0.02em]">
        {en.brand.name}
      </span>
    </Link>
  );
}
