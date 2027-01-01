// Central configuration for all k6 tests.
//
// Test scripts import from here and never contain environment URLs.
// Optional overrides, passed with `k6 run -e NAME=value`:
//   ENVIRONMENT  name of a file in config/environments (default: dev)
//   BASE_URL     replaces the baseUrl from that file

// open() is a k6 built-in that only works while the script is initialising.
// import.meta.resolve() keeps paths relative to this file, not the test script.
const environmentName = __ENV.ENVIRONMENT || 'dev';
const environmentFile = JSON.parse(
  open(import.meta.resolve(`./environments/${environmentName}.json`))
);

export const environment = {
  name: environmentFile.name,
  // Remove trailing slashes so tests can safely append paths such as /api/quotes.
  baseUrl: (__ENV.BASE_URL || environmentFile.baseUrl).replace(/\/+$/, ''),
};

// Threshold sets, grouped by test type (for example, thresholds.smoke).
export const thresholds = JSON.parse(
  open(import.meta.resolve('./thresholds.json'))
);
