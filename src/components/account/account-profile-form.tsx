"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { updateAccountProfileAction } from "@/features/users/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { User } from "@/features/auth/api";
import {
  accountProfileSchema,
  type AccountProfileInput,
} from "@/features/users/schema";
import { en } from "@/i18n/messages/en";

export function AccountProfileForm({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    resetField,
    setError,
  } = useForm<AccountProfileInput>({
    defaultValues: {
      email: user.email,
      name: user.name,
      password: "",
      phone: user.phone ?? "",
    },
    resolver: zodResolver(accountProfileSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);
    setSuccessMessage(null);

    startTransition(async () => {
      const result = await updateAccountProfileAction(values);

      if (result.ok) {
        setSuccessMessage(result.message);
        resetField("password");
        return;
      }

      setFormError(result.message);

      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        if (message) {
          setError(field as keyof AccountProfileInput, { message });
        }
      }
    });
  });

  return (
    <form
      aria-busy={isPending}
      className="space-y-4"
      noValidate
      onSubmit={onSubmit}
    >
      <Field error={errors.name?.message} id="account-name" label={en.account.profile.name}>
        <Input {...register("name")} autoComplete="name" />
      </Field>
      <Field
        error={errors.phone?.message}
        id="account-phone"
        label={en.account.profile.phone}
        optional
        optionalLabel={en.account.profile.optional}
      >
        <Input {...register("phone")} autoComplete="tel" type="tel" />
      </Field>
      <Field
        error={errors.email?.message}
        hint={en.account.profile.emailHint}
        id="account-email"
        label={en.account.profile.email}
      >
        <Input {...register("email")} autoComplete="email" type="email" />
      </Field>
      <Field
        error={errors.password?.message}
        hint={en.account.profile.passwordHint}
        id="account-password"
        label={en.account.profile.password}
        optional
        optionalLabel={en.account.profile.optional}
      >
        <Input {...register("password")} autoComplete="new-password" type="password" />
      </Field>

      {successMessage ? (
        <p
          className="border border-forest/30 bg-forest/8 p-3 text-xs text-forest"
          role="status"
        >
          {successMessage}
        </p>
      ) : null}

      {formError ? (
        <p
          className="border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive"
          role="alert"
        >
          {formError}
        </p>
      ) : null}

      <Button className="h-10 w-full" disabled={isPending} type="submit">
        {isPending ? en.account.profile.saving : en.account.profile.save}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.account.profile.saving : ""}
      </span>
    </form>
  );
}
