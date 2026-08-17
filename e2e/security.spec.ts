import { expect, test } from "@playwright/test";

import { accounts, login } from "./helpers";

test.describe("Authorization and token revocation", () => {
  test("redirects each role away from another role's workspace", async ({ browser }) => {
    const customerContext = await browser.newContext();
    const customerPage = await customerContext.newPage();
    await login(customerPage, accounts.customer, /\/account$/);
    await customerPage.goto("/admin");
    await expect(customerPage).toHaveURL(/\/account$/);
    await customerContext.close();

    const vendorContext = await browser.newContext();
    const vendorPage = await vendorContext.newPage();
    await login(vendorPage, accounts.vendor, /\/vendor$/);
    await vendorPage.goto("/account");
    await expect(vendorPage).toHaveURL(/\/vendor$/);
    await vendorContext.close();

    const adminContext = await browser.newContext();
    const adminPage = await adminContext.newPage();
    await login(adminPage, accounts.admin, /\/admin$/);
    await adminPage.goto("/account");
    await expect(adminPage).toHaveURL(/\/tools$/);
    await adminContext.close();
  });

  test("revokes the Laravel token after an email change", async ({ page }) => {
    await login(page, accounts.emailChange, /\/account$/);
    await page.goto("/account/profile");
    await page.getByLabel("Email", { exact: true }).fill("e2e.email-changed@tools-rent.test");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page).toHaveURL(/\/email-verification$/);

    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);
  });

  test("revokes the Laravel token after a password change", async ({ page }) => {
    await login(page, accounts.passwordChange, /\/account$/);
    await page.goto("/account/profile");
    await page.getByLabel("New password").fill("new-password");
    await page.getByRole("button", { name: "Save profile" }).click();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel("Email").fill(accounts.passwordChange.email);
    await page.getByLabel("Password").fill(accounts.passwordChange.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert")).toBeVisible();

    await page.getByLabel("Password").fill("new-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/account$/);
  });
});
