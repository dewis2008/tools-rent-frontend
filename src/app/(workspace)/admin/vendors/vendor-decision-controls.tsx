"use client";

import { updateVendorVerificationAction } from "@/app/(workspace)/admin/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";
import type { Vendor } from "@/features/vendors/api";

export function VendorDecisionControls({ vendor }: { vendor: Vendor }) {
  const approve = () =>
    updateVendorVerificationAction({
      id: vendor.id,
      verification_status: "approved",
    });
  const reject = () =>
    updateVendorVerificationAction({
      id: vendor.id,
      verification_status: "rejected",
    });

  if (vendor.verification_status === "approved") return null;

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      <AdminConfirmButton
        className="bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] border-transparent shadow-2xs"
        consequence="Their vendor workspace and listings can become operational."
        confirmLabel="Approve vendor"
        onConfirm={approve}
        target={vendor.business_name}
        variant="default"
      >
        Approve
      </AdminConfirmButton>
      <AdminConfirmButton
        className="bg-rose-50 text-rose-700 hover:bg-rose-100 ring-1 ring-rose-600/20 border-transparent shadow-2xs"
        consequence="They will remain unable to operate their vendor workspace."
        confirmLabel="Reject vendor"
        onConfirm={reject}
        target={vendor.business_name}
        variant="destructive"
      >
        Reject
      </AdminConfirmButton>
    </div>
  );
}

