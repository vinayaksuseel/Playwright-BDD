import { createBdd, test as base } from 'playwright-bdd';
import { BrowserSession } from '../utils/browser-session';
import { SfccPage } from '../pages/sfccpage';
import { OmsPage } from '../pages/omspage';
import { ZuoraPage } from '../pages/zuorapage';
import {
  PageUtils,
  captureScreenshot,
  highlightElement,
  scrollToBottom,
  scrollToElement,
  scrollToTop,
} from '../utils/test-utils';

type Fixtures = {
  browserSession: BrowserSession;
  sfccPage: SfccPage;
  omsPage: OmsPage;
  zuoraPage: ZuoraPage;
  pageUtils: PageUtils;
};

export const test = base.extend<Fixtures>({
  // These helpers follow the active tab, so they work after switching applications.
  pageUtils: async ({ browserSession }, use, testInfo) => {
    await use({
      // Attach a screenshot of the currently selected tab to this scenario's report.
      captureScreenshot: (label) => captureScreenshot(browserSession.currentPage, testInfo, label),
      highlightElement: (locator, color, thickness) => highlightElement(locator, color, thickness),
      scrollToBottom: () => scrollToBottom(browserSession.currentPage),
      scrollToTop: () => scrollToTop(browserSession.currentPage),
      scrollToElement: (locator) => scrollToElement(locator),
    });
  },

  // Share one tab list across this scenario so every app page can switch between the same tabs.
  browserSession: async ({ page }, use) => {
    await use(new BrowserSession(page.context(), page));
  },

  // SFCC, OMS, and Zuora share helpers that follow whichever tab is currently active.
  sfccPage: async ({ browserSession, pageUtils }, use) => {
    await use(new SfccPage(browserSession, pageUtils));
  },
  omsPage: async ({ browserSession, pageUtils }, use) => {
    await use(new OmsPage(browserSession, pageUtils));
  },
  zuoraPage: async ({ browserSession, pageUtils }, use) => {
    await use(new ZuoraPage(browserSession, pageUtils));
  },
});

export const { Given, When, Then } = createBdd(test);
