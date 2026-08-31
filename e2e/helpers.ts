import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { expect, type Page } from "@playwright/test";

export const accounts = {
  admin: { email: "admin@tools-rent.test", password: "password" },
  customer: { email: "customer@tools-rent.test", password: "password" },
  customerTwo: { email: "customer.two@tools-rent.test", password: "password" },
  emailChange: { email: "e2e.email-change@tools-rent.test", password: "password" },
  onboardingVendor: { email: "e2e.onboarding@tools-rent.test", password: "password" },
  passwordChange: { email: "e2e.password-change@tools-rent.test", password: "password" },
  vendor: { email: "vendor@tools-rent.test", password: "password" },
};

export async function login(
  page: Page,
  account: { email: string; password: string },
  expectedPath: RegExp,
): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(account.email);
  await page.getByLabel("Password", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: /Sign in/i }).click();
  await expect(page).toHaveURL(expectedPath);
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole("button", { name: /Sign out/i }).click();
  await expect(page).toHaveURL(/\/login$/);
}

export function futureDateTime(hours: number): string {
  const value = new Date(Date.now() + hours * 60 * 60 * 1000);
  const pad = (part: number) => String(part).padStart(2, "0");

  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}`;
}

export function futureUtcDateTime(hours: number): string {
  const value = new Date(Date.now() + hours * 60 * 60 * 1000);
  const pad = (part: number) => String(part).padStart(2, "0");

  return `${value.getUTCFullYear()}-${pad(value.getUTCMonth() + 1)}-${pad(value.getUTCDate())}T${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}`;
}

export function verificationUrl(): string {
  const backendDir = resolve(
    process.env.LARAVEL_BACKEND_DIR ?? resolve(process.cwd(), "..", "backend"),
  );

  return readFileSync(resolve(backendDir, "storage/app/e2e-verification-url.txt"), "utf8").trim();
}

export async function openBookingForTool(page: Page, title: string): Promise<string> {
  const article = page.locator("article").filter({ hasText: title }).first();
  await expect(article).toBeVisible();
  await article.getByRole("button", { name: "View booking" }).click();
  await expect(page).toHaveURL(/\/account\/bookings\/\d+$/);

  return new URL(page.url()).pathname;
}
