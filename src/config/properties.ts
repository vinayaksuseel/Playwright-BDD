import fs from 'node:fs';
import path from 'node:path';

/** Parses key=value properties while ignoring blank lines and # comments. */
function readProperties(filePath: string): Record<string, string> {
  const contents = fs.readFileSync(filePath, 'utf8');
  return Object.fromEntries(
    contents.split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separator = line.indexOf('=');
        if (separator < 1) throw new Error(`Invalid properties line: ${line}`);
        return [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
      }),
  );
}

const propertiesPath = path.resolve(process.cwd(), 'config/config.properties');
const properties = readProperties(propertiesPath);
// Pick TEST_ENV first, then activeEnv, then QA; trim spaces and normalize the name to uppercase.
const environment = (process.env.TEST_ENV ?? properties.activeEnv ?? 'QA').trim().toUpperCase();
const supportedEnvironments = ['QA', 'SIT', 'UAT', 'PREPROD'];
if (!supportedEnvironments.includes(environment)) {
  throw new Error(`Unsupported environment "${environment}". Use: ${supportedEnvironments.join(', ')}`);
}
const privateModeValue = (process.env.PRIVATE_MODE ?? properties.privateMode ?? 'true').trim().toLowerCase();
if (privateModeValue !== 'true' && privateModeValue !== 'false') {
  throw new Error(`Invalid privateMode value "${privateModeValue}". Use true or false.`);
}
const parallelValue = (process.env.PARALLEL ?? properties.parallel ?? 'true').trim().toLowerCase();
if (parallelValue !== 'true' && parallelValue !== 'false') {
  throw new Error(`Invalid parallel value "${parallelValue}". Use true or false.`);
}

export const appConfig = {
  environment,
  browser: (process.env.BROWSER ?? properties.browser ?? 'chrome').trim().toLowerCase(),
  privateMode: privateModeValue === 'true',
  parallel: parallelValue === 'true',
  // HEADLESS overrides config.properties; only the literal value "false" enables the browser UI.
  headless: (process.env.HEADLESS ?? properties.headless ?? 'true').toLowerCase() !== 'false',
  /** Resolves the configured URL for a composite environment/account key. */
  getAccountUrl(accountKey: string): string {
    const configuredUrl = process.env.BASE_URL ?? properties[`url.${accountKey}`];
    if (!configuredUrl) {
      throw new Error(`No URL configured for key "${accountKey}" in ${propertiesPath}`);
    }
    return configuredUrl.replace(/\/$/, '');
  },
};
