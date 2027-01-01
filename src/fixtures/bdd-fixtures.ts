import { createBdd, test as base } from 'playwright-bdd';
import { BrowserSession } from '../utils/browser-session';
import { SfccPage } from '../pages/sfccpage';
import { OmsPage } from '../pages/omspage';
import { ZuoraPage } from '../pages/zuorapage';
import {
  PageUtils,
  captureScreenshot,
} from '../utils/test-utils';

type Fixtures = {
  browserSession: BrowserSession;
  sfccPage: SfccPage;
  omsPage: OmsPage;
  zuoraPage: ZuoraPage;
  pageUtils: PageUtils;
};

export const test = base.extend<Fixtures>({
  // Add a capability here when it needs per-test setup/teardown, a Playwright fixture value
  // (such as testInfo, page, or context), or must be shared with the current scenario's objects.
  // If it is a plain reusable page action with no test-specific context, put it in PageHelper instead.
  // Keep test-report work here so testInfo stays inside the fixture; page actions live in PageHelper.
  pageUtils: async ({ browserSession }, use, testInfo) => {
    await use({
      // Attach a screenshot of the currently selected tab to this scenario's report.
      captureScreenshot: (label) => captureScreenshot(browserSession.currentPage, testInfo, label),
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
