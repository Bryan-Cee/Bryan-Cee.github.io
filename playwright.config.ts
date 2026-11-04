import { defineConfig } from '@playwright/test'

const previewUrl = process.env.PREVIEW_URL

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL: previewUrl ?? 'http://127.0.0.1:4173',
    browserName: 'chromium',
    trace: 'retain-on-failure',
  },
  ...(previewUrl
    ? {}
    : {
        webServer: {
          command: 'npm run preview',
          url: 'http://127.0.0.1:4173',
          reuseExistingServer: false,
        },
      }),
})
