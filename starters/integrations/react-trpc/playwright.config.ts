import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e/tasks",
  outputDir: "./.playwright/test-results",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: "line",
  use: {
    baseURL: "http://127.0.0.1:4173",
    colorScheme: "dark",
    deviceScaleFactor: 1,
    locale: "en-US",
    reducedMotion: "reduce",
    timezoneId: "UTC",
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    command: "pnpm --filter @acme/web dev --host 127.0.0.1 --port 4173",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: "tasks",
      testDir: "./e2e/tasks",
      // Why: a cold dev server compiles the route on first visit, which outlasts the 5s default.
      expect: { timeout: 30_000 },
      use: {
        ...devices["Desktop Chrome"],
        trace: "retain-on-failure",
        screenshot: "only-on-failure",
      },
    },
  ],
});
