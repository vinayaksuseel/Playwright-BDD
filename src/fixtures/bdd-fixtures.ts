import { createBdd, test as base } from 'playwright-bdd';
import { HomePage } from '../pages/home.page';
import {
  PageUtils,
  captureScreenshot,
  highlightElement,
  scrollToBottom,
  scrollToElement,
  scrollToTop,
} from '../utils/test-utils';

type Fixtures = {
  homePage: HomePage;
  pageUtils: PageUtils;
};

export const test = base.extend<Fixtures>({
  // Build page utilities once per scenario with its page and report information.
  pageUtils: async ({ page }, use, testInfo) => {
    await use({
      // Attach a screenshot of the whole page to this scenario's report.
      captureScreenshot: (label) => captureScreenshot(page, testInfo, label),
      highlight: (locator, color, thickness) => highlightElement(locator, color, thickness),
      scrollToBottom: () => scrollToBottom(page),
      scrollToTop: () => scrollToTop(page),
      scrollToElement: (locator) => scrollToElement(locator),
    });
  },

  // Create one HomePage object using the same page utilities available to the scenario's steps.
  homePage: async ({ page, pageUtils }, use) => {
    await use(new HomePage(page, pageUtils));
  },
});

export const { Given, Then } = createBdd(test);
