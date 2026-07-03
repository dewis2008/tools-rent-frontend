import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { requireVendor } from "@/features/auth/queries";
import { listCategories } from "@/features/categories/api";
import { getMyVendorProfile } from "@/features/vendors/api";
import { en } from "@/i18n/messages/en";

import { ToolForm } from "./tool-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: en.tool.form.createTitle };

export default async function NewToolPage() {
  await requireVendor();
  const vendor = await getMyVendorProfile();

  if (!vendor) {
    redirect("/vendor/onboarding");
  }

  const categories = await listCategories();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <header className="border-b border-charcoal/25 pb-5">
        <p className="eyebrow text-forest">{en.tool.form.createEyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">
          {en.tool.form.createTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {en.tool.form.createBody}
        </p>
      </header>

      <div className="mt-6 max-w-2xl">
        <ToolForm categories={categories} mode="create" />
      </div>
    </main>
  );
}
