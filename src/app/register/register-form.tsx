"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { registerAction } from "@/app/register/actions";
import { Button } from "@/components/ui/button";
import {
  registerSchema,
  type RegisterInput,
  type RegisterRole,
} from "@/features/auth/schema";
import { en } from "@/i18n/messages/en";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

const roleOptions: Array<{
  detail: string;
  label: string;
  value: RegisterRole;
}> = [
  {
    detail: en.register.roleCustomerDetail,
    label: en.register.roleCustomer,
    value: "customer",
  },
  {
    detail: en.register.roleVendorDetail,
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

      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        if (message) {
          setError(field as keyof RegisterInput, { message });
        }
      }
    });
  });

  if (success) {
    return (
      <section className="mt-7 border border-forest/35 bg-forest/8 p-5" role="status">
        <CheckCircle2 className="size-6 text-forest" />
        <p className="eyebrow mt-5 text-forest">{en.register.successEyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
          {en.register.successTitle}
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {successMessageForRole[success.role]}
        </p>
        <Button className="mt-5" render={<Link href="/login" />}>
          {en.common.signIn}
        </Button>
      </section>
    );
  }

  const fields: Array<{
    autoComplete: string;
    id: keyof RegisterInput;
    label: string;
    type: string;
  }> = [
    { autoComplete: "name", id: "name", label: en.register.name, type: "text" },
    { autoComplete: "email", id: "email", label: en.register.email, type: "email" },
    { autoComplete: "tel", id: "phone", label: en.register.phone, type: "tel" },
    { autoComplete: "new-password", id: "password", label: en.register.password, type: "password" },
    {
      autoComplete: "new-password",
      id: "password_confirmation",
      label: en.register.passwordConfirmation,
      type: "password",
    },
  ];

  return (
    <form aria-busy={isPending} className="mt-7 space-y-4" noValidate onSubmit={onSubmit}>
      <fieldset>
        <legend className="text-xs font-semibold">{en.register.roleLabel}</legend>
        <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
          {roleOptions.map((option) => (
            <label
              className="flex cursor-pointer gap-2 rounded-sm border border-charcoal/30 bg-bone-light px-3 py-2.5 text-sm transition has-[input:checked]:border-charcoal has-[input:checked]:ring-2 has-[input:checked]:ring-amber/35 aria-invalid:border-destructive"
              key={option.value}
            >
              <input
                aria-describedby={errors.role ? "role-error" : undefined}
                className="mt-0.5 size-4 accent-forest"
                type="radio"
                value={option.value}
                {...register("role")}
              />
              <span className="grid gap-0.5">
                <span className="font-semibold">{option.label}</span>
                <span className="text-xs text-muted-foreground">
                  {option.detail}
                </span>
              </span>
            </label>
          ))}
        </div>
        {errors.role ? (
          <p className="mt-1.5 text-xs text-destructive" id="role-error">
            {errors.role?.message}
          </p>
        ) : null}
      </fieldset>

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
        {isPending ? en.register.pending : en.common.createAccount}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.register.pending : ""}
      </span>
    </form>
  );
}
