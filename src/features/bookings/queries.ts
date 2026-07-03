import "server-only";

import { notFound } from "next/navigation";

import { requireCustomer, requireVendor } from "@/features/auth/queries";
import {
  getBooking,
  listBookings,
  type BookingListParameters,
} from "@/features/bookings/api";
import {
  isMissingResourceError,
  isPolicyDeniedError,
} from "@/lib/server/laravel";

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
    if (isPolicyDeniedError(error) || isMissingResourceError(error)) {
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

export async function getVendorBookings(
  parameters: BookingListParameters = {},
) {
  await requireVendor();

  return listBookings(parameters);
}

export async function getVendorBooking(id: string) {
  await requireVendor();

  try {
    return await getBooking(id);
  } catch (error) {
    if (isPolicyDeniedError(error) || isMissingResourceError(error)) {
      notFound();
    }

    throw error;
  }
}
