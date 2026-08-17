"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { submitVendorProfileAction } from "@/app/(workspace)/vendor/onboarding/actions";
import { Button } from "@/components/ui/button";
import {
  vendorProfileSchema,
  type VendorProfileInput,
} from "@/features/vendors/schema";
import { en } from "@/i18n/messages/en";

const inputClassName =
  "mt-1.5 h-10 w-full rounded-sm border border-charcoal/30 bg-bone-light px-3 text-sm outline-none transition focus:border-charcoal focus:ring-2 focus:ring-amber/35 aria-invalid:border-destructive aria-invalid:ring-destructive/15";

export function VendorProfileForm() {
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<VendorProfileInput>({
    defaultValues: {
      business_name: "",
      company_code: "",
      vat_code: "",
    },
    resolver: zodResolver(vendorProfileSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await submitVendorProfileAction(values);

      if (result.ok) {
        setSuccessMessage(result.message);
        return;
      }

      setFormError(result.message);

      for (const [field, message] of Object.entries(
        result.fieldErrors ?? {},
      )) {
        if (message) {
          setError(field as keyof VendorProfileInput, { message });
        }
      }
    });
  });

  if (successMessage) {
    return (
      <section className="mt-7 border border-amber/40 bg-amber/10 p-5" role="status">
        <p className="eyebrow text-amber-dark">{en.vendor.profilePendingEyebrow}</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em]">
          {en.vendor.profilePendingTitle}
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {successMessage}
        </p>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          {en.vendor.approvalRevokesToken}
        </p>
      </section>
    );
  }

  const fields: Array<{
    autoComplete: string;
    id: keyof VendorProfileInput;
    label: string;
    optional?: boolean;
    type: string;
  }> = [
    {
      autoComplete: "organization",
      id: "business_name",
      label: en.vendor.businessName,
      type: "text",
    },
    {
      autoComplete: "off",
      id: "company_code",
      label: en.vendor.companyCode,
      optional: true,
      type: "text",
    },
    {
      autoComplete: "off",
      id: "vat_code",
      label: en.vendor.vatCode,
      optional: true,
      type: "text",
    },
  ];

  return (
    <form aria-busy={isPending} className="mt-7 space-y-4" noValidate onSubmit={onSubmit}>
      {fields.map((field) => (
        <div key={field.id}>
          <label className="text-xs font-semibold" htmlFor={field.id}>
            {field.label}
            {field.optional ? (
              <span className="font-normal text-muted-foreground">
                {" "}
                ({en.vendor.optional})
              </span>
            ) : null}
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
        {isPending ? en.vendor.submitting : en.vendor.submitProfile}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.vendor.submitting : ""}
      </span>
    </form>
  );
}
