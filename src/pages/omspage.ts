import { ApplicationPage } from './application.page';
import { BrowserSession } from '../utils/browser-session';
import { appConfig } from '../config/properties';
import { PageUtils } from '../utils/test-utils';
import { expect } from '@playwright/test';


/** Page actions for OMS; put OMS-specific selectors and workflows in this file. */
export class OmsPage extends ApplicationPage {
  constructor(
    browserSession: BrowserSession,
    private readonly pageUtils: PageUtils,
  ) {
    super(browserSession);
  }

  async openOMSUrl(): Promise<void> {
    // Pick the OMS URL for this run's environment and open it in a new tab.
    const omsUrl = appConfig.getProperty(`OMS_${appConfig.environment}`);
    await this.open(omsUrl.replace(/\/$/, ''));
    await this.pageUtils.captureScreenshot('After opening OMS URL');
    await this.page.waitForTimeout(5000); // Wait for 1 second
  }

  async loginOMS(Username: string, Password: string): Promise<void> {

 await this.page.getByRole('textbox', { name: 'Username' }).click();
  await this.page.getByRole('textbox', { name: 'Username' }).fill(Username);
  await this.page.getByRole('button', { name: 'Log In to Sandbox' }).click();
  await this.page.getByRole('textbox', { name: 'Password' }).fill(Password );
  await this.page.getByRole('button', { name: 'Log In to Sandbox' }).click();
  await this.page.getByRole('textbox', { name: 'Verification Code' }).click();
  await this.page.getByRole('button', { name: 'Verify' }).click();
  await this.page.getByText('Error: You must enter a value').click();
  await expect(this.page.locator('#tc-error')).toContainText('Error: You must enter a value');
  await this.pageUtils.captureScreenshot('After opening OMS URL');

  await this.browserSession.switchTo(0); 
  await console.log(this.page.title())
  await this.pageUtils.captureScreenshot('After opening OMS URL');
  }
}
