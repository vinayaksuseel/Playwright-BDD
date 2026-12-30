# Playwright test project

This project runs browser tests written as BDD scenarios. A scenario describes what should happen, and its step definitions tell Playwright how to do it.

Test results are saved in the Playwright HTML report at `reports/playwright`.

## Getting started

1. Install the project packages:

   ```text
   npm install
   ```

2. Open `config/config.properties` and check the environment, browser, and account URLs.
3. Run the tests with one of the commands below.

Chrome and Edge need to be installed on the computer. Firefox and WebKit can be installed with `npx playwright install firefox` or `npx playwright install webkit`.

## Run tests and open the report

Run all scenarios:

```text
npm run test:bdd
```

Run scenarios for a specific environment:

```text
npm run test:bdd:qa
npm run test:bdd:sit
npm run test:bdd:uat
npm run test:bdd:preprod
```

To run only scenarios tagged `@test`, use:

```text
npm run test:bdd -- --grep "@test"
```

Open the saved report with:

```text
npm run report
```

## Choose test settings

Most settings are in `config/config.properties`:

| Setting | What it controls | Example |
| --- | --- | --- |
| `activeEnv` | Which environment's account URLs to use | `QA` |
| `browser` | Which browser to run | `chrome` |
| `headless` | Whether the browser window is hidden | `true` or `false` |
| `privateMode` | Whether to request a private browser window where supported | `true` or `false` |
| `parallel` | Whether tests may run in parallel | `true` or `false` |

For a one-time environment choice, the `TEST_ENV` variable overrides `activeEnv`. `HEADLESS`, `BROWSER`, `PRIVATE_MODE`, and `PARALLEL` can also override their matching settings. `BASE_URL` overrides the URL for every example in that run, so use it only when all examples should open the same address.

When `parallel=false`, Playwright uses one worker. On CI, this project also uses one worker even when `parallel=true`.

## Add a country, brand, or account

Each row in the feature file's `Examples` table is one account test. To add an account, add the same combination to three places:

1. Add a row to the `Examples` table in `features/application-navigation.feature`.
2. Add the account's URL to `config/config.properties`.
3. Add a matching account row to the `Accounts` sheet in `test-data/master-data.xlsx`.

For example, if an example uses country `US`, brand `JAG`, account `T1`, and the selected environment is `QA`, the shared key is `QA_US_JAG_T1`:

```gherkin
| US | JAG | T1 |
```

```properties
url.QA_US_JAG_T1=https://your-account-url
```

| accountKey | username | password |
| --- | --- | --- |
| QA_US_JAG_T1 | your-test-username | your-test-password |

The key must match in the URL setting and the Excel row. The code ignores letter case and surrounding spaces when matching Excel values.

### Excel sheets

The workbook is `test-data/master-data.xlsx`.

- **Accounts** stores one row per environment, country, brand, and account combination. The first column is the shared key; `username` and `password` are example data columns.
- **CountryCards** stores payment details by country. Add a country row when a payment scenario needs it.

The navigation step checks that each `Accounts` row has non-empty username and password cells. The current example does not log in or submit payment details yet. Those actions need to be connected to the relevant page fields and buttons.

You can add more Excel sheets. Use `readExcelData(sheetName, rowKey, columnHeader)` to read a value. It finds `rowKey` in column A and the requested column name in the first row. For example:

```ts
const username = readExcelData('Accounts', accountKey, 'username');
```

If a sheet, row, column, or cell is missing, the helper reports which one it could not find.

## Page actions available to steps

The `pageUtils` fixture is created once for each scenario. It gives steps access to common browser actions using that scenario's page. For example:

```ts
Then('I review the page', async ({ page, pageUtils }) => {
  await pageUtils.scrollToBottom();
  await pageUtils.captureScreenshot('Page at the bottom');
  await pageUtils.scrollToElement(page.getByRole('heading', { name: 'Contact' }));
  await pageUtils.highlight(page.getByRole('heading', { name: 'Contact' }));
  await pageUtils.scrollToTop();
});
```

| Action | What it does |
| --- | --- |
| `pageUtils.scrollToBottom()` | Moves to the bottom of the page. |
| `pageUtils.scrollToTop()` | Moves to the top of the page. |
| `pageUtils.scrollToElement(locator)` | Brings the chosen element into view. |
| `pageUtils.highlight(locator)` | Draws an outline around the chosen element. You can optionally pass a color and line width. |
| `pageUtils.captureScreenshot(label)` | Attaches a full-page screenshot, including content outside the visible window, to the HTML report. |

These actions are defined in `src/utils/test-utils.ts` and connected to the scenario in `src/fixtures/bdd-fixtures.ts`. Add a page-dependent utility to the `PageUtils` type and fixture if you want to call it as `pageUtils.someAction()`.

## Main project files

- `features/` contains the scenarios and their example rows.
- `src/step-definitions/` connects scenario steps to browser actions.
- `src/pages/` contains page objects such as `HomePage`.
- `src/fixtures/bdd-fixtures.ts` creates one `HomePage` and one `pageUtils` object per scenario.
- `src/utils/test-utils.ts` contains reusable Excel, scrolling, screenshot, and highlighting helpers.
- `config/config.properties` contains environment and account URL settings.
- `test-data/master-data.xlsx` contains account and country test data.
