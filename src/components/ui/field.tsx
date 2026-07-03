import { cloneElement, isValidElement } from "react";

import { cn } from "@/lib/utils";

type FieldControlProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "false" | "true" | "menu" | "listbox" | "tree" | "grid" | "dialog" | "alertdialog";
};

type FieldProps = {
  children: React.ReactElement<FieldControlProps>;
  className?: string;
  error?: string;
  hint?: string;
  id: string;
  label: string;
  optional?: boolean;
  optionalLabel?: string;
};

export function Field({
  children,
  className,
  error,
  hint,
  id,
  label,
  optional,
  optionalLabel,
}: FieldProps) {
  const descriptionId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const control = isValidElement<FieldControlProps>(children)
    ? cloneElement(children, {
        id,
        "aria-describedby": descriptionId,
        "aria-invalid": Boolean(error) || undefined,
      })
    : children;

  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-xs font-semibold" htmlFor={id}>
        {label}
        {optional ? (
          <span className="font-normal text-muted-foreground">
            {" "}
            ({optionalLabel})
          </span>
        ) : null}
      </label>
      {control}
      {hint && !error ? (
        <p className="text-xs leading-5 text-muted-foreground" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="text-xs text-destructive" id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
