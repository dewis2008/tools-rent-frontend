import { cn } from "@/lib/utils";

import { fieldControlClasses } from "@/components/ui/input";

export type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <select className={cn(fieldControlClasses, "pr-8", className)} {...props}>
      {children}
    </select>
  );
}
