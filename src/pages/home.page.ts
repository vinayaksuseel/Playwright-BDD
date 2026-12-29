import { expect, Locator, Page, TestInfo } from '@playwright/test';
import { homeLocators } from '../locators/home.locators';
import { captureScreenshot, highlightElement } from '../utils/test-utils';

export class HomePage {
  constructor(
    private readonly page: Page,
    private readonly testInfo: TestInfo,
  ) {}

  /** Exposes report attachment from page methods without writing a screenshot file. */
  async captureScreenshot(label: string): Promise<void> {
    await captureScreenshot(this.page, this.testInfo, label);
  }

  /** Draws a red outline around any locator supplied by a page method or step. */
  async highlight(element: Locator): Promise<void> {
    await highlightElement(element);
  }

  /** Opens the account-specific URL selected from config.properties. */
  async openAccountUrl(url: string): Promise<void> {
    await this.page.goto(url);
    await this.captureScreenshot('After opening account URL');
  }

  /** Confirms navigation completed at the selected account URL and the document is visible. */
  async expectAccountUrl(expectedUrl: string): Promise<void> {
    await expect(this.page).toHaveURL(expectedUrl);
    await this.highlight(this.page.locator(homeLocators.fistname));
    await this.page.locator(homeLocators.fistname).fill('John');
    await this.captureScreenshot('Draw border');
  }
}
