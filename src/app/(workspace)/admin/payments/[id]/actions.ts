"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/features/auth/queries";
import { updatePayment } from "@/features/payments/api";
import { getLaravelErrorMessage, LaravelApiError } from "@/lib/server/laravel";

export type RetryRefundActionResult = {
  message: string;
  ok: boolean;
};

function revalidateRefundConsumers(paymentId: string, bookingId: string): void {
  revalidatePath(`/admin/payments/${paymentId}`);
  revalidatePath("/admin/payments");
  revalidatePath(`/admin/bookings/${bookingId}`);
  revalidatePath("/admin/bookings");
  revalidatePath("/admin");
}

export async function retryRefundAction(
  paymentId: string,
  bookingId: string,
): Promise<RetryRefundActionResult> {
  await requireAdmin();

  try {
    await updatePayment(paymentId, { status: "refunded" });
    revalidateRefundConsumers(paymentId, bookingId);

    return { message: "Refund retry scheduled.", ok: true };
  } catch (error) {
    if (error instanceof LaravelApiError) {
      return { message: getLaravelErrorMessage(error), ok: false };
    }

    throw error;
  }
}
