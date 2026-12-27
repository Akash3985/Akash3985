# Meterline Quality Suite — quality strategy

## Risk model
The highest risks are incorrect charges, duplicated usage, duplicate invoices and missing audit records. The suite starts with API contracts and then exercises critical browser journeys.

| Risk | Coverage |
| --- | --- |
| Incorrect revenue | Reconcile account totals, daily usage and rated revenue |
| Invalid events | Reject zero, fractional and impossible dates, invalid keys and unknown accounts |
| Duplicate delivery | Replay identical events and reject changed payloads with 409 |
| Duplicate billing | Create one draft per account and month, then reject a duplicate |
| Broken workflow | Search accounts, inspect charges, record usage, create a draft and inspect activity |
| Responsive access | Navigate accounts and open details at a mobile viewport |

## Execution
Eight automated tests passed in the initial local Chromium run. The Playwright configuration starts a fresh server with an in-memory database. API and UI tests share the server and run serially. Failure traces and an HTML report support investigation.

## Scope and gaps
The suite covers Chromium and one mobile viewport. It does not establish cross-browser compatibility, load capacity, accessibility conformance, authorization or production payment safety. The static demo has a separate browser-local adapter and is not the API under test.

## Reproduction
Follow the commands in the suite README. Test source lives in tests/api.spec.ts and tests/console.spec.ts. The application is in the adjacent meterline-dev project.
