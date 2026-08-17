"use client";

import { Copy, KeyRound } from "lucide-react";
import { useState, useTransition } from "react";

import { revealCustomerLockCodeAction } from "@/app/(workspace)/account/bookings/[id]/reveal-lock-code-action";
import { Button } from "@/components/ui/button";
import { en } from "@/i18n/messages/en";

type Feedback = { text: string; tone: "error" | "ok" };

export function CustomerLockCodeReveal({ bookingId }: { bookingId: string }) {
  const [isPending, startTransition] = useTransition();
  const [revealedCode, setRevealedCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleReveal = () => {
    setFeedback(null);

    startTransition(async () => {
      try {
        const result = await revealCustomerLockCodeAction(bookingId);

        if (result.ok) {
          setRevealedCode(result.code);
          return;
        }

        setRevealedCode(null);
        setFeedback({ text: result.message, tone: "error" });
      } catch {
        setRevealedCode(null);
        setFeedback({ text: en.lockCode.revealUnavailable, tone: "error" });
      }
    });
  };

  const handleCopy = async () => {
    if (!revealedCode) return;

    try {
      await navigator.clipboard.writeText(revealedCode);
      setFeedback({ text: en.lockCode.copied, tone: "ok" });
    } catch {
      setFeedback({ text: en.lockCode.copyUnavailable, tone: "error" });
    }
  };

  return (
    <div aria-busy={isPending} className="flex flex-col gap-3">
      {revealedCode ? (
        <div className="border border-forest/30 bg-forest/8 p-3">
          <p className="eyebrow text-forest">{en.lockCode.revealed}</p>
          <code className="mt-1 block text-lg font-semibold tracking-[0.15em]">
            {revealedCode}
          </code>
          <Button
            className="mt-3"
            onClick={handleCopy}
            size="sm"
            type="button"
            variant="outline"
          >
            <Copy data-icon="inline-start" />
            {en.lockCode.copy}
          </Button>
        </div>
      ) : (
        <Button
          disabled={isPending}
          onClick={handleReveal}
          size="sm"
          type="button"
          variant="outline"
        >
          <KeyRound data-icon="inline-start" />
          {isPending ? en.lockCode.revealing : en.lockCode.reveal}
        </Button>
      )}

      {feedback ? (
        <p
          className={
            feedback.tone === "ok"
              ? "text-xs text-forest"
              : "text-xs text-destructive"
          }
          role={feedback.tone === "ok" ? "status" : "alert"}
        >
          {feedback.text}
        </p>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {isPending ? en.lockCode.revealing : ""}
      </span>
    </div>
  );
}
