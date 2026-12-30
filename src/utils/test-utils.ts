import path from 'node:path';
import { Locator, Page, TestInfo } from '@playwright/test';
import * as XLSX from 'xlsx';

const workbookPath = path.resolve(process.cwd(), 'test-data/master-data.xlsx');
// Load the workbook once per worker; all Excel lookups reuse this parsed instance.
const workbook = XLSX.readFile(workbookPath);

type ScenarioSelection = {
  // Values come directly from the current feature Examples row.
  country: string;
  brand: string;
  account: string;
};

/** Page helpers already bound to the current scenario by the Playwright fixture. */
export type PageUtils = {
  captureScreenshot: (label: string) => Promise<void>;
  highlightElement: (locator: Locator, color?: string, thickness?: number) => Promise<void>;
  scrollToBottom: () => Promise<void>;
  scrollToTop: () => Promise<void>;
  scrollToElement: (locator: Locator) => Promise<void>;
};

// TestInfo is unique to each Playwright test, keeping parallel scenarios isolated.
const scenarioSelections = new WeakMap<TestInfo, ScenarioSelection>();

/**
 * Reads a cell from the master workbook using a worksheet, column-A row key,
 * and row-1 column name. Matching ignores case and surrounding spaces.
 */
export function readExcelData(sheetName: string, rowValue: string, columnValue: string): string {
  // Select the requested sheet before reading its cells.
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error(`Worksheet "${sheetName}" not found in ${workbookPath}`);

  // Convert the worksheet to a matrix so row 1 and column A can be searched consistently.
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    raw: false,
  });

  // Resolve the requested field name to its Excel column index.
  const headers = rows[0]?.map((value) => String(value).trim().toLowerCase()) ?? [];
  const columnIndex = headers.indexOf(columnValue.trim().toLowerCase());
  if (columnIndex < 0) {
    throw new Error(`Column "${columnValue}" not found in row 1 of worksheet "${sheetName}"`);
  }

  // Find the data row by its unique key in the first column.
  const row = rows.slice(1).find((cells) =>
    String(cells[0] ?? '').trim().toLowerCase() === rowValue.trim().toLowerCase(),
  );
  if (!row) {
    throw new Error(`Row key "${rowValue}" not found in column A of worksheet "${sheetName}"`);
  }

  // Return the intersecting cell as text and reject blank data early.
  const value = String(row[columnIndex] ?? '').trim();
  if (!value) {
    throw new Error(`Cell for row "${rowValue}" and column "${columnValue}" is empty in worksheet "${sheetName}"`);
  }
  return value;
}

/** Builds the shared key used to look up account URLs and Excel rows. */
export function buildAccountKey(
  environment: string,
  country: string,
  brand: string,
  account: string,
): string {
  // Normalize every segment so Examples, config properties, and Excel use the same key format.
  return [environment, country, brand, account]
    .map((part) => String(part).trim().toUpperCase())
    .join('_');
}

/** Saves the current Examples values for reuse by later steps in this scenario. */
export function setScenarioSelection(testInfo: TestInfo, selection: ScenarioSelection): void {
  // Trim feature inputs once before any later step reads them.
  scenarioSelections.set(testInfo, {
    country: selection.country.trim(),
    brand: selection.brand.trim(),
    account: selection.account.trim(),
  });
}

/** Returns the saved selection or explains that the setup step has not run. */
function getScenarioSelection(testInfo: TestInfo): ScenarioSelection {
  const selection = scenarioSelections.get(testInfo);
  if (!selection) {
    throw new Error(`Scenario selection has not been set for test "${testInfo.title}"`);
  }
  return selection;
}

/** Gets the country selected by the current scenario's Examples row. */
export function getCountry(testInfo: TestInfo): string {
  return getScenarioSelection(testInfo).country;
}

/** Gets the brand selected by the current scenario's Examples row. */
export function getBrand(testInfo: TestInfo): string {
  return getScenarioSelection(testInfo).brand;
}

/** Gets the account selected by the current scenario's Examples row. */
export function getAccount(testInfo: TestInfo): string {
  return getScenarioSelection(testInfo).account;
}

/** Captures a full-page screenshot in memory and attaches it to the HTML report. */
export async function captureScreenshot(
  page: Page,
  testInfo: TestInfo,
  label: string,
): Promise<void> {
  // Keep the image in memory; Playwright attaches it directly to the report.
  const imageBuffer = await page.screenshot({ fullPage: true });
  await testInfo.attach(label, {
    body: imageBuffer,
    contentType: 'image/png',
  });
}

/** Outlines a matched element without changing the page layout. */
export async function highlightElement(
  element: Locator,
  color = 'red',
  thickness = 3,
): Promise<void> {
  // An outline is visible but does not resize or move the selected element.
  await element.evaluate((node, options) => {
    const htmlElement = node as HTMLElement;
    htmlElement.style.setProperty('outline', `${options.thickness}px solid ${options.color}`, 'important');
    htmlElement.style.setProperty('outline-offset', '2px', 'important');
  }, { color, thickness });
}

/** Scrolls the current page to its bottom edge. */
export async function scrollToBottom(page: Page): Promise<void> {
  // Use the larger document height so pages with different body layouts reach the bottom.
  await page.evaluate(() => {
    const pageHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
    );
    window.scrollTo({ top: pageHeight, behavior: 'instant' });
  });
}

/** Scrolls the current page to its top edge. */
export async function scrollToTop(page: Page): Promise<void> {
  // Scroll instantly so the next test action starts at the top without animation delay.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

/** Scrolls an element into the visible area of the current page. */
export async function scrollToElement(element: Locator): Promise<void> {
  // Playwright waits until the element is visible before continuing.
  await element.scrollIntoViewIfNeeded();
}
