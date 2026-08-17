"use client";

import { useEffect, useId, useRef, useState } from "react";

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
  const [isPending, setIsPending] = useState(false);
  const triggerId = useId();
  const wasArmed = useRef(false);

  useEffect(() => {
    if (!armed && wasArmed.current) {
      document.getElementById(triggerId)?.focus();
    }

    wasArmed.current = armed;
  }, [armed, triggerId]);

  if (armed) {
    return (
      <div className={cn("inline-flex items-center gap-1.5", className)}>
        <Button
          aria-label={ariaLabel}
          autoFocus
          disabled={isPending}
          onClick={() => {
            setIsPending(true);
            void (async () => {
              try {
                await onConfirm();
                setArmed(false);
              } finally {
                setIsPending(false);
              }
            })();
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
        <span aria-live="polite" className="sr-only">
          {isPending ? confirmPendingLabel ?? "Working…" : ""}
        </span>
      </div>
    );
  }

  return (
    <Button
      aria-label={ariaLabel}
      className={className}
      disabled={disabled}
      id={triggerId}
      onClick={() => setArmed(true)}
      size="sm"
      type="button"
      variant={variant}
    >
      {children}
    </Button>
  );
}
