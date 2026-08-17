"use client";

import { useState } from "react";

import { deleteToolAction } from "@/app/(workspace)/vendor/tools/[id]/actions";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { en } from "@/i18n/messages/en";

export function DeleteToolButton({ toolId }: { toolId: string }) {
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <ConfirmButton
        cancelLabel={en.tool.form.deleteCancel}
        confirmLabel={en.tool.form.deletePending}
        onConfirm={async () => {
          const result = await deleteToolAction(toolId);
          if (!result.ok) {
            setMessage(result.message);
            return;
          }

          window.location.assign("/vendor/tools");
        }}
      >
        {en.tool.form.delete}
      </ConfirmButton>
      {message ? (
        <p className="text-xs leading-5 text-destructive" role="alert">
          {message}
        </p>
      ) : null}
    </div>
  );
}
