# Meterline Quality Suite

A separate Playwright API and browser suite for the Meterline Revenue Console in ../meterline-dev. It tests billing calculations, validation, event replay, conflict handling, invoice uniqueness, audit history and responsive user journeys.

## Run

Requires Node 22.13+ and pnpm. From this directory:

    pnpm install
    pnpm --dir ../meterline-dev install
    pnpm exec playwright install chromium
    pnpm test

The suite builds the app and starts a fresh in-memory SQLite server on port 4175. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use an existing Chromium installation. Open the generated HTML report with `pnpm report`.

## Evidence

The initial local Chromium run passed 8 of 8 tests. The suite runs serially against one isolated server. Traces are retained on failure. Results can vary with the runtime and browser version.

Read the [quality strategy](docs/quality-strategy.md) for risk coverage and limitations.
