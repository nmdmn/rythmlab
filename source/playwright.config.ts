import { defineConfig } from "@playwright/test";

const devPort = Number(process.env.PLAYWRIGHT_DEV_PORT ?? 5173);
if (!Number.isInteger(devPort) || devPort < 1024 || devPort > 65535)
  throw new Error("PLAYWRIGHT_DEV_PORT must be an integer from 1024 to 65535.");
const devURL = `http://127.0.0.1:${devPort}`;

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  testIgnore: "**/*.prod.spec.ts",
  fullyParallel: false,
  workers: 1,
  use: { baseURL: devURL, browserName: "chromium" },
  webServer: {
    command: `npm run dev -- --port ${devPort}`,
    url: devURL,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
