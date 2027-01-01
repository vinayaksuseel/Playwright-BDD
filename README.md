# Playwright BDD project

This project uses Playwright and `playwright-bdd` to run Gherkin scenarios. Step definitions call page-object methods, and page objects share one browser-tab session per scenario.

## Setup and commands

Install packages:

```text
npm install
```

Run scenarios:

```text
npm run test:bdd
npm run test:bdd:qa
npm run test:bdd:sit
npm run test:bdd:uat
npm run test:bdd:preprod
```

Run scenarios with a specific Gherkin tag by passing Playwright's `--grep`
option. For example, the `@test` tag on `Telematics.feature` can be run with:

```text
npm run test:bdd -- --grep "@test"
```

To run that tag in a specific environment, pass the same option to its script,
for example `npm run test:bdd:qa -- --grep "@test"`.

Open the HTML report:

```text
npm run report
```

## Configuration

Defaults are in `config/config.properties`:

| Key | Purpose | Example |
| --- | --- | --- |
| `ENV` | Default environment | `QA` |
| `browser` | Browser project | `chrome` |
| `headless` | Run with or without a visible browser | `true` or `false` |
| `privateMode` | Request private browsing where supported | `true` or `false` |
| `parallel` | Allow parallel workers | `true` or `false` |

`TEST_ENV`, `BROWSER`, `HEADLESS`, `PRIVATE_MODE`, and `PARALLEL` can override the matching file settings for one run. Supported environments are `QA`, `SIT`, `UAT`, and `PREPROD`.

The generic `appConfig.getProperty(key)` reads any non-empty value and trims whitespace from its ends. Property keys are used directly:

```properties
ENV=QA
APP_QA_URL=https://example.test
```

```ts
const appUrl = appConfig.getProperty('APP_QA_URL');
const environmentUrl = appConfig.getProperty(`APP_${appConfig.environment}_URL`);
```

`appConfig.environment` is the selected uppercase environment. `appConfig.headless`, `appConfig.privateMode`, and `appConfig.parallel` are booleans.

## Project structure

- `features/` — Gherkin scenarios and examples.
- `src/step-definitions/stepdefinition.ts` — maps Gherkin steps to page-object calls.
- `src/pages/` — page objects and their application actions.
- `src/pages/helper.ts` — shared tab and locator helpers inherited by page objects.
- `src/fixtures/bdd-fixtures.ts` — creates the shared session and page objects per scenario.
- `src/utils/browser-session.ts` — tracks tabs and switches by numeric index.
- `src/utils/test-utils.ts` — Excel and page utility functions.
- `config/config.properties` — runtime settings and URL properties.
- `test-data/master-data.xlsx` — test data workbook.

## Page fixtures

`bdd-fixtures.ts` creates the shared `BrowserSession` and page objects for each
scenario. A step gets the page object it needs by naming it in the step's
argument:

```ts
Then('I check the storefront', async ({ sfccPage }) => {
  await sfccPage.expectVisible('[data-testid="home"]');
});
```

To add a page object, import it in `bdd-fixtures.ts`, add it to the `Fixtures`
type, and create it in `base.extend` using the shared `browserSession`. Then
steps can receive it the same way, such as `{ newAppPage }`.

## Where shared functions belong

Use `PageHelper` for reusable browser and page actions that can work with the
active `Page` and do not need test-specific information. Page objects inherit
these methods, including `click`, `fill`, visibility checks, hover, key press,
select option, highlighting, and scrolling.

Use a fixture when a function needs per-test setup or teardown, a Playwright
fixture value such as `testInfo`, `page`, or `context`, or scenario-specific
sharing. Put the underlying reusable implementation in `test-utils.ts` when
appropriate, then expose a callback from `bdd-fixtures.ts` with the current
test's context already supplied. For example, screenshot capture needs
`testInfo` to attach the image to the correct report, so pages call
`pageUtils.captureScreenshot(label)` without passing `testInfo` themselves.

## Tab manager

The first tab is index `0`. Each new tab is added to the shared session and receives the next index. Closed tabs keep their index; requesting a missing or closed index throws an error. `getAllTabs()` returns the open tabs with their indexes.

From a page-object method, open a URL in a new tab:

```ts
const appTabIndex = await this.open(appUrl);
await this.page.getByRole('heading', { name: 'Home' }).waitFor();
```

`open()` already makes the new tab active, so switching to its returned index
immediately afterward is optional unless another action may have changed the
active tab.

After an action opens a tab, call `refreshTabList()` to sync the session with
the browser context, then switch to the new tab's index. For example, if tabs
`0`, `1`, and `2` are already tracked and this link opens tab `3`:

```ts
await this.page.getByRole('link', { name: 'Open details' }).click();
await this.refreshTabList();
await this.switchToTab(3);

await this.page.getByRole('heading', { name: 'Details' }).waitFor();
```

`refreshTabList()` immediately updates the session with tabs that are open.
Tab indexes stay the same when a tab closes. For example, if tabs
`0`, `1`, and `2` are open, then tab `1` closes and a new tab opens, the open
tabs are `0`, `2`, and `3`. The new tab keeps index `3`; it does not take the
closed tab's index `1`. Use the index shown in the refreshed list when
switching.

Switch among tabs inside one method:

```ts
async checkTabs(): Promise<void> {
  await this.switchToTab(2);
  await this.page.getByTestId('app-three-check').click();

  await this.switchToTab(1);
  await this.page.getByTestId('app-two-check').click();

  await this.page.getByTestId('open-new-tab').click();
  await this.refreshTabList();
  await this.switchToTab(3);
  await this.page.getByTestId('new-tab-check').waitFor();

  await this.switchToTab(0);
  await this.page.getByTestId('app-one-check').click();
}
```

`this.page` inside a page object refers to the currently active tab. Call `switchToTab(index)` before using it on another tab. The Playwright `page` fixture always refers to the original tab.

## Test-report utility

`pageUtils` exposes screenshot capture, which uses the active tab and the
current test's `testInfo` to attach the image to the report:

```ts
await pageUtils.captureScreenshot('Current tab');
```

Other shared page actions such as scrolling and highlighting are methods on
`PageHelper`, so page objects can call them directly, for example
`await this.scrollToBottom()` or `await this.highlightElement(locator)`.

## Excel data

The workbook is `test-data/master-data.xlsx`. `readExcelData(sheetName, rowKey, columnHeader)` finds the row key in column A and the requested header in row 1:

```ts
const username = readExcelData('Accounts', accountKey, 'username');
```

It throws an error if the sheet, row, column, or value is missing.
