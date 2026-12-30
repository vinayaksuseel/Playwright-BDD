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
- `src/pages/application.page.ts` — common tab and locator actions for page objects.
- `src/fixtures/bdd-fixtures.ts` — creates the shared session and page objects per scenario.
- `src/utils/browser-session.ts` — tracks tabs and switches by numeric index.
- `src/utils/test-utils.ts` — Excel and page utility functions.
- `config/config.properties` — runtime settings and URL properties.
- `test-data/master-data.xlsx` — test data workbook.

## Tab manager

The first tab is index `0`. Each new tab is added to the shared session and receives the next index. Closed tabs keep their index; requesting a missing or closed index throws an error. `getAllTabs()` returns the open tabs with their indexes.

From a page-object method, open a URL in a new tab:

```ts
const appTabIndex = await this.open(appUrl);
await this.switchToTab(appTabIndex);
await this.page.getByRole('heading', { name: 'Home' }).waitFor();
```

Capture a tab opened by clicking a link or button. `captureTabOpenedBy()` waits for the tab, registers it, and switches to it automatically. Continue using `this.page`; no index variable or second switch is needed:

```ts
await this.captureTabOpenedBy(() =>
  this.page.getByRole('link', { name: 'Open details' }).click(),
);

await this.page.getByRole('heading', { name: 'Details' }).waitFor();
```

Switch among tabs inside one method:

```ts
async checkTabs(): Promise<void> {
  await this.switchToTab(2);
  await this.page.getByTestId('app-three-check').click();

  await this.switchToTab(1);
  await this.page.getByTestId('app-two-check').click();

  await this.captureTabOpenedBy(() =>
    this.page.getByTestId('open-new-tab').click(),
  );
  await this.page.getByTestId('new-tab-check').waitFor();

  await this.switchToTab(0);
  await this.page.getByTestId('app-one-check').click();
}
```

`this.page` inside a page object refers to the currently active tab. Call `switchToTab(index)` before using it on another tab. The Playwright `page` fixture always refers to the original tab.

## Page utilities

`pageUtils` follows the active tab for screenshots and scrolling. It also highlights a supplied locator:

```ts
await pageUtils.captureScreenshot('Current tab');
await pageUtils.scrollToBottom();
await pageUtils.highlightElement(this.page.getByRole('heading', { name: 'Home' }));
```

Available methods are `captureScreenshot(label)`, `scrollToBottom()`, `scrollToTop()`, `scrollToElement(locator)`, and `highlightElement(locator, color?, thickness?)`.

## Excel data

The workbook is `test-data/master-data.xlsx`. `readExcelData(sheetName, rowKey, columnHeader)` finds the row key in column A and the requested header in row 1:

```ts
const username = readExcelData('Accounts', accountKey, 'username');
```

It throws an error if the sheet, row, column, or value is missing.
