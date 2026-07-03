import { cn } from "@/lib/utils";

import { fieldControlClasses } from "@/components/ui/input";

export type TextareaProps =
  React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <textarea
      className={cn(fieldControlClasses, "min-h-24 py-2", className)}
      {...props}
    />
  );
}
