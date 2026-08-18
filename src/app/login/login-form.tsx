"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { loginAction } from "@/app/login/actions";
import { loginSchema, type LoginInput } from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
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
    <form aria-busy={isPending} className="space-y-4" noValidate onSubmit={onSubmit}>
      {/* Email Field */}
      <div>
        <label
          className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
          htmlFor="email"
        >
          {en.login.email}
        </label>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            <Mail className="size-4" />
          </div>
          <input
            {...register("email")}
            aria-describedby={errors.email ? "email-error" : undefined}
            aria-invalid={Boolean(errors.email)}
            autoComplete="email"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white pr-4 pl-10 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:ring-4 aria-invalid:ring-red-500/15"
            id="email"
            inputMode="email"
            placeholder="you@example.com"
            type="email"
          />
        </div>
        {errors.email ? (
          <p className="mt-1.5 text-xs font-medium text-red-600" id="email-error">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      {/* Password Field */}
      <div>
        <label
          className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
          htmlFor="password"
        >
          {en.login.password}
        </label>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            <Lock className="size-4" />
          </div>
          <input
            {...register("password")}
            aria-describedby={errors.password ? "password-error" : undefined}
            aria-invalid={Boolean(errors.password)}
            autoComplete="current-password"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white pr-10 pl-10 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:ring-4 aria-invalid:ring-red-500/15"
            id="password"
            placeholder="••••••••"
            type={showPassword ? "text" : "password"}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors hover:text-gray-700 focus:text-gray-700 focus:outline-none"
            onClick={() => setShowPassword(!showPassword)}
            type="button"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
        {errors.password ? (
          <p className="mt-1.5 text-xs font-medium text-red-600" id="password-error">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {/* Form Error Banner */}
      {formError ? (
        <div
          className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-600" />
          <span>{formError}</span>
        </div>
      ) : null}

      {/* Submit Button */}
      <button
        className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#F3AA18] text-sm font-bold text-gray-950 shadow-sm transition-all hover:bg-[#d99000] hover:shadow active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isPending}
        type="submit"
      >
        {isPending ? (
          <>
            <Loader2 className="size-4 animate-spin text-gray-950" />
            <span>{en.login.pending}</span>
          </>
        ) : (
          <span>{en.common.signIn}</span>
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.login.pending : ""}
      </span>
    </form>
  );
}
