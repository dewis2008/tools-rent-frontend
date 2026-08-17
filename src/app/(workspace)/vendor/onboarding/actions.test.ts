import { beforeEach, describe, expect, it, vi } from "vitest";

import { submitVendorProfileAction } from "@/app/(workspace)/vendor/onboarding/actions";
import { createVendor } from "@/features/vendors/api";

vi.mock("@/features/vendors/api", () => ({ createVendor: vi.fn() }));

const createVendorMock = vi.mocked(createVendor);
const input = {
  business_name: "E2E Workshop",
  company_code: "E2E-1",
  vat_code: "LT-E2E-1",
};

beforeEach(() => {
  createVendorMock.mockReset();
  createVendorMock.mockResolvedValue({
    verification_status: "pending",
  } as Awaited<ReturnType<typeof createVendor>>);
});

describe("submitVendorProfileAction", () => {
  it("validates before creating the vendor profile", async () => {
    await expect(
      submitVendorProfileAction({ ...input, business_name: "" }),
    ).resolves.toMatchObject({ ok: false });
    expect(createVendorMock).not.toHaveBeenCalled();
  });

  it("returns the pending-review result after a successful submission", async () => {
    await expect(submitVendorProfileAction(input)).resolves.toMatchObject({
      message:
        "Your business profile has been submitted for admin approval. You will receive an email once reviewed.",
      ok: true,
    });
    expect(createVendorMock).toHaveBeenCalledWith(input);
  });
});
