import Link from "next/link";

import { cn } from "@/lib/utils";

export function ToolRentLogo({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-8 text-amber-500", className)}
      fill="none"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16 2L28 8.9282V23.0718L16 30L4 23.0718V8.9282L16 2Z"
        fill="#F3AA18"
      />
      <path
        d="M16 5.5L25 10.6962V21.3038L16 26.5L7 21.3038V10.6962L16 5.5Z"
        fill="#16191E"
      />
      <circle cx="16" cy="16" r="3.5" fill="#F3AA18" />
    </svg>
  );
}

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
      aria-label="ToolRent"
      className={cn("inline-flex items-center gap-2 transition-opacity hover:opacity-90", className)}
      href={href}
    >
      <ToolRentLogo className="size-7 sm:size-8" />
      <span className="text-xl font-bold tracking-tight">
        <span className={inverted ? "text-charcoal" : "text-white"}>Tool</span>
        <span className="text-[#F3AA18]">Rent</span>
      </span>
    </Link>
  );
}
