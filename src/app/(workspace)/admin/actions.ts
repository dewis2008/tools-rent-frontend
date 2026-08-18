"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/features/auth/queries";
import {
  deleteCategory,
  createCategory,
  updateCategory,
} from "@/features/categories/api";
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
  adminRecordSchema,
  adminToolModerationSchema,
  adminUserUpdateSchema,
  adminVendorDecisionSchema,
} from "@/features/admin/schema";
import { updateTool } from "@/features/tools/api";
import { deleteUser, updateUser } from "@/features/users/api";
import { updateVendor } from "@/features/vendors/api";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type AdminActionResult = {
  fieldErrors?: Record<string, string>;
  message: string;
  ok: boolean;
};

function invalidInput(error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } }): AdminActionResult {
  const fieldErrors = Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).flatMap(([field, messages]) =>
      messages?.[0] ? [[field, messages[0]]] : [],
    ),
  );

  return { fieldErrors, message: "Check the highlighted fields and try again.", ok: false };
}

function apiFailure(error: unknown): AdminActionResult {
  if (error instanceof LaravelApiError) {
    const fieldErrors = Object.fromEntries(
      Object.entries(error.validationErrors ?? {}).flatMap(([field, messages]) =>
        messages[0] ? [[field, messages[0]]] : [],
      ),
    );

    return { fieldErrors, message: getLaravelErrorMessage(error), ok: false };
  }

  return { message: "The action could not be completed. Please try again.", ok: false };
}

function revalidateUserRoutes(id: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${id}`);
  revalidatePath("/admin/vendors");
  revalidatePath("/admin/tools");
}

function revalidateVendorRoutes(id: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/vendors");
  revalidatePath(`/admin/vendors/${id}`);
  revalidatePath("/admin/users");
  revalidatePath("/admin/tools");
  revalidatePath("/vendor", "layout");
}

function revalidateToolRoutes(id: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/tools");
  revalidatePath(`/admin/tools/${id}`);
  revalidatePath("/tools");
  revalidatePath(`/tools/${id}`);
  revalidatePath("/vendor", "layout");
  revalidatePath("/vendor/tools");
}

function revalidateCategoryRoutes() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/categories");
  revalidatePath("/tools");
  revalidatePath("/vendor/tools/new");
}

export async function updateAdminUserAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminUserUpdateSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const { id, ...values } = parsed.data;
    await updateUser(id, values);
    revalidateUserRoutes(id);
    return { message: "User record updated.", ok: true };
  } catch (error) {
    return apiFailure(error);
  }
}

export async function deactivateAdminUserAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminRecordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await updateUser(parsed.data.id, { status: "blocked" });
    revalidateUserRoutes(parsed.data.id);
    return { message: "User account has been blocked.", ok: true };
  } catch (error) {
    return apiFailure(error);
  }
}

export async function deleteAdminUserAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminRecordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await deleteUser(parsed.data.id);
    revalidateUserRoutes(parsed.data.id);
  } catch (error) {
    return apiFailure(error);
  }

  redirect("/admin/users");
}

export async function updateVendorVerificationAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminVendorDecisionSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await updateVendor(parsed.data.id, {
      verification_status: parsed.data.verification_status,
    });
    revalidateVendorRoutes(parsed.data.id);
    return {
      message: `Vendor ${parsed.data.verification_status}.`,
      ok: true,
    };
  } catch (error) {
    return apiFailure(error);
  }
}

export async function updateToolModerationAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminToolModerationSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await updateTool(parsed.data.id, { status: parsed.data.status });
    revalidateToolRoutes(parsed.data.id);
    return { message: `Listing marked ${parsed.data.status}.`, ok: true };
  } catch (error) {
    return apiFailure(error);
  }
}

export async function createAdminCategoryAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminCategoryCreateSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await createCategory(parsed.data);
    revalidateCategoryRoutes();
    return { message: "Category created.", ok: true };
  } catch (error) {
    return apiFailure(error);
  }
}

export async function updateAdminCategoryAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminCategoryUpdateSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    const { id, ...values } = parsed.data;
    await updateCategory(id, values);
    revalidateCategoryRoutes();
    return { message: "Category updated.", ok: true };
  } catch (error) {
    return apiFailure(error);
  }
}

export async function deleteAdminCategoryAction(input: unknown): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = adminRecordSchema.safeParse(input);
  if (!parsed.success) return invalidInput(parsed.error);

  try {
    await deleteCategory(parsed.data.id);
    revalidateCategoryRoutes();
    return { message: "Category deleted.", ok: true };
  } catch (error) {
    return apiFailure(error);
  }
}
