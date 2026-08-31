"use client";

import { Pencil, Plus, Tag } from "lucide-react";
import { useState, useTransition } from "react";

import {
  createAdminCategoryAction,
  deleteAdminCategoryAction,
  updateAdminCategoryAction,
  type AdminActionResult,
} from "@/app/(workspace)/admin/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";
import { adminTableCellClass, adminTableHeadClass } from "@/components/admin/admin-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category } from "@/features/categories/api";

function CategoryFields({ category }: { category?: Category }) {
  return (
    <>
      <Input
        aria-label="Category name"
        className="h-10 rounded-lg border-gray-200 bg-gray-50/50 focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
        defaultValue={category?.name}
        name="name"
        placeholder="Category name"
        required
      />
      <Input
        aria-label="Category slug"
        className="h-10 rounded-lg border-gray-200 bg-gray-50/50 font-mono text-xs focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
        defaultValue={category?.slug}
        name="slug"
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        placeholder="category-slug"
        required
      />
    </>
  );
}

function CategoryForm({
  category,
  onDone,
}: {
  category?: Category;
  onDone?: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AdminActionResult | null>(null);

  return (
    <form
      aria-busy={isPending}
      className="grid gap-3 sm:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1fr)_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        const values = Object.fromEntries(new FormData(event.currentTarget));
        const input = category ? { ...values, id: category.id } : values;

        startTransition(async () => {
          const nextResult = category
            ? await updateAdminCategoryAction(input)
            : await createAdminCategoryAction(input);
          setResult(nextResult);
          if (nextResult.ok) {
            event.currentTarget.reset();
            onDone?.();
          }
        });
      }}
    >
      <CategoryFields category={category} />
      <Button
        className={
          category
            ? "h-10 rounded-lg text-xs font-semibold shadow-2xs"
            : "h-10 rounded-lg bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] px-5 shadow-2xs"
        }
        disabled={isPending}
        type="submit"
        variant={category ? "outline" : "default"}
      >
        {category ? (
          <Pencil data-icon="inline-start" className="size-3.5" />
        ) : (
          <Plus data-icon="inline-start" className="size-3.5" />
        )}
        {isPending ? "Saving…" : category ? "Save" : "Add category"}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? "Saving…" : ""}
      </span>
      {result ? (
        <p
          className={
            result.ok
              ? "sm:col-span-3 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg"
              : "sm:col-span-3 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 p-2.5 rounded-lg"
          }
          role={result.ok ? "status" : "alert"}
        >
          {result.message}
        </p>
      ) : null}
    </form>
  );
}

function CategoryRow({ category }: { category: Category }) {
  const [editing, setEditing] = useState(false);

  return (
    <tr className="transition-colors hover:bg-amber-50/20">
      <td className={adminTableCellClass}>
        {editing ? (
          <CategoryForm category={category} onDone={() => setEditing(false)} />
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600 ring-1 ring-orange-500/20">
              <Tag className="size-4" />
            </div>
            <div>
              <p className="font-bold text-gray-900">{category.name}</p>
              <p className="font-mono text-[11px] text-gray-400">ID #{category.id}</p>
            </div>
          </div>
        )}
      </td>
      {!editing ? (
        <>
          <td className={adminTableCellClass}>
            <span className="inline-flex items-center rounded-md bg-gray-100 px-2.5 py-0.5 font-mono text-xs text-gray-700">
              {category.slug}
            </span>
          </td>
          <td className={`${adminTableCellClass} text-right`}>
            <div className="flex justify-end gap-2">
              <Button
                className="h-8 rounded-lg text-xs font-semibold shadow-2xs"
                onClick={() => setEditing(true)}
                size="sm"
                type="button"
                variant="outline"
              >
                Edit
              </Button>
              <AdminConfirmButton
                className="bg-rose-50 text-rose-700 hover:bg-rose-100 ring-1 ring-rose-600/20 border-transparent shadow-2xs"
                consequence="This cannot be undone. Categories still used by tools will remain protected."
                confirmLabel="Delete category"
                onConfirm={() => deleteAdminCategoryAction({ id: category.id })}
                target={category.name}
              >
                Delete
              </AdminConfirmButton>
            </div>
          </td>
        </>
      ) : (
        <td className={`${adminTableCellClass} text-right`} colSpan={2}>
          <Button
            className="h-8 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100"
            onClick={() => setEditing(false)}
            size="sm"
            type="button"
            variant="ghost"
          >
            Cancel edit
          </Button>
        </td>
      )}
    </tr>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  return (
    <div className="mt-8 space-y-6">
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-2xs">
        <h2 className="mb-3.5 text-xs font-bold uppercase tracking-wider text-gray-500">
          Create Category
        </h2>
        <CategoryForm />
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead>
              <tr>
                <th className={adminTableHeadClass}>Name</th>
                <th className={adminTableHeadClass}>Slug</th>
                <th className={`${adminTableHeadClass} text-right`} aria-label="Actions">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((category) => (
                <CategoryRow category={category} key={category.id} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

