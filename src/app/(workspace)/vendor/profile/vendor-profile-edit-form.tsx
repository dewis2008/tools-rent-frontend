"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { updateVendorProfileAction } from "@/app/(workspace)/vendor/profile/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { Vendor } from "@/features/vendors/api";
import {
  vendorProfileSchema,
  type VendorProfileInput,
} from "@/features/vendors/schema";
import { en } from "@/i18n/messages/en";

export function VendorProfileEditForm({ vendor }: { vendor: Vendor }) {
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
      business_name: vendor.business_name,
      company_code: vendor.company_code ?? "",
      vat_code: vendor.vat_code ?? "",
    },
    resolver: zodResolver(vendorProfileSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await updateVendorProfileAction(values);

      if (result.ok) {
        setSuccessMessage(result.message);
        setFormError(null);
        return;
      }

      setFormError(result.message);
      setSuccessMessage(null);

      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        if (message) {
          setError(field as keyof VendorProfileInput, { message });
        }
      }
    });
  });

  const fields: Array<{
    autoComplete: string;
    id: keyof VendorProfileInput;
    label: string;
    optional?: boolean;
    type: string;
  }> = [
    { autoComplete: "organization", id: "business_name", label: en.vendor.profile.businessName, type: "text" },
    { autoComplete: "off", id: "company_code", label: en.vendor.profile.companyCode, optional: true, type: "text" },
    { autoComplete: "off", id: "vat_code", label: en.vendor.profile.vatCode, optional: true, type: "text" },
  ];

  return (
    <form aria-busy={isPending} className="space-y-4" noValidate onSubmit={onSubmit}>
      {fields.map((field) => (
        <Field
          error={errors[field.id]?.message}
          id={field.id}
          key={field.id}
          label={field.label}
          optional={field.optional}
          optionalLabel={en.vendor.profile.optional}
        >
          <Input
            {...register(field.id)}
            autoComplete={field.autoComplete}
            type={field.type}
          />
        </Field>
      ))}

      {successMessage ? (
        <p className="border border-forest/30 bg-forest/8 p-3 text-xs text-forest" role="status">
          {successMessage}
        </p>
      ) : null}

      {formError ? (
        <p className="border border-destructive/35 bg-destructive/8 p-3 text-xs text-destructive" role="alert">
          {formError}
        </p>
      ) : null}

      <Button className="h-10 w-full" disabled={isPending} type="submit">
        {isPending ? en.vendor.profile.saving : en.vendor.profile.save}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.vendor.profile.saving : ""}
      </span>
    </form>
  );
}
