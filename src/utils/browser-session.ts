import { BrowserContext, Page } from '@playwright/test';

/** Keeps this scenario's browser tabs in one shared, numbered list. */
export class BrowserSession {
  private readonly pages: Page[];
  private activeIndex = 0;

  constructor(private readonly context: BrowserContext, initialPage: Page) {
    // Playwright gives the scenario one tab automatically; keep it as tab 0.
    this.pages = [initialPage];
  }

  /** Gives page methods the tab that was most recently brought to the front. */
  get currentPage(): Page {
    return this.getTab(this.activeIndex);
  }

  /** Opens a tab, remembers its number, loads the site, and brings it forward. */
  async openNewTab(url: string): Promise<number> {
    const page = await this.context.newPage();
    const index = this.registerPage(page);
    await page.goto(url);
    await this.switchTo(index);
    return index;
  }

  /**
   * Waits briefly for a new tab, then syncs and returns the open tab list.
   * Tab indexes stay stable when a tab closes. For example, if tab 1 closes,
   * tabs 0 and 2 keep those indexes, and the next new tab gets index 3.
   */
  async refreshTabList(): Promise<Array<{ index: number; page: Page }>> {
    await new Promise((resolve) => setTimeout(resolve, 3000));

    for (const page of this.context.pages()) {
      this.registerPage(page);
    }

    return this.getAllTabs();
  }

  /** Adds a tab once and returns its stable, zero-based number. */
  registerPage(page: Page): number {
    const existingIndex = this.pages.indexOf(page);
    if (existingIndex !== -1) return existingIndex;

    this.pages.push(page);
    return this.pages.length - 1;
  }

  /** Finds a tab by number, with a clear error if it is missing or closed. */
  getTab(index: number): Page {
    if (!Number.isInteger(index) || index < 0) {
      throw new Error(`Invalid tab index: ${index}`);
    }

    const page = this.pages[index];
    if (!page || page.isClosed()) {
      throw new Error(`Tab ${index} does not exist or is closed`);
    }

    return page;
  }

  /** Brings the chosen tab to the front and remembers it as the active tab. */
  async switchTo(index: number): Promise<Page> {
    const page = this.getTab(index);
    this.activeIndex = index;
    await page.bringToFront();
    return page;
  }

  /** Lists open tabs alongside their stable numbers. */
  getAllTabs(): Array<{ index: number; page: Page }> {
    return this.pages.flatMap((page, index) =>
      page.isClosed() ? [] : [{ index, page }],
    );
  }

  /** Returns the number of the tab most recently brought to the front. */
  get activeTabIndex(): number {
    return this.activeIndex;
  }
}
