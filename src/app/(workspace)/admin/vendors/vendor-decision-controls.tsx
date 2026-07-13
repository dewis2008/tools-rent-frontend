"use client";

import {
  updateVendorVerificationAction,
} from "@/app/(workspace)/admin/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";
import type { Vendor } from "@/features/vendors/api";

export function VendorDecisionControls({ vendor }: { vendor: Vendor }) {
  const approve = () => updateVendorVerificationAction({ id: vendor.id, verification_status: "approved" });
  const reject = () => updateVendorVerificationAction({ id: vendor.id, verification_status: "rejected" });

  if (vendor.verification_status === "approved") return null;

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      <AdminConfirmButton
        consequence="Their vendor workspace and listings can become operational."
        confirmLabel="Approve vendor"
        onConfirm={approve}
        target={vendor.business_name}
        variant="default"
      >
        Approve
      </AdminConfirmButton>
      <AdminConfirmButton
        consequence="They will remain unable to operate their vendor workspace."
        confirmLabel="Reject vendor"
        onConfirm={reject}
        target={vendor.business_name}
      >
        Reject
      </AdminConfirmButton>
    </div>
  );
}
