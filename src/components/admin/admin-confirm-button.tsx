"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { AlertCircle } from "lucide-react";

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
      <div
        className={cn(
          "min-w-64 rounded-xl border border-amber-200 bg-amber-50/95 p-3.5 text-left shadow-sm",
          className
        )}
      >
        <div className="flex items-start gap-2">
          <AlertCircle className="size-4 shrink-0 text-amber-600 mt-0.5" />
          <p className="text-xs leading-5 text-amber-950">
            <span className="font-bold text-gray-950">{target}</span> — {consequence}
          </p>
        </div>
        <div className="mt-3 flex items-center gap-2">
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
              "mt-2 text-xs font-semibold leading-5 text-rose-600"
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
      className={cn("rounded-lg shadow-2xs transition-all font-semibold", className)}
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

