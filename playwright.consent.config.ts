import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: ["consent.spec.ts", "forms-mock.spec.ts"],
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  outputDir: "test-results/consent",
  reporter: [
    ["list"],
    ["json", { outputFile: "test-results/consent-results.json" }],
  ],
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 1440, height: 1000 },
    baseURL: "http://127.0.0.1:3002",
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      "node_modules/.bin/next build && node_modules/.bin/next start --hostname 127.0.0.1 --port 3002",
    env: {
      NEXT_DIST_DIR: ".next-mock-prod",
      NEXT_PUBLIC_ANALYTICS_MODE: "mock",
      INQUIRY_TRANSPORT: "mock",
    },
    url: "http://127.0.0.1:3002/en",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
