"use client";

import { updateToolModerationAction } from "@/app/(workspace)/admin/actions";
import { AdminConfirmButton } from "@/components/admin/admin-confirm-button";
import type { Tool } from "@/features/tools/api";

export function ToolModerationControls({ tool }: { tool: Tool }) {
  const perform = (status: "active" | "inactive" | "rejected") =>
    updateToolModerationAction({ id: tool.id, status });

  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {tool.status !== "active" ? (
        <AdminConfirmButton
          className="bg-[#F3AA18] font-bold text-gray-950 hover:bg-[#d99000] border-transparent shadow-2xs"
          consequence="The listing will be visible in the public catalog."
          confirmLabel={tool.status === "inactive" ? "Reactivate listing" : "Approve listing"}
          onConfirm={() => perform("active")}
          target={tool.title}
          variant="default"
        >
          {tool.status === "inactive" ? "Reactivate" : "Approve"}
        </AdminConfirmButton>
      ) : null}
      {tool.status !== "rejected" ? (
        <AdminConfirmButton
          className="bg-rose-50 text-rose-700 hover:bg-rose-100 ring-1 ring-rose-600/20 border-transparent shadow-2xs"
          consequence="The listing will not be visible to customers until it is reviewed again."
          confirmLabel="Reject listing"
          onConfirm={() => perform("rejected")}
          target={tool.title}
          variant="destructive"
        >
          Reject
        </AdminConfirmButton>
      ) : null}
      {tool.status === "active" ? (
        <AdminConfirmButton
          className="border-gray-200 text-gray-700 hover:bg-gray-50 shadow-2xs"
          consequence="The listing will be removed from the public catalog but retained for the vendor."
          confirmLabel="Deactivate listing"
          onConfirm={() => perform("inactive")}
          target={tool.title}
          variant="outline"
        >
          Deactivate
        </AdminConfirmButton>
      ) : null}
    </div>
  );
}

