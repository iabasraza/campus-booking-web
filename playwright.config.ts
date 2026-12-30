import { defineConfig, devices } from '@playwright/test'

const apiUrl = 'http://localhost:4100'
const appUrl = 'http://localhost:3100'

// Everything the app needs, so the tests run without .env.local.
// These values are for tests only.
const appEnv = {
  API_BASE_URL: apiUrl,
  NEXTAUTH_URL: appUrl,
  NEXTAUTH_SECRET: 'test-only-secret-not-for-production',
  NEXT_DIST_DIR: '.next-e2e',
}

export default defineConfig({
  testDir: './e2e',
  reporter: 'list',
  use: { baseURL: appUrl },
  // The installed Google Chrome; Playwright's own browsers are not needed.
  projects: [{ name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } }],
  // Started in this order: the build reads the event list from the API.
  webServer: [
    {
      command: 'node mock-api/server.js',
      url: `${apiUrl}/api/v1/resources`,
      env: { PORT: '4100', JWT_SECRET: 'test-only-api-secret' },
      reuseExistingServer: false, // a fresh API means fresh data on every run
    },
    {
      // Deleting the old folder also deletes cached API answers from the last run.
      command: 'rm -rf .next-e2e && npx next build && npx next start -p 3100',
      url: `${appUrl}/api/health`,
      env: appEnv,
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
})
