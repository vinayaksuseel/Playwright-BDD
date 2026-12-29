# Playwright BDD with TypeScript

BDD scenarios run through Playwright Test via `playwright-bdd`. The Playwright HTML report is written to `reports/playwright`; failed-test screenshots are captured as Playwright attachments and shown in that report without a separate screenshot folder.

## Environments and account URLs

Set `activeEnv` in `config/config.properties` to `QA`, `SIT`, `UAT`, or `PREPROD`. Set `browser` to `chrome`, `firefox`, `webkit`, or `edge`; `BrowserManager` creates the Playwright project for the selected browser. Set `privateMode=true` to request Incognito/InPrivate launch mode where supported, or `false` to omit the browser-specific private-mode flag. Playwright still creates an isolated context per test. Chrome and Edge use their installed browser channels. The scenario combines environment with `country`, `brand`, and `account` into a key such as `QA_UK_JAG_T1`. Add a URL property for every runnable combination, for example `url.QA_UK_JAG_T1=https://your-account-url`. Select another environment with `TEST_ENV` or the matching npm script. `BASE_URL` remains available as an override for every example. Set `headless=false` to show the browser. Install Firefox or WebKit with `npx playwright install <browser>` if needed; branded Chrome and Edge must be installed on the system.

## Excel test data

`test-data/master-data.xlsx` has two sheets:

- `Accounts`: one row per composite account key, with `username` and `password` columns. Country, brand, and account do not need separate columns here.
- `CountryCards`: one row per country, with cardholder, number, expiry, and CVV columns.

The `Examples` table in the feature contains country, brand, and account combinations. Add those combinations to the feature, then add matching composite-key rows to `Accounts` and URL properties to `config.properties`. Add or update the country row on `CountryCards` for payment data. The workbook currently contains clearly marked sample values; replace these with approved test data before running.

Reusable helpers are together in `src/utils/test-utils.ts`. `readExcelData(sheetName, rowValue, columnValue)` matches `rowValue` against column A and `columnValue` against the header row. For example, `readExcelData('Accounts', accountKey, 'username')` reads the username, while `readExcelData('CountryCards', getCountry(testInfo), 'cardNumber')` reads that country's card number. The scenario stores feature values in the same utility module; call `getCountry(testInfo)`, `getBrand(testInfo)`, or `getAccount(testInfo)` from any step. Real login and payment actions still need the application’s login and checkout locators before they can be connected to those values.

## Commands

After dependencies are installed:

```text
npm run test:bdd
npm run test:bdd:qa
npm run test:bdd:sit
npm run test:bdd:uat
npm run test:bdd:preprod
npm run test:bdd -- --grep "@test"
npm run report
```

To run only scenarios with a specific tag, put the tag directly above the `Scenario` or `Scenario Outline`, then pass it to Playwright with `--grep`. For example, `npm run test:bdd -- --grep "@test"` runs scenarios tagged `@test`.

The framework-specific packages are `playwright-bdd`, `xlsx`, and `cross-env`; Playwright itself is already present in this workspace.

## Capture a labeled screenshot from a page object

Each page object receives Playwright's `$testInfo` fixture. To capture a report-only screenshot at any point in a page method, call:

```ts
await this.captureScreenshot('After submitting the form');
```

The screenshot is captured in memory and attached to the Playwright HTML report under that label. The utility does not write a PNG file to the project.

## Highlight an element

Use the reusable `highlightElement(locator)` utility from a page method to draw a red outline without shifting the layout:

```ts
await highlightElement(this.page.locator(homeLocators.body));
```

You can pass a different color and line thickness when needed: `highlightElement(locator, 'blue', 2)`.
