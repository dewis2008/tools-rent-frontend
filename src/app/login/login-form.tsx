"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { loginAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { loginSchema, type LoginInput } from "@/features/auth/schema";

const inputClassName =
  "mt-2 h-11 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm outline-none transition focus:border-stone-700 focus:ring-3 focus:ring-stone-900/10 aria-invalid:border-red-600";

export function LoginForm() {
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
      const result = await loginAction(values);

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

      router.replace("/tools");
      router.refresh();
    });
  });

  return (
    <form className="mt-8 space-y-5" noValidate onSubmit={onSubmit}>
      <div>
        <label className="text-sm font-medium text-stone-800" htmlFor="email">
          Email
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
          <p className="mt-1.5 text-sm text-red-700" id="email-error">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div>
        <label
          className="text-sm font-medium text-stone-800"
          htmlFor="password"
        >
          Password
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
          <p className="mt-1.5 text-sm text-red-700" id="password-error">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {formError ? (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
          {formError}
        </p>
      ) : null}

      <Button className="h-11 w-full" disabled={isPending} type="submit">
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
