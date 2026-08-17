import { expect, test } from "@playwright/test";

import {
  accounts,
  futureDateTime,
  login,
  openBookingForTool,
} from "./helpers";

test.describe("Customer workflows", () => {
  test("creates and cancels a real booking", async ({ page }) => {
    await login(page, accounts.customer, /\/account$/);
    await page.goto("/tools");
    await page.getByRole("link", { name: "Material Lift 150kg", exact: true }).click();

    const start = futureDateTime(24 * 20);
    const end = futureDateTime(24 * 21);
    await page.locator('input[name="start_at"]').fill(start);
    await page.locator('input[name="end_at"]').fill(end);
    await page.getByRole("button", { name: "Check availability" }).click();
    await page.getByRole("button", { name: "Reserve this tool" }).click();

    await expect(page).toHaveURL(/\/account\/bookings\/new/);
    await page.getByRole("button", { name: "Confirm reservation" }).click();
    await expect(page).toHaveURL(/\/account\/bookings\/\d+$/);
    await expect(page.getByText("Pending payment")).toBeVisible();

    await page.getByRole("button", { name: "Cancel booking" }).click();
    await page.getByRole("button", { name: "Yes, cancel booking" }).click();
    await expect(page.getByRole("status")).toContainText("Booking cancelled.");
    await expect(page.getByText("Cancelled")).toBeVisible();
  });

  test("prepares checkout through the Laravel payment rule and local Stripe test server", async ({ page }) => {
    await login(page, accounts.customer, /\/account$/);
    await page.goto("/account/bookings");

    const bookingPath = await openBookingForTool(page, "Cordless Hammer Drill");
    await page.goto(`${bookingPath}/checkout`);
    await page.getByRole("button", { name: "Continue to secure payment" }).click();

    await expect(page.getByRole("heading", { name: "Payment details" })).toBeVisible();
  });

  test("shows paid, processing, and failed payment return states", async ({ page }) => {
    await login(page, accounts.customer, /\/account$/);
    await page.goto("/account/bookings");

    const paidPath = await openBookingForTool(page, "Industrial Carpet Cleaner");
    await page.goto(`${paidPath}/payment-return`);
    await expect(page.getByRole("heading", { name: "Payment received" })).toBeVisible();

    await page.goto("/account/bookings");
    const processingPath = await openBookingForTool(page, "Cordless Hammer Drill");
    await page.goto(`${processingPath}/payment-return`);
    await expect(page.getByRole("heading", { name: "Confirming payment" })).toBeVisible();

    await page.goto("/account/bookings");
    const failedPath = await openBookingForTool(page, "E2E Failed Payment");
    await page.goto(`${failedPath}/payment-return`);
    await expect(page.getByRole("heading", { name: "Payment was not completed" })).toBeVisible();
  });

  test("reveals an active lock code only during the real rental window", async ({ page }) => {
    await login(page, accounts.customerTwo, /\/account$/);
    await page.goto("/account/bookings");

    await openBookingForTool(page, "Material Lift 150kg");
    await page.getByRole("button", { name: "Reveal code" }).click();

    await expect(page.locator("code")).toHaveText(/^\d{6}$/);
  });
});
