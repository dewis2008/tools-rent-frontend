import { z } from "zod";

import { en } from "@/i18n/messages/en";

export const vendorProfileSchema = z.object({
  business_name: z.string().trim().min(2, en.vendor.minBusinessName).max(255),
  company_code: z.string().trim().max(50, en.vendor.invalidCompanyCode).optional(),
  vat_code: z.string().trim().max(50, en.vendor.invalidVatCode).optional(),
});

export type VendorProfileInput = z.infer<typeof vendorProfileSchema>;
