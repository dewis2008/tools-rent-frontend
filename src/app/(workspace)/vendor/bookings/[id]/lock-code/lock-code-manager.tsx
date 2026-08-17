"use client";

import { KeyRound, ShieldOff } from "lucide-react";
import { useState } from "react";

import {
  activateLockCodeAction,
  revealLockCodeAction,
  revokeLockCodeAction,
} from "@/app/(workspace)/vendor/bookings/[id]/lock-code/actions";
import { CreateLockCodeForm } from "@/app/(workspace)/vendor/bookings/[id]/lock-code/create-lock-code-form";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { StatusBadge } from "@/components/ui/status-badge";
import { en } from "@/i18n/messages/en";
import { formatDateTime } from "@/lib/format";

type LockCodeStatus =
  | "generated"
  | "sent"
  | "active"
  | "expired"
  | "revoked";

type BookingStatus =
  | "pending"
  | "paid"
  | "active"
  | "completed"
  | "cancelled";

type EmbeddedLockCode = {
  id: string;
  status: LockCodeStatus;
  valid_from: string;
  valid_until: string;
} | null;

type Message = { tone: "error" | "ok"; text: string };

const statusTone: Record<LockCodeStatus, "danger" | "good" | "neutral" | "warning"> = {
  generated: "neutral",
  sent: "warning",
  active: "good",
  expired: "neutral",
  revoked: "danger",
};

export function LockCodeManager({
  bookingId,
  bookingStatus,
  endAt,
  lockCode,
  startAt,
}: {
  bookingId: string;
  bookingStatus: BookingStatus;
  endAt: string;
  lockCode: EmbeddedLockCode;
  startAt: string;
}) {
  const [activatePending, setActivatePending] = useState(false);
  const [revealPending, setRevealPending] = useState(false);
  const [revealedCode, setRevealedCode] = useState<string | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [now] = useState(() => Date.now());

  const isBookingClosed =
    bookingStatus === "completed" || bookingStatus === "cancelled";
  const canCreate = bookingStatus === "paid" || bookingStatus === "active";
  const validFrom = lockCode ? Date.parse(lockCode.valid_from) : Number.NaN;
  const validUntil = lockCode ? Date.parse(lockCode.valid_until) : Number.NaN;
  const canActivate =
    bookingStatus === "active" &&
    ["generated", "sent"].includes(lockCode?.status ?? "") &&
    Number.isFinite(validFrom) &&
    Number.isFinite(validUntil) &&
    validFrom <= now &&
    now < validUntil;

  const handleActivate = () => {
    if (!lockCode || !canActivate) return;
    setMessage(null);
    setActivatePending(true);
    void activateLockCodeAction(bookingId, lockCode.id)
      .then((result) => {
        setMessage({ tone: result.ok ? "ok" : "error", text: result.message });
      })
      .finally(() => setActivatePending(false));
  };

  const handleReveal = () => {
    if (!lockCode) return;
    setMessage(null);
    setRevealPending(true);
    void revealLockCodeAction(bookingId, lockCode.id)
      .then((result) => {
      if (result.ok) {
        setRevealedCode(result.code);
      } else {
        setRevealedCode(null);
        setMessage({ tone: "error", text: result.message });
      }
      })
      .finally(() => setRevealPending(false));
  };

  const handleRevoke = () => async () => {
    if (!lockCode) return;
    const result = await revokeLockCodeAction(bookingId, lockCode.id);
    setMessage({ tone: result.ok ? "ok" : "error", text: result.message });
  };

  return (
    <section className="border border-charcoal/25 bg-bone-light">
      <div className="flex items-center gap-2 border-b border-charcoal/20 bg-charcoal px-4 py-3 text-bone">
        <KeyRound className="size-4 text-amber" />
        <h2 className="text-sm font-semibold">{en.lockCode.title}</h2>
      </div>

      <div className="space-y-4 p-4">
        {!lockCode ? (
          canCreate ? (
            <CreateLockCodeForm
              bookingId={bookingId}
              endAt={endAt}
              startAt={startAt}
            />
          ) : (
            <div className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
              <ShieldOff className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <p>
                {isBookingClosed
                  ? en.lockCode.bookingClosed
                  : en.lockCode.none}
              </p>
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <StatusBadge tone={statusTone[lockCode.status]}>
                {en.lockCode.statuses[lockCode.status]}
              </StatusBadge>
              <p className="text-xs text-muted-foreground">
                {en.lockCode.validRange(
                  formatDateTime(lockCode.valid_from) ?? "—",
                  formatDateTime(lockCode.valid_until) ?? "—",
                )}
              </p>
            </div>

            {isBookingClosed ? (
              <p className="text-xs leading-5 text-muted-foreground">
                {en.lockCode.bookingClosed}
              </p>
            ) : lockCode.status === "active" ? (
              <div className="space-y-3">
                <p className="text-xs leading-5 text-muted-foreground">
                  {en.lockCode.immutable}
                </p>
                {revealedCode ? (
                  <div className="border border-forest/30 bg-forest/8 p-3">
                    <p className="eyebrow text-forest">
                      {en.lockCode.revealed}
                    </p>
                    <p className="mt-1 font-mono text-lg font-semibold tracking-[0.15em]">
                      {revealedCode}
                    </p>
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={revealPending}
                    onClick={handleReveal}
                    size="sm"
                    variant="outline"
                  >
                    {revealPending ? en.lockCode.revealing : en.lockCode.reveal}
                  </Button>
                  <ConfirmButton
                    confirmLabel={en.lockCode.revokePending}
                    onConfirm={handleRevoke()}
                  >
                    {en.lockCode.revoke}
                  </ConfirmButton>
                </div>
              </div>
            ) : lockCode.status === "generated" || lockCode.status === "sent" ? (
              <div className="space-y-3">
                <p className="text-xs leading-5 text-muted-foreground">
                  {canActivate ? en.lockCode.activateHelp : en.lockCode.activateDisabled}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    disabled={activatePending || !canActivate}
                    onClick={handleActivate}
                    size="sm"
                  >
                    {en.lockCode.activate}
                  </Button>
                  <ConfirmButton
                    confirmLabel={en.lockCode.revokePending}
                    onConfirm={handleRevoke()}
                  >
                    {en.lockCode.revoke}
                  </ConfirmButton>
                </div>
              </div>
            ) : (
              <p className="text-xs leading-5 text-muted-foreground">
                {en.lockCode.statuses[lockCode.status]}
              </p>
            )}

            {message ? (
              <p
                className={
                  message.tone === "ok"
                    ? "border border-forest/30 bg-forest/8 p-3 text-xs text-forest"
                    : "border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive"
                }
                role="status"
              >
                {message.text}
              </p>
            ) : null}
            <span aria-live="polite" className="sr-only">
              {activatePending
                ? "Activating lock code…"
                : revealPending
                  ? en.lockCode.revealing
                  : ""}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
