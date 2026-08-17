import { expect, test } from "@playwright/test";

import { accounts, login, verificationUrl } from "./helpers";

test.describe("Customer authentication", () => {
  test("registers a customer and renders the real verification result", async ({ page }) => {
    const email = `e2e.registered.${Date.now()}@tools-rent.test`;

    await page.goto("/register");
    await page.getByLabel("Full name").fill("E2E Registered Customer");
    await page.getByLabel("Email", { exact: true }).fill(email);
    await page.getByLabel("Phone (optional)").fill("+37060000123");
    await page.getByLabel("Password", { exact: true }).fill("password");
    await page.getByLabel("Confirm password").fill("password");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByRole("status")).toContainText("Your account is nearly ready.");

    await page.goto(`/email-verification?verification_url=${encodeURIComponent(verificationUrl())}`);
    await expect(page.getByRole("heading", { name: "Your account is ready." })).toBeVisible();
  });

  test("logs a seeded customer into the customer workspace", async ({ page }) => {
    await login(page, accounts.customer, /\/account$/);
    await expect(page.getByRole("heading", { name: "Rental overview" })).toBeVisible();
  });
});
