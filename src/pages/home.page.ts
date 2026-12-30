import { expect, Page } from '@playwright/test';
import { homeLocators } from '../locators/home.locators';
import { PageUtils } from '../utils/test-utils';

export class HomePage {
  /** Keeps this scenario's browser page and shared page utilities available to page actions. */
  constructor(
    private readonly page: Page,
    private readonly pageUtils: PageUtils,
  ) {}

  /** Opens the account-specific URL selected from config.properties. */
  async openAccountUrl(url: string): Promise<void> {
    // Navigate the existing scenario page, then add a full-page screenshot to its report.
    await this.page.goto(url);
    await this.pageUtils.captureScreenshot('After opening account URL');
  }

  /** Checks the URL, fills the sample first name, scrolls down, and captures a report screenshot. */
  async expectAccountUrl(expectedUrl: string): Promise<void> {
    // Confirm the page loaded at the expected address before interacting with its field.
    await expect(this.page).toHaveURL(expectedUrl);

    // Highlight and fill the sample first-name field, then show the bottom of the page.
    await this.pageUtils.highlight(this.page.locator(homeLocators.fistname));
    await this.page.locator(homeLocators.fistname).fill('John');
    await this.pageUtils.scrollToBottom();

    // Attach the resulting full-page view to the test report.
    await this.pageUtils.captureScreenshot('Draw border');
  }
}
