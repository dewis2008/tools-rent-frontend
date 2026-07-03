import { cn } from "@/lib/utils";

export const fieldControlClasses =
  "h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition placeholder:text-muted-foreground focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15 disabled:cursor-not-allowed disabled:opacity-55";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return (
    <input className={cn(fieldControlClasses, className)} {...props} />
  );
}
