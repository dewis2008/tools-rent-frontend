import "server-only";

import { notFound } from "next/navigation";

import { requireCustomer } from "@/features/auth/queries";
import {
  getBooking,
  listBookings,
  type BookingListParameters,
} from "@/features/bookings/api";
import { LaravelApiError } from "@/lib/server/laravel";

export async function getCustomerBookings(
  parameters: BookingListParameters = {},
) {
  await requireCustomer("/account/bookings");

  return listBookings(parameters);
}

export async function getCustomerBooking(id: string) {
  await requireCustomer(`/account/bookings/${id}`);

  try {
    return await getBooking(id);
  } catch (error) {
    if (error instanceof LaravelApiError && [403, 404].includes(error.status)) {
      notFound();
    }

    throw error;
  }
}

export async function getCustomerDashboardData() {
  await requireCustomer("/account");

  const [recent, pending, active, completed] = await Promise.all([
    listBookings({ direction: "desc", pageSize: 4, sort: "created_at" }),
    listBookings({ pageSize: 1, status: "pending" }),
    listBookings({ pageSize: 1, status: "active" }),
    listBookings({ pageSize: 1, status: "completed" }),
  ]);

  return { active, completed, pending, recent };
}
