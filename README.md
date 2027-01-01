# Enterprise Performance Testing Framework

A reusable performance testing framework built on [k6](https://grafana.com/docs/k6/latest/). Tests are written in JavaScript and run on GitHub Actions, so no local k6 or Node.js installation is needed.

## Status

**Milestone 1: foundation and smoke test.** The files are in place. The smoke test has not yet run in GitHub Actions, so there are no performance results to report.

## Technology

| Tool | Role |
|---|---|
| k6 | Runs the performance tests |
| JavaScript | Language for the test scripts |
| GitHub Actions | Installs and runs k6 on a hosted Ubuntu runner |
| Git | Version control |
| Grafana | Planned for a later milestone |

### k6 and Node.js

k6 is a standalone program with its own JavaScript runtime. Test scripts are not Node.js programs: modules such as `k6/http` and globals such as `__ENV` exist only inside k6.

Node.js is optional here. `package.json` holds project details and shortcut commands, has no dependencies, and is not used by the workflow.

## Prerequisites

- Git
- A GitHub repository with Actions enabled
- An editor, such as Cursor

## Run the smoke test

1. Push this project to the default branch of a GitHub repository. GitHub only shows the manual run button for workflows on the default branch.
2. Open the **Actions** tab and select **k6 smoke test**.
3. Click **Run workflow**.
4. Open the run to see the k6 output, checks and thresholds.
5. Download the `k6-smoke-summary-...` artifact from the run page. It is kept for 14 days and contains:
   - `smoke-summary.json`: metrics, checks and threshold results (`"ok": true` means the threshold passed)
   - `smoke-output.txt`: full console output

The job fails if any threshold fails. The artifact is uploaded either way.

### Optional: run on a machine with k6

```shell
k6 run tests/smoke/health-check.test.js
```

On Windows, `winget install k6 --source winget` installs k6. It may require administrator rights.

## Smoke test

| Setting | Value |
|---|---|
| Target | `GET https://quickpizza.grafana.com/api/quotes` |
| Load | 1 virtual user for 30 seconds, with a 1-second pause between requests |
| Checks | Status is 200, response under 3000 ms, body has a non-empty `quotes` list |

| Threshold | Meaning |
|---|---|
| `http_req_failed: rate<0.10` | Fewer than 10% of requests fail |
| `http_req_duration: p(95)<2000` | 95% of requests finish within 2000 ms |
| `checks: rate>0.90` | More than 90% of checks pass |

These limits are deliberately loose because the target is a shared demo service. They are not production SLAs.

## Configuration

`config/index.js` loads the settings that tests import:

- `config/environments/dev.json`: environment name and base URL
- `config/thresholds.json`: pass/fail limits, grouped by test type

To add an environment, create `config/environments/<name>.json` and select it with `-e ENVIRONMENT=<name>`. To override only the URL, use `-e BASE_URL=<url>`.

Do not put passwords or tokens in these files.

## Project structure

```text
enterprise-performance-testing-framework/
├── .github/workflows/smoke-test.yml   Manual workflow that runs k6
├── config/
│   ├── environments/dev.json          Development environment
│   ├── index.js                       Shared configuration loader
│   └── thresholds.json                Pass/fail limits
├── data/                              Reserved for test data
├── docs/                              Reserved for documentation
├── lib/summary.js                     Shared end-of-test summary
├── reports/                           Generated results (ignored by Git)
├── scripts/                           Reserved for helper scripts
├── tests/smoke/health-check.test.js   Smoke test
├── .editorconfig
├── .gitignore
├── package.json
└── README.md
```

## Responsible use

[QuickPizza](https://github.com/grafana/quickpizza) is Grafana's public demo application. Its maintainers offer this address for small-scale tests only. Do not run load, stress, spike or soak tests against it.
