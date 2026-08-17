"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { loginAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginInput } from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<LoginInput>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await loginAction(values, nextPath);

      if (!result.ok) {
        setFormError(result.message);

        for (const [field, message] of Object.entries(
          result.fieldErrors ?? {},
        )) {
          if (message) {
            setError(field as keyof LoginInput, { message });
          }
        }

        return;
      }

      router.replace(result.redirectTo);
      router.refresh();
    });
  });

  return (
    <form aria-busy={isPending} className="mt-7 space-y-4" noValidate onSubmit={onSubmit}>
      <div>
        <label className="text-xs font-semibold text-charcoal" htmlFor="email">
          {en.login.email}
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

      <div>
        <label
          className="text-xs font-semibold text-charcoal"
          htmlFor="password"
        >
          {en.login.password}
        </label>
        <input
          {...register("password")}
          aria-describedby={errors.password ? "password-error" : undefined}
          aria-invalid={Boolean(errors.password)}
          autoComplete="current-password"
          className={inputClassName}
          id="password"
          type="password"
        />
        {errors.password ? (
          <p className="mt-1.5 text-xs text-destructive" id="password-error">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p
          className="border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive"
          role="alert"
        >
          {formError}
        </p>
      ) : null}

      <Button className="h-10 w-full" disabled={isPending} type="submit">
        {isPending ? en.login.pending : en.common.signIn}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.login.pending : ""}
      </span>
    </form>
  );
}
