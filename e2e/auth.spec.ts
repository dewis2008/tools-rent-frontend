import { expect, test, type Page } from "@playwright/test";

const API_BASE = "http://127.0.0.1:8000";

function mockLaravelApi(page: Page): void {
  page.route(`${API_BASE}/api/v1/**`, (route) => {
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ message: "Backend not available in E2E." }),
    });
  });
}

test.describe("Authentication and onboarding flows", () => {
  test.beforeEach(async ({ page }) => {
    mockLaravelApi(page);
  });

  test("customer can navigate to registration and select customer role", async ({
    page,
  }) => {
    await page.goto("/register");

    await expect(
      page.getByRole("heading", { name: "Get the job moving." }),
    ).toBeVisible();

    await expect(
      page.getByLabel(/I want to rent tools/i),
    ).toBeVisible();
    await expect(
      page.getByLabel(/I want to list tools/i),
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Create account/i }),
    ).toBeVisible();
  });

  test("vendor role can be selected on the registration page", async ({
    page,
  }) => {
    await page.goto("/register");

    await page.getByLabel(/I want to list tools/i).check();

    await expect(page.getByLabel(/I want to list tools/i)).toBeChecked();
    await expect(page.getByLabel(/I want to rent tools/i)).not.toBeChecked();
  });

  test("login page has resend verification and forgot password links", async ({
    page,
  }) => {
    await page.goto("/login");

    await expect(
      page.getByRole("link", { name: /Resend verification link/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Forgot password\?/i }),
    ).toBeVisible();
  });

  test("forgot password page is accessible", async ({ page }) => {
    await page.goto("/forgot-password");

    await expect(
      page.getByRole("heading", { name: "Reset your password." }),
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Send reset link/i }),
    ).toBeVisible();
  });

  test("reset password page shows invalid link panel without token", async ({
    page,
  }) => {
    await page.goto("/reset-password");

    await expect(
      page.getByRole("heading", { name: "This password reset link is not valid." }),
    ).toBeVisible();
  });

  test("email verification page shows pending state without verification_url", async ({
    page,
  }) => {
    await page.goto("/email-verification");

    await expect(
      page.getByRole("heading", { name: "One more step before you sign in." }),
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: /Resend verification link/i }),
    ).toBeVisible();
  });
});
