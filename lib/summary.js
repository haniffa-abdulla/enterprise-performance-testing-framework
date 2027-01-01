// End-of-test summary shared by all k6 tests.
//
// Usage in a test script:
//   export function handleSummary(data) {
//     return createSummary(data, 'reports/<name>-summary.json');
//   }
//
// The JSON file is k6's own summary data, unmodified. Each threshold has an
// `ok` field set by k6: true means passed, false means failed.
// (The --summary-export flag uses the opposite meaning: true means crossed.)

function formatValues(metric) {
  const unit = metric.contains === 'time' ? 'ms' : '';
  return Object.entries(metric.values)
    .map(([name, value]) => `${name}=${Number(value.toFixed(4))}${unit}`)
    .join(' ');
}

// Checks can be nested inside groups, so walk the whole tree.
function collectChecks(group) {
  return [...group.checks, ...group.groups.flatMap(collectChecks)];
}

// k6 prints no default summary when handleSummary() is used, so build one.
function formatConsole(data) {
  const metrics = Object.entries(data.metrics).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const lines = ['', 'THRESHOLDS'];

  for (const [name, metric] of metrics) {
    for (const [rule, result] of Object.entries(metric.thresholds || {})) {
      const status = result.ok ? 'PASS' : 'FAIL';
      lines.push(`  ${status}  ${name}: ${rule}  (${formatValues(metric)})`);
    }
  }

  lines.push('', 'CHECKS');
  for (const { path, passes, fails } of collectChecks(data.root_group)) {
    const status = fails === 0 ? 'PASS' : 'FAIL';
    const name = path.replace(/^::/, '');
    lines.push(`  ${status}  ${name}  (passed=${passes} failed=${fails})`);
  }

  lines.push('', 'METRICS');
  for (const [name, metric] of metrics) {
    lines.push(`  ${name}: ${formatValues(metric)}`);
  }

  return `${lines.join('\n')}\n`;
}

export function createSummary(data, jsonPath) {
  return {
    stdout: formatConsole(data),
    [jsonPath]: JSON.stringify(data, null, 2),
  };
}
