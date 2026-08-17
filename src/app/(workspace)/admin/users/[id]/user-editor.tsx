"use client";

import { useState, useTransition } from "react";

import {
  deactivateAdminUserAction,
  deleteAdminUserAction,
  updateAdminUserAction,
  type AdminActionResult,
} from "@/app/(workspace)/admin/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { User } from "@/features/auth/api";

export function UserEditor({ user }: { user: User }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AdminActionResult | null>(null);

  return (
    <div className="space-y-5">
      <form
        aria-busy={isPending}
        className="grid gap-4 p-4 sm:grid-cols-2"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const values = Object.fromEntries(new FormData(event.currentTarget));
          startTransition(async () => setResult(await updateAdminUserAction({ ...values, id: user.id })));
        }}
      >
        <Field error={result?.fieldErrors?.name} id="name" label="Name">
          <Input defaultValue={user.name} name="name" required />
        </Field>
        <Field error={result?.fieldErrors?.email} id="email" label="Email">
          <Input defaultValue={user.email} name="email" required type="email" />
        </Field>
        <Field error={result?.fieldErrors?.phone} id="phone" label="Phone" optional>
          <Input defaultValue={user.phone ?? ""} name="phone" type="tel" />
        </Field>
        <Field error={result?.fieldErrors?.role} id="role" label="Role">
          <Select defaultValue={user.role} name="role">
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
        <Field error={result?.fieldErrors?.status} id="status" label="Account status">
          <Select defaultValue={user.status} name="status">
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="blocked">Blocked</option>
          </Select>
        </Field>
        <div className="flex items-end">
          <Button disabled={isPending} type="submit">
            {isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
        <span aria-live="polite" className="sr-only">
          {isPending ? "Saving…" : ""}
        </span>
        {result ? (
          <p className={result.ok ? "sm:col-span-2 text-xs text-forest" : "sm:col-span-2 text-xs text-destructive"} role={result.ok ? "status" : "alert"}>
            {result.message}
          </p>
        ) : null}
      </form>

      <div className="flex flex-wrap gap-2 border-t border-charcoal/20 p-4">
        {user.status !== "blocked" ? (
          <AdminConfirmButton
            consequence="They will be unable to sign in or make changes until reactivated."
            confirmLabel="Block user"
            onConfirm={() => deactivateAdminUserAction({ id: user.id })}
            target={user.name}
          >
            Deactivate account
          </AdminConfirmButton>
        ) : null}
        <AdminConfirmButton
          consequence="This permanently deletes their account. Booking or financial history may prevent it."
          confirmLabel="Delete user permanently"
          onConfirm={() => deleteAdminUserAction({ id: user.id })}
          target={user.name}
        >
          Delete user
        </AdminConfirmButton>
      </div>
    </div>
  );
}
