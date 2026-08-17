import { cn } from "@/lib/utils";

export function Skeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse bg-charcoal/10", className)}
      data-slot="skeleton"
      {...props}
    />
  );
}
