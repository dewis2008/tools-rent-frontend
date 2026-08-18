"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { registerAction } from "@/app/register/actions";
import {
  registerSchema,
  type RegisterInput,
  type RegisterRole,
} from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

const roleOptions: Array<{
  detail: string;
  icon: typeof Wrench;
  label: string;
  value: RegisterRole;
}> = [
  {
    detail: en.register.roleCustomerDetail,
    icon: Wrench,
    label: en.register.roleCustomer,
    value: "customer",
  },
  {
    detail: en.register.roleVendorDetail,
    icon: Building2,
    label: en.register.roleVendor,
    value: "vendor",
  },
];

const successMessageForRole: Record<RegisterRole, string> = {
  customer: en.register.successCustomer,
  vendor: en.register.successVendor,
};

export function RegisterForm() {
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    message: string;
    role: RegisterRole;
  } | null>(null);

  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<RegisterInput>({
    defaultValues: {
      email: "",
      name: "",
      password: "",
      password_confirmation: "",
      phone: "",
      role: "customer",
    },
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await registerAction(values);

      if (result.ok) {
        setSuccess({ message: result.message, role: values.role });
        return;
      }

      setFormError(result.message);

      for (const [field, message] of Object.entries(
        result.fieldErrors ?? {},
      )) {
        if (message) {
          setError(field as keyof RegisterInput, { message });
        }
      }
    });
  });

  if (success) {
    return (
      <div
        className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-6 text-center shadow-xs sm:p-8"
        role="status"
      >
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="size-7" />
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100/80 px-3 py-0.5 text-xs font-bold tracking-wider text-emerald-900 uppercase">
          <span>{en.register.successEyebrow}</span>
        </div>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-gray-950">
          {en.register.successTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          {successMessageForRole[success.role]}
        </p>
        <div className="mt-6">
          <Link
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#F3AA18] text-sm font-bold text-gray-950 shadow-sm transition-all hover:bg-[#d99000] hover:shadow active:scale-[0.99]"
            href="/login"
          >
            {en.common.signIn}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      aria-busy={isPending}
      className="space-y-4"
      noValidate
      onSubmit={onSubmit}
    >
      {/* Role Selection */}
      <fieldset>
        <legend className="block text-xs font-bold tracking-wider text-gray-700 uppercase">
          {en.register.roleLabel}
        </legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {roleOptions.map((option) => {
            const Icon = option.icon;
            return (
              <label
                className="group relative flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-white p-3.5 transition-all hover:border-gray-300 hover:bg-gray-50/50 has-checked:border-amber-500 has-checked:bg-amber-500/8 has-checked:ring-2 has-checked:ring-amber-500/20"
                htmlFor={`role-${option.value}`}
                key={option.value}
              >
                <input
                  {...register("role")}
                  aria-describedby={errors.role ? "role-error" : undefined}
                  className="mt-0.5 size-4 shrink-0 accent-[#F3AA18] text-[#F3AA18] focus:ring-amber-500"
                  id={`role-${option.value}`}
                  type="radio"
                  value={option.value}
                />
                <div className="flex-1 select-none">
                  <div className="flex items-center gap-1.5">
                    <Icon className="size-4 shrink-0 text-gray-500 transition-colors group-has-checked:text-[#d99000]" />
                    <span className="text-xs font-bold text-gray-900 sm:text-sm">
                      {option.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-gray-500 sm:text-xs">
                    {option.detail}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
        {errors.role ? (
          <p className="mt-1.5 text-xs font-medium text-red-600" id="role-error">
            {errors.role.message}
          </p>
        ) : null}
      </fieldset>

      {/* Full Name */}
      <div>
        <label
          className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
          htmlFor="name"
        >
          {en.register.name}
        </label>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            <User className="size-4" />
          </div>
          <input
            {...register("name")}
            aria-describedby={errors.name ? "name-error" : undefined}
            aria-invalid={Boolean(errors.name)}
            autoComplete="name"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white pr-4 pl-10 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:ring-4 aria-invalid:ring-red-500/15"
            id="name"
            placeholder="Jane Doe"
            type="text"
          />
        </div>
        {errors.name ? (
          <p className="mt-1.5 text-xs font-medium text-red-600" id="name-error">
            {errors.name.message}
          </p>
        ) : null}
      </div>

      {/* Email Address */}
      <div>
        <label
          className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
          htmlFor="email"
        >
          {en.register.email}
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

      {/* Phone Number (Optional) */}
      <div>
        <label
          className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
          htmlFor="phone"
        >
          {en.register.phone}
        </label>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
            <Phone className="size-4" />
          </div>
          <input
            {...register("phone")}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            aria-invalid={Boolean(errors.phone)}
            autoComplete="tel"
            className="h-11 w-full rounded-lg border border-gray-300 bg-white pr-4 pl-10 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:ring-4 aria-invalid:ring-red-500/15"
            id="phone"
            inputMode="tel"
            placeholder="+370 600 00000"
            type="tel"
          />
        </div>
        {errors.phone ? (
          <p className="mt-1.5 text-xs font-medium text-red-600" id="phone-error">
            {errors.phone.message}
          </p>
        ) : null}
      </div>

      {/* Password and Password Confirmation */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Password */}
        <div>
          <label
            className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
            htmlFor="password"
          >
            {en.register.password}
          </label>
          <div className="relative mt-1.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
              <Lock className="size-4" />
            </div>
            <input
              {...register("password")}
              aria-describedby={errors.password ? "password-error" : undefined}
              aria-invalid={Boolean(errors.password)}
              autoComplete="new-password"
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
            <p
              className="mt-1.5 text-xs font-medium text-red-600"
              id="password-error"
            >
              {errors.password.message}
            </p>
          ) : null}
        </div>

        {/* Confirm Password */}
        <div>
          <label
            className="block text-xs font-bold tracking-wider text-gray-700 uppercase"
            htmlFor="password_confirmation"
          >
            {en.register.passwordConfirmation}
          </label>
          <div className="relative mt-1.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
              <Lock className="size-4" />
            </div>
            <input
              {...register("password_confirmation")}
              aria-describedby={
                errors.password_confirmation
                  ? "password_confirmation-error"
                  : undefined
              }
              aria-invalid={Boolean(errors.password_confirmation)}
              autoComplete="new-password"
              className="h-11 w-full rounded-lg border border-gray-300 bg-white pr-10 pl-10 text-sm text-gray-900 placeholder:text-gray-400 transition-all focus:border-amber-500 focus:ring-4 focus:ring-amber-500/15 focus:outline-none aria-invalid:border-red-500 aria-invalid:ring-4 aria-invalid:ring-red-500/15"
              id="password_confirmation"
              placeholder="••••••••"
              type={showConfirmPassword ? "text" : "password"}
            />
            <button
              aria-label={
                showConfirmPassword ? "Hide password" : "Show password"
              }
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 transition-colors hover:text-gray-700 focus:text-gray-700 focus:outline-none"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              type="button"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {errors.password_confirmation ? (
            <p
              className="mt-1.5 text-xs font-medium text-red-600"
              id="password_confirmation-error"
            >
              {errors.password_confirmation.message}
            </p>
          ) : null}
        </div>
      </div>

      {/* Form Level Error */}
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
            <span>{en.register.pending}</span>
          </>
        ) : (
          <span>{en.common.createAccount}</span>
        )}
      </button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.register.pending : ""}
      </span>
    </form>
  );
}
