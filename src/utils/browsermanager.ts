import { devices, Project } from '@playwright/test';

export type SupportedBrowser = 'chrome' | 'firefox' | 'webkit' | 'edge';

const deviceByBrowser: Record<SupportedBrowser, string> = {
  chrome: 'Desktop Chrome',
  firefox: 'Desktop Firefox',
  webkit: 'Desktop Safari',
  edge: 'Desktop Edge',
};

/** Resolves the configured browser name and creates the single Playwright project for it. */
export class BrowserManager {
  /** Turns a browser name from the config file into a Playwright browser project. */
  static createProject(configuredBrowser: string, privateMode: boolean): Project {
    const browser = configuredBrowser.trim().toLowerCase();
    if (!Object.hasOwn(deviceByBrowser, browser)) {
      throw new Error(`Unsupported browser "${configuredBrowser}". Use chrome, firefox, webkit, or edge.`);
    }

    const browserName = browser as SupportedBrowser;
    const isBrandedChromium = browserName === 'edge' || browserName === 'chrome';
    const privateModeArgs: Partial<Record<SupportedBrowser, string>> = {
      chrome: '--incognito',
      edge: '--inprivate',
      firefox: '-private-window',
    };
    const privateArgument = privateModeArgs[browserName];
    // The device presets include a scale factor, which Playwright forbids with viewport: null.
    const { deviceScaleFactor: _deviceScaleFactor, ...deviceOptions } =
      devices[deviceByBrowser[browserName] as keyof typeof devices];
    // Chromium needs this flag to maximize its headed window at launch.
    const launchArgs = [
      ...(isBrandedChromium ? ['--start-maximized'] : []),
      ...(privateMode && privateArgument ? [privateArgument] : []),
    ];
    return {
      name: browserName,
      use: {
        ...deviceOptions,
        // Let the browser window determine the page size instead of keeping the device preset size.
        viewport: null,
        browserName: isBrandedChromium ? 'chromium' : browserName,
        ...(isBrandedChromium ? { channel: browserName === 'edge' ? 'msedge' as const : 'chrome' as const } : {}),
        ...(launchArgs.length > 0 ? { launchOptions: { args: launchArgs } } : {}),
      },
    };
  }
}
