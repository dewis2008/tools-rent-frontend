"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { createToolAction } from "@/app/(workspace)/vendor/tools/new/actions";
import { updateToolAction } from "@/app/(workspace)/vendor/tools/[id]/actions";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/features/categories/api";
import {
  toolFormSchema,
  type ToolFormErrors,
  type ToolFormInput,
} from "@/features/tools/schema";
import { en } from "@/i18n/messages/en";

type ToolFormProps = {
  categories: Category[];
  defaultValues?: Partial<ToolFormInput>;
  mode: "create" | "edit";
  toolId?: string;
};

type SubmitOutcome = {
  ok: boolean;
  message?: string;
  fieldErrors?: ToolFormErrors;
  toolId?: string;
};

function buildDefaultValues(
  values?: Partial<ToolFormInput>,
): ToolFormInput {
  return {
    address: values?.address ?? "",
    category_id: values?.category_id ? String(values.category_id) : "",
    city: values?.city ?? "",
    deposit_amount: values?.deposit_amount
      ? String(values.deposit_amount)
      : "0",
    description: values?.description ?? "",
    price_per_day: values?.price_per_day ? String(values.price_per_day) : "",
    title: values?.title ?? "",
    map_latitude: values?.map_latitude ?? "",
    map_longitude: values?.map_longitude ?? "",
  };
}

export function ToolForm({
  categories,
  defaultValues,
  mode,
  toolId,
}: ToolFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const {
    formState: { errors },
    handleSubmit,
    register,
    setError,
  } = useForm<ToolFormInput>({
    defaultValues: buildDefaultValues(defaultValues),
    resolver: zodResolver(toolFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      let outcome: SubmitOutcome;

      if (mode === "create") {
        const result = await createToolAction(values);
        outcome = result.ok
          ? { ok: true, toolId: result.toolId }
          : { ok: false, message: result.message, fieldErrors: result.fieldErrors };
      } else {
        const result = await updateToolAction(toolId ?? "", values);
        outcome = result.ok
          ? { ok: true, message: result.message }
          : { ok: false, message: result.message, fieldErrors: result.fieldErrors };
      }

      if (outcome.ok) {
        if (mode === "create" && outcome.toolId) {
          router.push(`/vendor/tools/${outcome.toolId}`);
          return;
        }

        setSuccessMessage(outcome.message ?? null);
        setFormError(null);
        return;
      }

      setFormError(outcome.message ?? en.form.unknownError);
      setSuccessMessage(null);

      for (const [field, message] of Object.entries(outcome.fieldErrors ?? {})) {
        if (message) {
          setError(field as keyof ToolFormInput, { message });
        }
      }
    });
  });

  return (
    <form aria-busy={isPending} className="space-y-4" noValidate onSubmit={onSubmit}>
      <Field
        error={errors.title?.message}
        id="title"
        label={en.tool.form.title}
      >
        <Input
          {...register("title")}
          autoComplete="off"
          type="text"
        />
      </Field>

      <Field
        error={errors.category_id?.message}
        id="category_id"
        label={en.tool.form.category}
      >
        <Select {...register("category_id")} defaultValue={buildDefaultValues(defaultValues).category_id}>
          <option value="">{en.tool.form.categoryPlaceholder}</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        error={errors.description?.message}
        hint={en.tool.form.descriptionHint}
        id="description"
        label={en.tool.form.description}
      >
        <Textarea {...register("description")} rows={4} />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          error={errors.price_per_day?.message}
          id="price_per_day"
          label={en.tool.form.pricePerDay}
        >
          <Input
            {...register("price_per_day")}
            inputMode="decimal"
            min="0"
            step="0.01"
            type="number"
          />
        </Field>

        <Field
          error={errors.deposit_amount?.message}
          id="deposit_amount"
          label={en.tool.form.depositAmount}
        >
          <Input
            {...register("deposit_amount")}
            inputMode="decimal"
            min="0"
            step="0.01"
            type="number"
          />
        </Field>
      </div>

      <Field
        error={errors.city?.message}
        id="city"
        label={en.tool.form.city}
      >
        <Input {...register("city")} autoComplete="address-level2" type="text" />
      </Field>

      <Field
        error={errors.address?.message}
        hint={en.tool.form.addressHint}
        id="address"
        label={en.tool.form.address}
      >
        <Input {...register("address")} autoComplete="street-address" type="text" />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          error={errors.map_latitude?.message}
          hint={en.tool.form.mapCoordinatesHint}
          id="map_latitude"
          label={en.tool.form.mapLatitude}
        >
          <Input {...register("map_latitude")} inputMode="decimal" step="any" type="number" />
        </Field>
        <Field
          error={errors.map_longitude?.message}
          id="map_longitude"
          label={en.tool.form.mapLongitude}
        >
          <Input {...register("map_longitude")} inputMode="decimal" step="any" type="number" />
        </Field>
      </div>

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
        {isPending
          ? mode === "create"
            ? en.tool.form.creating
            : en.tool.form.saving
          : mode === "create"
            ? en.tool.form.create
            : en.tool.form.save}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? en.tool.form.creating : ""}
      </span>
    </form>
  );
}
