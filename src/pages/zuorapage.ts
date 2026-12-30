import { ApplicationPage } from './application.page';
import { BrowserSession } from '../utils/browser-session';
import { PageUtils } from '../utils/test-utils';

/** Page actions for Zuora; add Zuora-specific actions here as the workflow is defined. */
export class ZuoraPage extends ApplicationPage {
  constructor(
    browserSession: BrowserSession,
    private readonly pageUtils: PageUtils,
  ) {
    super(browserSession);
  }

  /** Opens Zuora in the active tab and adds a screenshot to the report. */
  async openAccountUrl(url: string): Promise<void> {
    await this.page.goto(url);
    await this.pageUtils.captureScreenshot('After opening Zuora');
  }

  /** Captures an extra tab and returns its number to the caller. */
  async openTabFromZuora(action: () => Promise<unknown>): Promise<number> {
    return this.captureTabOpenedBy(action);
  }
}
