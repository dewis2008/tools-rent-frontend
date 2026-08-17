import { expect, test } from "@playwright/test";

import { futureDateTime } from "./helpers";

test.describe("Guest catalog", () => {
  test("browses, filters, opens a tool, and checks real availability", async ({ page }) => {
    await page.goto("/tools");

    await expect(page.getByRole("heading", { name: "Tools for the work ahead." })).toBeVisible();
    await expect(page.getByRole("region", { name: "Rental tools" })).toContainText("Cordless Hammer Drill");

    await page.getByLabel("Category").selectOption({ label: "Power Tools" });
    await page.getByRole("button", { name: "Find equipment" }).click();
    await expect(page).toHaveURL(/category=/);
    await expect(page.getByRole("region", { name: "Rental tools" })).toContainText("Rotary Laser Level");
    await expect(page.getByRole("region", { name: "Rental tools" })).not.toContainText("Industrial Carpet Cleaner");

    await page.getByRole("link", { name: "Cordless Hammer Drill", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Cordless Hammer Drill" })).toBeVisible();

    await page.locator('input[name="start_at"]').fill(futureDateTime(24 * 15));
    await page.locator('input[name="end_at"]').fill(futureDateTime(24 * 16));
    await page.getByRole("button", { name: "Check availability" }).click();

    await expect(page.getByRole("status")).toContainText("Available for this window");
    await expect(page.getByRole("button", { name: "Reserve this tool" })).toBeVisible();
  });
});
