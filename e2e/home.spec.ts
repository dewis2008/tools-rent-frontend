import { expect, test } from "@playwright/test";

test("opens the sign-in flow", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Sign in" }).click();

  await expect(
    page.getByRole("heading", { name: "Welcome back." }),
  ).toBeVisible();
});
