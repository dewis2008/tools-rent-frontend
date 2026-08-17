"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { forgotPasswordAction } from "@/app/forgot-password/actions";
import { Button } from "@/components/ui/button";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

export function ForgotPasswordForm() {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<ForgotPasswordInput>({
    defaultValues: { email: "" },
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await forgotPasswordAction(values);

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
      <section className="mt-7 border border-forest/35 bg-forest/8 p-5" role="status">
        <CheckCircle2 className="size-6 text-forest" />
        <p className="eyebrow mt-5 text-forest">{en.forgotPassword.successEyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
          {en.forgotPassword.successTitle}
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {successMessage}
        </p>
        <Button className="mt-5" render={<Link href="/login" />}>
          {en.common.signIn}
        </Button>
      </section>
    );
  }

  return (
    <form aria-busy={isPending} className="mt-7 space-y-4" noValidate onSubmit={onSubmit}>
      <div>
        <label className="text-xs font-semibold" htmlFor="email">
          {en.forgotPassword.emailLabel}
        </label>
        <input
          {...register("email")}
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
          autoComplete="email"
          className={inputClassName}
          id="email"
          inputMode="email"
          type="email"
        />
        {errors.email ? (
          <p className="mt-1.5 text-xs text-destructive" id="email-error">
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
        {isPending ? en.forgotPassword.pending : en.forgotPassword.button}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.forgotPassword.pending : ""}
      </span>
    </form>
  );
}
