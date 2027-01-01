// Smoke test: confirms the target API is reachable and returns valid data
// under minimal load. It does not measure capacity.

import http from 'k6/http';
import { check, sleep } from 'k6';
import { environment, thresholds } from '../../config/index.js';
import { createSummary } from '../../lib/summary.js';

// Upper limit for a single response. This is a tolerance for a shared public
// demo service, not a production SLA.
const MAX_RESPONSE_TIME_MS = 3000;

// Workload: 1 virtual user for 30 seconds.
// k6 exits with a non-zero code if any threshold fails, which fails the CI job.
export const options = {
  vus: 1,
  duration: '30s',
  thresholds: thresholds.smoke,
  tags: {
    test_type: 'smoke',
    environment: environment.name,
  },
};

// Returns true only when the body is JSON with a non-empty "quotes" array.
// An error page or malformed body becomes a failed check, not an exception.
function hasQuotes(response) {
  try {
    const { quotes } = response.json();
    return Array.isArray(quotes) && quotes.length > 0;
  } catch (error) {
    return false;
  }
}

// Each iteration sends one GET request, validates it, then pauses.
export default function () {
  const response = http.get(`${environment.baseUrl}/api/quotes`, {
    tags: { name: 'GET /api/quotes' },
    timeout: '10s',
    // An unexpected redirect should fail the status check, not be followed.
    redirects: 0,
  });

  check(response, {
    'status is 200': (r) => r.status === 200,
    [`response time is below ${MAX_RESPONSE_TIME_MS} ms`]: (r) =>
      r.timings.duration < MAX_RESPONSE_TIME_MS,
    'body contains a non-empty quotes list': hasQuotes,
  });

  // Keeps traffic to at most about one request per second.
  sleep(1);
}

// k6 calls this once after the test, whether thresholds passed or failed.
// The path is relative to the directory where k6 is started.
export function handleSummary(data) {
  return createSummary(data, 'reports/smoke-summary.json');
}
