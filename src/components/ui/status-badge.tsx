import { cn } from "@/lib/utils";

export function StatusBadge({
  active,
  children,
  tone,
}: {
  active?: boolean;
  children: React.ReactNode;
  tone?: "danger" | "good" | "neutral" | "warning";
}) {
  const resolvedTone = tone ?? (active ? "good" : "warning");
  const toneClasses = {
    danger: "border-destructive/35 bg-destructive/10 text-destructive",
    good: "border-forest/35 bg-forest/10 text-forest",
    neutral: "border-charcoal/25 bg-charcoal/6 text-charcoal",
    warning: "border-amber/50 bg-amber/12 text-charcoal",
  };
  const dotClasses = {
    danger: "bg-destructive",
    good: "bg-forest",
    neutral: "bg-muted-foreground",
    warning: "bg-amber-dark",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em]",
        toneClasses[resolvedTone],
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5", dotClasses[resolvedTone])} />
      {children}
    </span>
  );
}
