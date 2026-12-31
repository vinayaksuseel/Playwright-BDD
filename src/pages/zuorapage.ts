import { PageHelper } from './helper';
import { BrowserSession } from '../utils/browser-session';
import { PageUtils } from '../utils/test-utils';
import { zuoraContainer } from '../locators/zuoracontainer';
import { sfccContainer } from '../locators/sfcccontainer';
import { omsContainer } from '../locators/omscontainer';

/** Page actions for Zuora; add Zuora-specific actions here as the workflow is defined. */
export class ZuoraPage extends PageHelper {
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

}
