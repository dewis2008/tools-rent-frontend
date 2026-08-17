"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ActionResult = { message?: string; ok?: boolean } | undefined;

export function AdminConfirmButton({
  cancelLabel = "Cancel",
  children,
  className,
  confirmLabel = "Confirm action",
  consequence,
  disabled,
  onConfirm,
  target,
  variant = "destructive",
}: {
  cancelLabel?: string;
  children: React.ReactNode;
  className?: string;
  confirmLabel?: string;
  consequence: string;
  disabled?: boolean;
  onConfirm: () => Promise<ActionResult>;
  target: string;
  variant?: "default" | "destructive" | "outline" | "secondary";
}) {
  const [armed, setArmed] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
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
      <div className={cn("min-w-52 border border-amber/60 bg-amber/10 p-2", className)}>
        <p className="text-xs leading-5">
          <span className="font-semibold">{target}</span> — {consequence}
        </p>
        <div className="mt-2 flex items-center gap-1.5">
          <Button
            autoFocus
            disabled={isPending}
            onClick={() => {
              startTransition(async () => {
                const result = await onConfirm();
                setMessage(result?.message ?? null);
                if (result?.ok) setArmed(false);
              });
            }}
            size="sm"
            type="button"
            variant={variant}
          >
            {isPending ? "Working…" : confirmLabel}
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
            {isPending ? "Working…" : ""}
          </span>
        </div>
        {message ? (
          <p
            className={cn(
              "mt-2 text-xs leading-5",
              message && "text-destructive",
            )}
            role="alert"
          >
            {message}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <Button
      className={className}
      disabled={disabled}
      id={triggerId}
      onClick={() => {
        setMessage(null);
        setArmed(true);
      }}
      size="sm"
      type="button"
      variant={variant}
    >
      {children}
    </Button>
  );
}
