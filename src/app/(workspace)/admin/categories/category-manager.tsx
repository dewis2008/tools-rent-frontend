"use client";

import { Pencil, Plus } from "lucide-react";
import { useState, useTransition } from "react";

import {
  createAdminCategoryAction,
  deleteAdminCategoryAction,
  updateAdminCategoryAction,
  type AdminActionResult,
} from "@/app/(workspace)/admin/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category } from "@/features/categories/api";

function CategoryFields({ category }: { category?: Category }) {
  return (
    <>
      <Input
        aria-label="Category name"
        defaultValue={category?.name}
        name="name"
        placeholder="Category name"
        required
      />
      <Input
        aria-label="Category slug"
        defaultValue={category?.slug}
        name="slug"
        pattern="[a-z0-9]+(-[a-z0-9]+)*"
        placeholder="category-slug"
        required
      />
    </>
  );
}

function CategoryForm({ category, onDone }: { category?: Category; onDone?: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<AdminActionResult | null>(null);

  return (
    <form
      aria-busy={isPending}
      className="grid gap-2 sm:grid-cols-[minmax(10rem,1fr)_minmax(10rem,1fr)_auto]"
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
      <Button disabled={isPending} type="submit" variant={category ? "outline" : "default"}>
        {category ? <Pencil data-icon="inline-start" /> : <Plus data-icon="inline-start" />}
        {isPending ? "Saving…" : category ? "Save" : "Add category"}
      </Button>
      <span aria-live="polite" className="sr-only">
        {isPending ? "Saving…" : ""}
      </span>
      {result ? (
        <p
          className={result.ok ? "sm:col-span-3 text-xs text-forest" : "sm:col-span-3 text-xs text-destructive"}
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
    <tr className="border-b border-charcoal/15 last:border-b-0 hover:bg-amber/[0.055]">
      <td className="px-3 py-3">
        {editing ? (
          <CategoryForm category={category} onDone={() => setEditing(false)} />
        ) : (
          <>
            <p className="text-sm font-semibold">{category.name}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
              ID {category.id}
            </p>
          </>
        )}
      </td>
      {!editing ? (
        <>
          <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{category.slug}</td>
          <td className="px-3 py-3 text-right">
            <div className="flex justify-end gap-2">
              <Button onClick={() => setEditing(true)} size="sm" type="button" variant="outline">
                Edit
              </Button>
              <AdminConfirmButton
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
        <td className="px-3 py-3 text-right" colSpan={2}>
          <Button onClick={() => setEditing(false)} size="sm" type="button" variant="ghost">
            Cancel edit
          </Button>
        </td>
      )}
    </tr>
  );
}

export function CategoryManager({ categories }: { categories: Category[] }) {
  return (
    <div className="mt-5 space-y-4">
      <section className="border border-charcoal/25 bg-bone-light p-3">
        <p className="eyebrow mb-3 text-muted-foreground">Create category</p>
        <CategoryForm />
      </section>

      <section className="overflow-x-auto border border-charcoal/25 bg-bone-light">
        <table className="w-full min-w-[40rem] border-collapse text-left">
          <thead>
            <tr className="border-b border-charcoal/25 bg-charcoal/[0.045]">
              <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">Name</th>
              <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">Slug</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => <CategoryRow category={category} key={category.id} />)}
          </tbody>
        </table>
      </section>
    </div>
  );
}
