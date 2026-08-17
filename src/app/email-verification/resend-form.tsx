"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { resendVerificationAction } from "@/app/email-verification/actions";
import { Button } from "@/components/ui/button";
import {
  emailVerificationResendSchema,
  type EmailVerificationResendInput,
} from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

export function ResendVerificationForm() {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<EmailVerificationResendInput>({
    defaultValues: { email: "" },
    resolver: zodResolver(emailVerificationResendSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await resendVerificationAction(values);

      if (result.ok) {
        setSuccessMessage(result.message);
        return;
      }

      setFormError(result.message);

      if (result.fieldErrors?.email) {
        setError("email", { message: result.fieldErrors.email });
      }
    });
  });

  if (successMessage) {
    return (
      <p className="border border-forest/35 bg-forest/8 p-3 text-xs text-forest" role="status">
        {successMessage}
      </p>
    );
  }

  return (
    <form aria-busy={isPending} className="space-y-3" noValidate onSubmit={onSubmit}>
      <p className="text-xs font-semibold text-muted-foreground">
        {en.emailVerification.resendPrompt}
      </p>
      <div>
        <label className="text-xs font-semibold" htmlFor="resend-email">
          {en.emailVerification.resendLabel}
        </label>
        <input
          {...register("email")}
          aria-describedby={errors.email ? "resend-email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
          autoComplete="email"
          className={inputClassName}
          id="resend-email"
          inputMode="email"
          type="email"
        />
        {errors.email ? (
          <p className="mt-1.5 text-xs text-destructive" id="resend-email-error">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p className="border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive" role="alert">
          {formError}
        </p>
      ) : null}

      <Button className="h-10 w-full" disabled={isPending} type="submit">
        {isPending
          ? en.emailVerification.resendPending
          : en.emailVerification.resendButton}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.emailVerification.resendPending : ""}
      </span>
    </form>
  );
}
