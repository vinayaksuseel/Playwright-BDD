import { Given, Then } from '../fixtures/bdd-fixtures';
import { appConfig } from '../config/properties';
import {
  buildAccountKey,
  getAccount,
  getBrand,
  getCountry,
  readExcelData,
  setScenarioSelection,
} from '../utils/test-utils';

// Stores the Examples values, builds the shared key, validates account data, then opens its URL.
Given('I open the application for country {string}, brand {string}, and account {string}', async (
  { homePage, $testInfo }, country: string, brand: string, account: string,
) => {
  // Save the feature row values so later steps in this scenario can use the same selection.
  setScenarioSelection($testInfo, { country, brand, account });
  // Build the same account key used by both the Excel workbook and URL properties.
  const accountKey = buildAccountKey(
    appConfig.environment,
    getCountry($testInfo),
    getBrand($testInfo),
    getAccount($testInfo),
  );
  // Reading both fields here fails early when the Excel row is missing or incomplete.
  readExcelData('Accounts', accountKey, 'username');
  readExcelData('Accounts', accountKey, 'password');
  // Find the configured URL and open it in this scenario's browser page.
  const url = appConfig.getAccountUrl(accountKey);
  await homePage.openAccountUrl(url);
});

// The Then step can be enabled in the feature to confirm the destination and interact with the page.
// Reuses the scenario selection saved by the Given step to validate the selected URL.
Then('the selected account application should be open', async ({ homePage, $testInfo }) => {
  // Rebuild the account key from this scenario's saved feature values.
  const accountKey = buildAccountKey(
    appConfig.environment,
    getCountry($testInfo),
    getBrand($testInfo),
    getAccount($testInfo),
  );
  // Load the same configured URL and ask HomePage to check the destination.
  const url = appConfig.getAccountUrl(accountKey);
  await homePage.expectAccountUrl(url);
});
