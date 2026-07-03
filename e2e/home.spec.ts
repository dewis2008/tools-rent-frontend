import { expect, test } from "@playwright/test";

test("opens the sign-in flow", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Sign in", { exact: true }).click();

  await expect(
    page.getByRole("heading", { name: "Back to the workshop." }),
  ).toBeVisible();
});
