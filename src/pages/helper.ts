import { expect, Locator, Page } from '@playwright/test';
import { BrowserSession } from '../utils/browser-session';

/** Shared browser and page actions; test-report attachments belong in PageUtils. */
export abstract class PageHelper {
  protected constructor(
    protected readonly browserSession: BrowserSession,
  ) {}

  /** Uses whichever tab the shared session currently has in front. */
  protected get page(): Page {
    return this.browserSession.currentPage;
  }

  /** Opens a new tab and returns its number; only the shared session tracks the tab. */
  async open(url: string): Promise<number> {
    return this.browserSession.openNewTab(url);
  }

  /** Switches to whichever numbered tab the caller chooses. */
  async switchToTab(index: number): Promise<void> {
    await this.browserSession.switchTo(index);
  }

  /** Waits briefly, then refreshes and returns the open tabs with their indexes. */
  async refreshTabList(): Promise<Array<{ index: number; page: Page }>> {
    return this.browserSession.refreshTabList();
  }

  /** Clicks a control by its selector; keep real application selectors in page files. */
  async click(selector: string): Promise<void> {
    await this.page.locator(selector).click();
  }

  /** Fills a field by its selector; keep real application selectors in page files. */
  async fill(selector: string, value: string): Promise<void> {
    await this.page.locator(selector).fill(value);
  }

  /** Checks that an application element is visible. */
  async expectVisible(selector: string): Promise<void> {
    await expect(this.page.locator(selector)).toBeVisible();
  }

  /** Checks that a locator is hidden. */
  async expectHidden(selector: string): Promise<void> {
    await expect(this.page.locator(selector)).toBeHidden();
  }

  /** Hovers over the matched element. */
  async hover(selector: string): Promise<void> {
    await this.page.locator(selector).hover();
  }

  /** Presses a keyboard key while the matched element is focused. */
  async press(selector: string, key: string): Promise<void> {
    await this.page.locator(selector).press(key);
  }

  /** Selects an option in a native select element. */
  async selectOption(selector: string, value: string): Promise<void> {
    await this.page.locator(selector).selectOption(value);
  }

  /** Highlights a matched element with an outline without changing layout. */
  async highlightElement(
    locator: string | Locator,
    color = 'red',
    thickness = 3,
  ): Promise<void> {
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.evaluate((node, options) => {
      const htmlElement = node as HTMLElement;
      htmlElement.style.setProperty('outline', `${options.thickness}px solid ${options.color}`, 'important');
      htmlElement.style.setProperty('outline-offset', '2px', 'important');
    }, { color, thickness });
  }

  /** Scrolls the active tab to the bottom or top of the document. */
  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => {
      const pageHeight = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      window.scrollTo({ top: pageHeight, behavior: 'instant' });
    });
  }

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }

  /** Scrolls a locator into view. */
  async scrollToElement(locator: string | Locator): Promise<void> {
    const element = typeof locator === 'string' ? this.page.locator(locator) : locator;
    await element.scrollIntoViewIfNeeded();
  }

}
