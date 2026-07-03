"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ConfirmButtonProps = {
  ariaLabel?: string;
  children: React.ReactNode;
  className?: string;
  confirmLabel?: string;
  confirmPendingLabel?: string;
  cancelLabel?: string;
  disabled?: boolean;
  onConfirm: () => Promise<void> | void;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
};

export function ConfirmButton({
  ariaLabel,
  cancelLabel = "Cancel",
  children,
  className,
  confirmLabel = "Confirm",
  confirmPendingLabel,
  disabled,
  onConfirm,
  variant = "destructive",
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (armed) {
    return (
      <div className={cn("inline-flex items-center gap-1.5", className)}>
        <Button
          aria-label={ariaLabel}
          disabled={isPending}
          onClick={() => {
            startTransition(async () => {
              await onConfirm();
              setArmed(false);
            });
          }}
          size="sm"
          type="button"
          variant={variant}
        >
          {isPending && confirmPendingLabel ? confirmPendingLabel : confirmLabel}
        </Button>
        <Button
          disabled={isPending}
          onClick={() => setArmed(false)}
          size="sm"
          type="button"
          variant="ghost"
        >
          {cancelLabel}
        </Button>
      </div>
    );
  }

  return (
    <Button
      aria-label={ariaLabel}
      className={className}
      disabled={disabled}
      onClick={() => setArmed(true)}
      size="sm"
      type="button"
      variant={variant}
    >
      {children}
    </Button>
  );
}
