import { defineConfig, devices } from "@playwright/test";

// Browser tests against a built site (run `npm run build` first), with every outside service faked.
const PORT = Number(process.env.PORT ?? 3010);
const MOCK_PORT = Number(process.env.MOCK_PORT ?? 3011);
// The same site with online payment switched on, for the payment tests.
export const PAID = `http://localhost:${PORT + 2}`;
const env = {
  MOCK_PORT: String(MOCK_PORT),
  NODE_OPTIONS: "--require ./tests/redirect-services.cjs",
  RESEND_API_KEY: "test",
  RESEND_FROM: "Site <site@example.com>",
  KV_REST_API_URL: "https://store.test",
  KV_REST_API_TOKEN: "test",
  CRON_SECRET: "test",
  STRIPE_SECRET_KEY: "sk_test_x",
  STRIPE_WEBHOOK_SECRET: "whsec_x",
};

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1, // The tests share one set of fake services.
  timeout: 30_000,
  reporter: "list",
  // CHROMIUM_PATH: use a browser already on this machine instead of the one Playwright downloads.
  use: { ...(process.env.CHROMIUM_PATH && { launchOptions: { executablePath: process.env.CHROMIUM_PATH } }), baseURL: `http://localhost:${PORT}`, locale: "en-GB", trace: "retain-on-failure" },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"] } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /pages/ },
  ],
  webServer: [
    { command: "node tests/mock-server.mjs", url: `http://127.0.0.1:${MOCK_PORT}/state`, env: { MOCK_PORT: String(MOCK_PORT) } },
    { command: `npx next start -p ${PORT}`, url: `http://localhost:${PORT}/robots.txt`, env },
    { command: `npx next start -p ${PORT + 2}`, url: `${PAID}/robots.txt`, env: { ...env, CHECKOUT_ENABLED: "true" } },
  ],
});
