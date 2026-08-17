"use client";

import { Dice5 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { createLockCodeAction } from "@/app/(workspace)/vendor/bookings/[id]/lock-code/actions";
import {
  initialLockCodeActionState,
  type LockCodeActionState,
} from "@/app/(workspace)/vendor/bookings/[id]/lock-code/state";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { en } from "@/i18n/messages/en";

function toDateTimeLocal(iso: string): string {
  return iso.slice(0, 16);
}

function generateCode(): string {
  return String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0");
}

export function CreateLockCodeForm({
  bookingId,
  endAt,
  startAt,
}: {
  bookingId: string;
  endAt: string;
  startAt: string;
}) {
  const [state, setState] = useState<LockCodeActionState>(initialLockCodeActionState);
  const [isPending, setIsPending] = useState(false);
  const [code, setCode] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsPending(true);

    void createLockCodeAction(bookingId, state, new FormData(event.currentTarget))
      .then(setState)
      .finally(() => setIsPending(false));
  };

  return (
    <form aria-busy={isPending} className="space-y-4" noValidate onSubmit={handleSubmit}>
      <div>
        <label className="text-xs font-semibold" htmlFor="code">
          {en.lockCode.code}
        </label>
        <div className="mt-1.5 flex gap-2">
          <Input
            aria-describedby={state.fieldErrors?.code ? "code-error" : "code-hint"}
            aria-invalid={Boolean(state.fieldErrors?.code) || undefined}
            id="code"
            maxLength={20}
            name="code"
            onChange={(event) => setCode(event.target.value)}
            required
            value={code}
          />
          <Button
            onClick={() => setCode(generateCode())}
            type="button"
            variant="outline"
          >
            <Dice5 data-icon="inline-start" /> {en.lockCode.generate}
          </Button>
        </div>
        {state.fieldErrors?.code ? (
          <p className="mt-1.5 text-xs text-destructive" id="code-error" role="alert">
            {state.fieldErrors.code}
          </p>
        ) : (
          <p className="mt-1.5 text-xs leading-5 text-muted-foreground" id="code-hint">
            {en.lockCode.codeHint}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          error={state.fieldErrors?.valid_from}
          id="valid_from"
          label={en.lockCode.validFrom}
        >
          <Input
            defaultValue={toDateTimeLocal(startAt)}
            name="valid_from"
            required
            type="datetime-local"
          />
        </Field>
        <Field
          error={state.fieldErrors?.valid_until}
          id="valid_until"
          label={en.lockCode.validUntil}
        >
          <Input
            defaultValue={toDateTimeLocal(endAt)}
            name="valid_until"
            required
            type="datetime-local"
          />
        </Field>
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        {en.lockCode.validityHint}
      </p>

      {state.message ? (
        <p
          className={
            state.ok
              ? "border border-forest/30 bg-forest/8 p-3 text-xs text-forest"
              : "border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive"
          }
          role="status"
        >
          {state.message}
        </p>
      ) : null}

      <span aria-live="polite" className="sr-only">
        {isPending ? en.lockCode.creating : ""}
      </span>

      <Button className="h-10 w-full" disabled={isPending} type="submit">
        {isPending ? en.lockCode.creating : en.lockCode.create}
      </Button>
    </form>
  );
}
