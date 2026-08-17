import { expect, test } from "@playwright/test";

import { accounts, futureUtcDateTime, login } from "./helpers";

test.describe.configure({ mode: "serial" });

test.describe("Vendor workflows", () => {
  test("submits onboarding details for admin review", async ({ page }) => {
    await login(page, accounts.onboardingVendor, /\/vendor\/onboarding$/);
    await page.getByLabel("Business name").fill("E2E Onboarding Workshop");
    await page.getByLabel("Company code").fill("E2E-ONBOARD");
    await page.getByLabel("VAT code").fill("LT-E2E-ONBOARD");
    await page.getByRole("button", { name: "Submit profile" }).click();

    await expect(page.getByRole("heading", { name: "Awaiting admin approval." })).toBeVisible();
  });

  test("creates, edits, uploads a main image, deletes it, and deletes the tool", async ({ page }) => {
    await login(page, accounts.vendor, /\/vendor$/);
    await page.goto("/vendor/tools/new");
    await page.getByLabel("Title").fill(`E2E Tool ${Date.now()}`);
    await page.getByLabel("Category").selectOption({ label: "Power Tools" });
    await page.getByLabel("Description").fill("A tool created by the browser workflow.");
    await page.getByLabel("Day rate (EUR)").fill("19");
    await page.getByLabel("Refundable deposit (EUR)").fill("35");
    await page.getByLabel("Pickup city").fill("Vilnius");
    await page.getByLabel("Pickup address").fill("E2E Workshop");
    await page.getByRole("button", { name: "Create listing" }).click();

    await expect(page).toHaveURL(/\/vendor\/tools\/\d+$/);
    const title = await page.getByRole("heading", { level: 1 }).textContent();
    expect(title).toMatch(/^E2E Tool /);

    await page.getByLabel("Title").fill(`${title} edited`);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByRole("status")).toContainText("Tool updated.");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("edited");
    await expect(page.getByText("Pending review", { exact: true })).toBeVisible();

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
      "base64",
    );
    await page.locator('input[type="file"]').setInputFiles({
      name: "e2e-one.png",
      mimeType: "image/png",
      buffer: png,
    });
    await expect(page.getByRole("button", { name: "Upload image" })).toBeVisible({ timeout: 15_000 });
    await page.reload();
    await expect(page.getByText("Main", { exact: true })).toHaveCount(1);

    await page.getByRole("button", { name: "Delete" }).last().click();
    await page.getByRole("button", { name: "Confirm deletion" }).click();
    await page.reload();
    await expect(page.getByRole("button", { name: "Delete" })).toHaveCount(0);

    await page.goto("/vendor/tools/new");
    await page.getByLabel("Title").fill(`E2E Deletable Tool ${Date.now()}`);
    await page.getByLabel("Category").selectOption({ label: "Power Tools" });
    await page.getByLabel("Description").fill("A listing created only to verify deletion.");
    await page.getByLabel("Day rate (EUR)").fill("17");
    await page.getByLabel("Refundable deposit (EUR)").fill("25");
    await page.getByLabel("Pickup city").fill("Vilnius");
    await page.getByLabel("Pickup address").fill("E2E Deletion Workshop");
    await page.getByRole("button", { name: "Create listing" }).click();
    await expect(page).toHaveURL(/\/vendor\/tools\/\d+$/);
    await page.getByRole("button", { name: "Delete tool" }).click();
    await page.getByRole("button", { name: "Confirm deletion" }).click();
    await expect(page).toHaveURL(/\/vendor\/tools$/);
  });

  test("transitions vendor bookings and manages a lock-code lifecycle", async ({ page }) => {
    await login(page, accounts.vendor, /\/vendor$/);
    await page.goto("/vendor/bookings");

    const handoverRow = page.locator("tr").filter({ hasText: "E2E Handover Tool" });
    await handoverRow.getByRole("button", { name: "View booking" }).click();
    const handoverAction = page.waitForResponse((response) => {
      const request = response.request();

      return request.method() === "POST" &&
        Boolean(request.headers()["next-action"]) &&
        response.url().includes("/vendor/bookings/");
    });
    await page.getByRole("button", { name: "Mark as handed over" }).click();
    await handoverAction;
    await page.reload();
    await expect(page.getByText("Active", { exact: true }).first()).toBeVisible({ timeout: 15_000 });

    await page.getByLabel("Access code").fill("654321");
    await page.getByLabel("Valid from").fill(futureUtcDateTime(0));
    await page.getByLabel("Valid until").fill(futureUtcDateTime(1));
    await page.getByRole("button", { name: "Create lock code" }).click();
    await expect(page.getByRole("status")).toContainText("Lock code configured.");
    await page.reload();
    await page.getByRole("button", { name: "Activate" }).click();
    await expect(page.getByRole("status")).toContainText("Active");
    await page.reload();
    await expect(page.getByText("Active", { exact: true }).first()).toBeVisible();

    await page.getByRole("button", { name: "Reveal code" }).click();
    await expect(page.getByText("654321", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Revoke" }).click();
    await page.getByRole("button", { name: "Revoke code" }).click();
    await expect(page.getByRole("status")).toContainText("Lock code revoked.");
    await page.reload();
    await expect(page.getByText("Revoked", { exact: true }).first()).toBeVisible();

    await page.goto("/vendor/bookings");
    const completionRow = page.locator("tr").filter({ hasText: "E2E Completion Tool" });
    await completionRow.getByRole("button", { name: "View booking" }).click();
    const completionAction = page.waitForResponse((response) => {
      const request = response.request();

      return request.method() === "POST" &&
        Boolean(request.headers()["next-action"]) &&
        response.url().includes("/vendor/bookings/");
    });
    await page.getByRole("button", { name: "Complete rental" }).click();
    await completionAction;
    await page.reload();
    await expect(page.getByText("Completed", { exact: true }).first()).toBeVisible({ timeout: 15_000 });
  });

  test("edits the vendor profile and receives the pending-review result", async ({ page }) => {
    await login(page, accounts.vendor, /\/vendor$/);
    await page.goto("/vendor/profile");
    await page.getByLabel("Business name").fill("Vilnius Tool Hub Updated");
    const profileAction = page.waitForResponse((response) => {
      const request = response.request();

      return request.method() === "POST" &&
        Boolean(request.headers()["next-action"]) &&
        response.url().includes("/vendor/profile");
    });
    await page.getByLabel("Business profile").getByRole("button", { name: "Save profile" }).click();
    await profileAction;
    await page.reload();
    await expect(page).toHaveURL(/\/login$/);
    await login(page, accounts.vendor, /\/vendor\/onboarding$/);
    await expect(page.getByText("Business verification is pending.")).toBeVisible();
  });
});
