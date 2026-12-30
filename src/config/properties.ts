import fs from 'node:fs';
import path from 'node:path';

/** Parses key=value properties while ignoring blank lines and # comments. */
function readProperties(filePath: string): Record<string, string> {
  const contents = fs.readFileSync(filePath, 'utf8');

  // Remove whitespace and comments, then split each remaining setting at its first equals sign.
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

// Choose the environment from the command line first, then the properties file, then QA.
const environment = (process.env.TEST_ENV ?? properties.activeEnv ?? 'QA').trim().toUpperCase();
const supportedEnvironments = ['QA', 'SIT', 'UAT', 'PREPROD'];

// Fail early if the environment name is not one of the supported options.
if (!supportedEnvironments.includes(environment)) {
  throw new Error(`Unsupported environment "${environment}". Use: ${supportedEnvironments.join(', ')}`);
}
const privateModeValue = (process.env.PRIVATE_MODE ?? properties.privateMode ?? 'true').trim().toLowerCase();

// Accept only true or false for private browser mode.
if (privateModeValue !== 'true' && privateModeValue !== 'false') {
  throw new Error(`Invalid privateMode value "${privateModeValue}". Use true or false.`);
}
const parallelValue = (process.env.PARALLEL ?? properties.parallel ?? 'true').trim().toLowerCase();

// Accept only true or false for parallel test execution.
if (parallelValue !== 'true' && parallelValue !== 'false') {
  throw new Error(`Invalid parallel value "${parallelValue}". Use true or false.`);
}

export const appConfig = {
  // Store the normalized settings so the rest of the project reads one consistent config object.
  environment,
  browser: (process.env.BROWSER ?? properties.browser ?? 'chrome').trim().toLowerCase(),
  privateMode: privateModeValue === 'true',
  parallel: parallelValue === 'true',
  // HEADLESS overrides config.properties; only the literal value "false" enables the browser UI.
  headless: (process.env.HEADLESS ?? properties.headless ?? 'true').toLowerCase() !== 'false',
  /** Finds the URL property for an account, or uses BASE_URL when it is provided. */
  getAccountUrl(accountKey: string): string {
    const configuredUrl = process.env.BASE_URL ?? properties[`url.${accountKey}`];
    if (!configuredUrl) {
      throw new Error(`No URL configured for key "${accountKey}" in ${propertiesPath}`);
    }
    return configuredUrl.replace(/\/$/, '');
  },
};
