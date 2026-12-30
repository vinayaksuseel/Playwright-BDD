import { defineConfig } from '@playwright/test';
import { defineBddConfig } from 'playwright-bdd';
import { appConfig } from './src/config/properties';
import { BrowserManager } from './src/utils/browsermanager';

const testDir = defineBddConfig({
  features: 'features/**/*.feature',
  // Include the custom test fixture so playwright-bdd can find its extended test instance.
  steps: ['src/step-definitions/**/*.ts', 'src/fixtures/**/*.ts'],
  // Show each Examples row's account combination as the generated test title in reports.
  examplesTitleFormat: '<country> / <brand> / <account>',
});

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  timeout: 180_000, // 180 seconds per test
  testDir,
  /* Run tests in files in parallel */
  fullyParallel: appConfig.parallel,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: appConfig.parallel ? (process.env.CI ? 1 : undefined) : 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['html', { outputFolder: 'reports/playwright', open: 'never' }]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    headless: appConfig.headless,
    screenshot: 'only-on-failure',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
  },

  /* Configure projects for major browsers */
  projects: [
    BrowserManager.createProject(appConfig.browser, appConfig.privateMode),

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
