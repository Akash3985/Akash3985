# Meterline Revenue Console — development case study

## Product problem
Usage-based SaaS teams need to understand metered consumption, calculate charges and prepare invoices without losing an audit trail. Meterline is a synthetic, interactive reference application for that workflow.

## Architecture
- React and TypeScript provide the responsive console, account search, billing-period filters and charge breakdowns.
- A Node HTTP API validates requests and stores accounts, usage events, invoices and audit entries in SQLite.
- Pricing is expressed in integer cents. An event key makes retries idempotent and conflicting payloads return 409.
- A unique account/month constraint prevents duplicate draft invoices.
- The public static demo uses a browser-local adapter. The full server and SQLite are available through the local setup in the README.

## Decisions and trade-offs
The app uses a small HTTP server and built-in SQLite to keep the reference implementation easy to run. Data is synthetic and authentication is outside scope. The browser adapter enables a zero-server demo, but does not provide a shared database or production security.

## Evidence
Run the API locally and inspect server/domain.mjs for pricing and validation. The separate QA project covers API contracts, browser flows and a mobile viewport. Its README includes commands and observed results.

## Next steps
Production adoption would require authentication, authorization, transactional concurrency controls, observability, migration management and a real billing provider.
