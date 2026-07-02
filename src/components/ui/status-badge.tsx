import { cn } from "@/lib/utils";

export function StatusBadge({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em]",
        active
          ? "border-forest/35 bg-forest/10 text-forest"
          : "border-amber/50 bg-amber/12 text-charcoal",
      )}
    >
      <span
        className={cn("size-1.5", active ? "bg-forest" : "bg-amber-dark")}
      />
      {children}
    </span>
  );
}
