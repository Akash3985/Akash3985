# Meterline Revenue Console

A full stack revenue operations demo for usage based SaaS billing. Explore account usage, calculate charges in integer cents, record usage, create draft invoices and inspect the audit trail.

## Run locally

Requires Node 22.13 or newer and pnpm.

    pnpm install
    pnpm build
    pnpm start

Open http://127.0.0.1:4100. For hot reload, run `pnpm api` and `pnpm dev` in separate terminals and open the Vite URL.

Set METERLINE_DB to a local SQLite file path for persistent data. The default database is in memory. PORT and HOST configure the server.

## Design

The API stores accounts, usage events, invoices and audit records in SQLite. Usage keys support replay and reject conflicting payloads. Invoice drafts are unique per account and month. Charges use integer cents. Seed data covers October through December 2026.

## API

- GET /api/health
- GET /api/overview?month=2026-12
- GET /api/invoices and GET /api/audit
- POST /api/usage with key, account, units and date
- POST /api/invoices with account and month

## Demo scope

The console uses synthetic accounts. Authentication, production billing integration and access controls are outside this demo. The optional static demo uses browser storage and a local API adapter. The Node server provides the SQLite implementation.

## Case study

See [architecture and decisions](docs/case-study.md) and the separate [QA suite](../meterline-qa/README.md).

## Interactive preview

[Open the standalone demo](https://raw.githack.com/Akash3985/Akash3985/main/meterline-dev/demo/index.html). The preview uses synthetic data stored in the browser. The local Node application provides the SQLite API. Rebuild the preview with `pnpm preview:static`.
