import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { CategoryManager } from "@/app/(workspace)/admin/categories/category-manager";
import { listCategories } from "@/features/categories/api";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Categories | Platform administration" };

export default async function AdminCategoriesPage() {
  const categories = await listCategories();

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <AdminPageHeader
        count={`${formatNumber(categories.length)} categories`}
        description="Keep catalog classifications concise and usable for the vendor listing workflow."
        eyebrow="Catalog Taxonomy"
        title="Categories"
      />
      <CategoryManager categories={categories} />
    </main>
  );
}

