import { expect } from '@playwright/test';
import { PageHelper } from './helper';
import { BrowserSession } from '../utils/browser-session';
import { PageUtils } from '../utils/test-utils';
import { sfccContainer } from '../locators/sfcccontainer';
import { omsContainer } from '../locators/omscontainer';
import { zuoraContainer } from '../locators/zuoracontainer';

export class SfccPage extends PageHelper {
  /** SFCC uses the scenario's original tab, which is always tab 0. */
  constructor(browserSession: BrowserSession, private readonly pageUtils: PageUtils) {
    super(browserSession);
  }

  /** Opens the account-specific URL selected from config.properties. */
  async openAccountUrl(url: string): Promise<void> {
    // Navigate the existing scenario page, then add a full-page screenshot to its report.
    await this.page.goto(url);
    await this.pageUtils.highlightElement(this.page.getByTestId('renew-all-btn'));
    await this.pageUtils.captureScreenshot('After opening account URL');
  }

  /** Selects the configured renewal and continues to checkout. */
  async userClicksRenewAll(): Promise<void> {
    
    await this.page.getByTestId('renew-all-btn').click();
    await this.page.getByTestId('to-checkout-button').click();
    // Attach the resulting full-page view to the test report.
    await this.pageUtils.captureScreenshot('Checkoutpage');
  }

  async Login(username: string, password: string): Promise<void> {
    // Confirm the page loaded at the expected address before interacting with its field.
   await this.page.getByTestId('authorize-forgerock').click();
  await this.page.locator('.jlr-auth-page').click();
  await this.page.getByRole('textbox', { name: 'Email address' }).click();
  await this.page.getByRole('textbox', { name: 'Email address' }).fill(username);
  await this.page.getByRole('button', { name: 'Sign in' }).click();
  await this.page.getByRole('textbox', { name: 'Password' }).click();
  await this.page.getByRole('textbox', { name: 'Password' }).fill(password);
  await this.page.getByRole('button', { name: 'Sign in' }).click();
  await this.pageUtils.captureScreenshot('Login');
  }

  async BillingAddress(FirstName: string, LastName: string): Promise<void> {
     await this.page.getByRole('textbox', { name: 'First name' }).click();
  await this.page.getByRole('textbox', { name: 'First name' }).fill(FirstName);
  await this.page.getByRole('textbox', { name: 'Last name' }).click();
  await this.page.getByRole('textbox', { name: 'Last name' }).fill(LastName);
  await this.page.getByRole('textbox', { name: 'Enter full address or postcode' }).click();
  await this.page.getByRole('textbox', { name: 'Enter full address or postcode' }).fill('123');
  await this.page.getByRole('listitem', { name: 'lookup-item 1' }).click();
  await this.page.waitForTimeout(2000);
  await this.page.getByRole('listitem', { name: 'lookup-item 1' }).click();
  await expect(this.page.getByTestId('submit-form-button')).toBeVisible();
  await this.page.waitForTimeout(2000);
  await this.page.getByTestId('submit-form-button').click();
   await this.pageUtils.captureScreenshot('BillingAddress');
  }

}
