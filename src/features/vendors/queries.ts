import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";

import { getPublicVendor } from "@/features/vendors/api";
import {
  isMissingResourceError,
  isPolicyDeniedError,
} from "@/lib/server/laravel";

export const getPublicVendorProfile = cache(async (id: string) => {
  try {
    return await getPublicVendor(id);
  } catch (error) {
    if (isPolicyDeniedError(error) || isMissingResourceError(error)) {
      notFound();
    }

    throw error;
  }
});
