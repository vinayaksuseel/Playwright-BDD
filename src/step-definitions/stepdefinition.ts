import { Given, When, Then } from '../fixtures/bdd-fixtures';
import { appConfig } from '../config/properties';
import { TestInfo } from '@playwright/test';
import {
  buildAccountKey,
  getAccount,
  getBrand,
  getCountry,
  readExcelData,
  setScenarioSelection,
} from '../utils/test-utils';

const getAccountKey = (testInfo: TestInfo): string =>
  buildAccountKey(
    appConfig.environment,
    getCountry(testInfo),
    getBrand(testInfo),
    getAccount(testInfo),
  )

// Stores the Examples values, builds the shared key, validates account data, then opens its URL.
Given('I open storefront for country {string}, brand {string}, and account {string}', async (
  { sfccPage, $testInfo }, country: string, brand: string, account: string,
) => {
  // Save the feature row values so later steps in this scenario can use the same selection.
  setScenarioSelection($testInfo, { country, brand, account });
  // Build the same account key used by both the Excel workbook and URL properties.
  const accountKey = getAccountKey($testInfo);
  // Find the configured URL and open it in this scenario's browser page.
  const url = appConfig.getProperty(accountKey).replace(/\/$/, '');
  await sfccPage.openAccountUrl(url);
});

// Uses the scenario selection saved by the Given step to continue the storefront flow.
Then('User selects required products and places an order after login', async ({ sfccPage, $testInfo }) => {
  // Rebuild the account key from this scenario's saved feature values.
  const accountKey = getAccountKey($testInfo);
  // Reading both fields here fails early when the Excel row is missing or incomplete.
  const Username = readExcelData('Accounts', accountKey, 'username');
  const Password = readExcelData('Accounts', accountKey, 'password');
   const FirstName = readExcelData('Accounts', accountKey, 'FirstName');
  const LastName = readExcelData('Accounts', accountKey, 'LastName');
  await sfccPage.userClicksRenewAll();
  await sfccPage.Login(Username, Password);
  await sfccPage.BillingAddress(FirstName, LastName);
});

Then('User can see and validate the orders in OMS', async ({ omsPage , $testInfo}) => {
 
  const Username = readExcelData('OMS',`OMS_${appConfig.environment}`, 'Username');
  const Password = readExcelData('OMS', `OMS_${appConfig.environment}`, 'Password');
 
 await omsPage.openOMSUrl();
 await omsPage.loginOMS(Username, Password);
  
});
