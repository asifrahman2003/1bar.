/**
 * @file playwright.config.ts
 * @author Asifur Rahman
 * @description Playwright config for the end-to-end tests in `tests/e2e`. Runs them in desktop
 * Chromium against a production build served on localhost:3000.
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  // Lets the specs use paths like page.goto('/drums').
  // On CI: annotations in the GitHub summary, plus an HTML report the workflow uploads when a
  // test fails. Locally: the plain list.
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://localhost:3000',
    // A trace (DOM snapshots, network, console) for any failed test, viewable from the report.
    trace: 'retain-on-failure',
  },
  // Tests run against a production build, not the dev server, so they see the real bundle,
  // hydration timing and server HTML. Locally an already-running server is reused; on CI a
  // fresh one is always built. The long timeout covers the build.
  webServer: {
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  // Desktop Chromium only. Specs set their own viewport where the width matters.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
