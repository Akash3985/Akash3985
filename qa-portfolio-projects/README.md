# Release Workbench QA Suite

A Playwright verification project for the adjacent Release Workbench application.

## Coverage

- API health, release creation and updates
- Invalid payloads and missing resources
- Webhook retry timing
- Browser filtering, item creation and stage updates
- Webhook lab interaction

## Run

Install Node.js 20 or newer, then run from this folder.

    pnpm install
    pnpm exec playwright install chromium
    pnpm test

The configuration starts the adjacent dev project automatically on port 4173. Run `pnpm test:api` or `pnpm test:ui` for a smaller suite. The HTML report is generated in `playwright-report`.

For an existing Chromium installation, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path.

## Evidence

The local run on 27 December 2026 passed all 7 checks using Chrome. The application has in-memory demo data and resets when the server restarts.
