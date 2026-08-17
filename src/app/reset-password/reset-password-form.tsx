"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { resetPasswordAction } from "@/app/reset-password/actions";
import { Button } from "@/components/ui/button";
import { resetPasswordSchema, type ResetPasswordInput } from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

export function ResetPasswordForm({
  email,
  token,
}: {
  email: string;
  token: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<ResetPasswordInput>({
    defaultValues: {
      email,
      password: "",
      password_confirmation: "",
      token,
    },
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await resetPasswordAction(values);

      if (result.ok) {
        setSuccessMessage(result.message);
        return;
      }

      setFormError(result.message);

      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        if (message) {
          setError(field as keyof ResetPasswordInput, { message });
        }
      }
    });
  });

  if (successMessage) {
    return (
      <section className="mt-7 border border-forest/35 bg-forest/8 p-5" role="status">
        <CheckCircle2 className="size-6 text-forest" />
        <p className="eyebrow mt-5 text-forest">{en.resetPassword.successEyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
          {en.resetPassword.successTitle}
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

  const fields: Array<{
    autoComplete: string;
    id: keyof ResetPasswordInput;
    label: string;
    type: string;
  }> = [
    { autoComplete: "email", id: "email", label: en.resetPassword.emailLabel, type: "email" },
    { autoComplete: "new-password", id: "password", label: en.resetPassword.passwordLabel, type: "password" },
    {
      autoComplete: "new-password",
      id: "password_confirmation",
      label: en.resetPassword.passwordConfirmationLabel,
      type: "password",
    },
  ];

  return (
    <form aria-busy={isPending} className="mt-7 space-y-4" noValidate onSubmit={onSubmit}>
      <input type="hidden" value={token} {...register("token")} />

      {fields.map((field) => (
        <div key={field.id}>
          <label className="text-xs font-semibold" htmlFor={field.id}>
            {field.label}
          </label>
          <input
            {...register(field.id)}
            aria-describedby={errors[field.id] ? `${field.id}-error` : undefined}
            aria-invalid={Boolean(errors[field.id])}
            autoComplete={field.autoComplete}
            className={inputClassName}
            id={field.id}
            type={field.type}
          />
          {errors[field.id] ? (
            <p className="mt-1.5 text-xs text-destructive" id={`${field.id}-error`}>
              {errors[field.id]?.message}
            </p>
          ) : null}
        </div>
      ))}

      {formError ? (
        <p className="border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive" role="alert">
          {formError}
        </p>
      ) : null}

      <Button className="h-10 w-full" disabled={isPending} type="submit">
        {isPending ? en.resetPassword.pending : en.resetPassword.button}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.resetPassword.pending : ""}
      </span>
    </form>
  );
}
