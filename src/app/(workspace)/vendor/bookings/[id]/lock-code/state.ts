import type { LockCodeFormErrors } from "@/features/lock-codes/schema";

export type LockCodeActionState = {
  fieldErrors?: LockCodeFormErrors;
  message?: string;
  ok?: boolean;
};

export type LockCodeRevealResult =
  | { ok: true; code: string }
  | { ok: false; message: string };

export type LockCodeSimpleResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export const initialLockCodeActionState: LockCodeActionState = {};
