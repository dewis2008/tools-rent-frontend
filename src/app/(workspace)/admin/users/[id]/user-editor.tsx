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
    <div>
      <form
        aria-busy={isPending}
        className="grid gap-5 p-5 sm:grid-cols-2"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          const values = Object.fromEntries(new FormData(event.currentTarget));
          startTransition(async () =>
            setResult(await updateAdminUserAction({ ...values, id: user.id }))
          );
        }}
      >
        <Field error={result?.fieldErrors?.name} id="name" label="Name">
          <Input
            className="h-10 rounded-lg border-gray-200 bg-gray-50/50 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
            defaultValue={user.name}
            name="name"
            required
          />
        </Field>
        <Field error={result?.fieldErrors?.email} id="email" label="Email">
          <Input
            className="h-10 rounded-lg border-gray-200 bg-gray-50/50 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
            defaultValue={user.email}
            name="email"
            required
            type="email"
          />
        </Field>
        <Field error={result?.fieldErrors?.phone} id="phone" label="Phone" optional>
          <Input
            className="h-10 rounded-lg border-gray-200 bg-gray-50/50 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
            defaultValue={user.phone ?? ""}
            name="phone"
            type="tel"
          />
        </Field>
        <Field error={result?.fieldErrors?.role} id="role" label="Role">
          <Select
            className="h-10 rounded-lg border-gray-200 bg-gray-50/50 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
            defaultValue={user.role}
            name="role"
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
        <Field error={result?.fieldErrors?.status} id="status" label="Account status">
          <Select
            className="h-10 rounded-lg border-gray-200 bg-gray-50/50 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
            defaultValue={user.status}
            name="status"
          >
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="blocked">Blocked</option>
          </Select>
        </Field>
        <div className="flex items-end sm:col-span-2 pt-2">
          <Button
            className="h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-6 shadow-2xs"
            disabled={isPending}
            type="submit"
          >
            {isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
        <span aria-live="polite" className="sr-only">
          {isPending ? "Saving…" : ""}
        </span>
        {result ? (
          <p
            className={
              result.ok
                ? "sm:col-span-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 p-3 rounded-lg"
                : "sm:col-span-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-lg"
            }
            role={result.ok ? "status" : "alert"}
          >
            {result.message}
          </p>
        ) : null}
      </form>

      <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 bg-gray-50/60 p-5">
        {user.status !== "blocked" ? (
          <AdminConfirmButton
            consequence="They will be unable to sign in or make changes until reactivated."
            confirmLabel="Block user"
            onConfirm={() => deactivateAdminUserAction({ id: user.id })}
            target={user.name}
            variant="outline"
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

