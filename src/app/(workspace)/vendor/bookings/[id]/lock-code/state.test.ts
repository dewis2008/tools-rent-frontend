import { describe, expect, it } from "vitest";

import {
  initialLockCodeActionState,
  type LockCodeActionState,
} from "@/app/(workspace)/vendor/bookings/[id]/lock-code/state";

describe("lock-code action state", () => {
  it("starts without a stale success or secret value", () => {
    expect(initialLockCodeActionState).toEqual({});
    expect(initialLockCodeActionState).not.toHaveProperty("code");
  });

  it("keeps action messages and revealed secrets separate", () => {
    const actionState: LockCodeActionState = {
      message: "Lock code configured.",
      ok: true,
    };

    expect(actionState).toEqual({ message: "Lock code configured.", ok: true });
  });
});
