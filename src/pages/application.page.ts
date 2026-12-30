import { expect, Page } from '@playwright/test';
import { BrowserSession } from '../utils/browser-session';

/** Shared tab actions that each application page can use. */
export abstract class ApplicationPage {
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

  /** Records the number for a tab opened by an action in this application. */
  async captureTabOpenedBy(action: () => Promise<unknown>): Promise<number> {
    return this.browserSession.captureNewTab(action);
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

}
