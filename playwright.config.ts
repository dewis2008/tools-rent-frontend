import { defineConfig, devices } from "@playwright/test";

const backendPort = Number(process.env.E2E_BACKEND_PORT ?? 18000);
const frontendPort = Number(process.env.E2E_FRONTEND_PORT ?? 13000);

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${frontendPort}`,
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: "exec node e2e/backend-server.mjs",
      reuseExistingServer: false,
      timeout: 120_000,
      url: `http://127.0.0.1:${backendPort}/up`,
    },
    {
      command: `npm run build && exec ./node_modules/.bin/next start --port ${frontendPort}`,
      env: {
        LARAVEL_API_URL: `http://127.0.0.1:${backendPort}`,
        NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: "pk_test_e2e",
      },
      reuseExistingServer: false,
      timeout: 120_000,
      url: `http://127.0.0.1:${frontendPort}`,
    },
  ],
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
