import { createBdd } from 'playwright-bdd';
import { HomePage } from '../pages/home.page';
import { appConfig } from '../config/properties';
import {
  buildAccountKey,
  getAccount,
  getBrand,
  getCountry,
  readExcelData,
  setScenarioSelection,
} from '../utils/test-utils';

const { Given, Then } = createBdd();

// Stores the Examples values, builds the shared key, validates account data, then opens its URL.
Given('I open the application for country {string}, brand {string}, and account {string}', async (
  { page, $testInfo }, country: string, brand: string, account: string,
) => {
  setScenarioSelection($testInfo, { country, brand, account });
  const accountKey = buildAccountKey(
    appConfig.environment,
    getCountry($testInfo),
    getBrand($testInfo),
    getAccount($testInfo),
  );
  // Reading both fields here fails early when the Excel row is missing or incomplete.
  readExcelData('Accounts', accountKey, 'username');
  readExcelData('Accounts', accountKey, 'password');
  const url = appConfig.getAccountUrl(accountKey);
  await new HomePage(page, $testInfo).openAccountUrl(url);
});

// Reuses the scenario selection saved by the Given step to validate the selected URL.
Then('the selected account application should be open', async ({ page, $testInfo }) => {
  const accountKey = buildAccountKey(
    appConfig.environment,
    getCountry($testInfo),
    getBrand($testInfo),
    getAccount($testInfo),
  );
  const url = appConfig.getAccountUrl(accountKey);
  await new HomePage(page, $testInfo).expectAccountUrl(url);
});
