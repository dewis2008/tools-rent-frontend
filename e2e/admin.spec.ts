import { expect, test } from "@playwright/test";

import { accounts, login } from "./helpers";

test.describe("Admin workflows", () => {
  test("approves one vendor and rejects another through the review queue", async ({ page }) => {
    await login(page, accounts.admin, /\/admin$/);
    await page.goto("/admin/vendors");

    const approvedVendor = page.locator("tr").filter({ hasText: "E2E Review Workshop" });
    await approvedVendor.getByRole("button", { name: "Approve" }).click();
    await approvedVendor.getByRole("button", { name: "Approve vendor" }).click();
    await expect(approvedVendor.getByRole("button", { name: "Approve" })).toBeVisible();
    await page.reload();
    await expect(page.locator("tr").filter({ hasText: "E2E Review Workshop" })).toHaveCount(0);

    const rejectedVendor = page.locator("tr").filter({ hasText: "E2E Reject Workshop" });
    await rejectedVendor.getByRole("button", { name: "Reject" }).click();
    await rejectedVendor.getByRole("button", { name: "Reject vendor" }).click();
    await expect(rejectedVendor.getByRole("button", { name: "Reject" })).toBeVisible();
    await page.reload();
    await expect(page.locator("tr").filter({ hasText: "E2E Reject Workshop" })).toHaveCount(0);
  });

  test("moderates tool listings with approve and reject decisions", async ({ page }) => {
    await login(page, accounts.admin, /\/admin$/);
    await page.goto("/admin/tools");

    const approvedTool = page.locator("tr").filter({ hasText: "E2E Approve Tool" });
    await approvedTool.getByRole("button", { name: "Approve" }).click();
    await approvedTool.getByRole("button", { name: "Approve listing" }).click();
    await expect(approvedTool.getByRole("button", { name: "Approve" })).toBeVisible();
    await page.reload();
    await expect(page.locator("tr").filter({ hasText: "E2E Approve Tool" })).toHaveCount(0);

    const rejectedTool = page.locator("tr").filter({ hasText: "E2E Reject Tool" });
    await rejectedTool.getByRole("button", { name: "Reject" }).click();
    await rejectedTool.getByRole("button", { name: "Reject listing" }).click();
    await expect(rejectedTool.getByRole("button", { name: "Reject" })).toBeVisible();
    await page.reload();
    await expect(page.locator("tr").filter({ hasText: "E2E Reject Tool" })).toHaveCount(0);
  });

  test("edits a user and retries a failed refund", async ({ page }) => {
    await login(page, accounts.admin, /\/admin$/);
    await page.goto("/admin/users?query=E2E%20Email%20Change");
    await page.getByRole("button", { name: "Apply" }).click();
    const userRow = page.locator("tr").filter({ hasText: "e2e.email-change@tools-rent.test" });
    const userHref = await userRow.getByRole("button", { name: "View" }).getAttribute("href");
    expect(userHref).toBeTruthy();
    await page.goto(userHref as string);

    await page.getByLabel("Name").fill("E2E Email Change Updated");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status")).toContainText("User record updated.");

    await page.goto("/admin/payments?query=E2E%20Refund%20Retry%20Tool");
    await page.getByRole("button", { name: "Apply" }).click();
    const paymentRow = page.getByRole("region", { name: "Payment results" }).locator("tbody tr").first();
    const paymentHref = await paymentRow.getByRole("button", { name: "View" }).getAttribute("href");
    expect(paymentHref).toBeTruthy();
    await page.goto(paymentHref as string);
    await page.getByRole("button", { name: "Retry refund" }).click();
    await page.getByRole("button", { name: "Retry refund" }).click();
    await expect(page.getByRole("button", { name: "Retry refund" })).toBeVisible();
    await page.reload();
    await expect(page.getByText("Refunded", { exact: true })).toBeVisible();
  });
});
