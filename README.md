# Shravan Akash | Engineering Portfolio

Two projects demonstrate full stack development and automated quality checks.

## Open in VS Code

Open [portfolio.code-workspace](portfolio.code-workspace) in VS Code. The workspace includes the development and QA projects.

- Use Run and Debug, then **Meterline: Debug full application** to build and launch the local app at http://127.0.0.1:4100.
- Use Terminal > Run Task, then **Meterline: Run QA suite** to install dependencies and run the Playwright checks.
- Use **Meterline: Rebuild standalone preview** to regenerate the public demo after changing the UI.

The tasks require Node.js 22.13 or newer and pnpm. See each project README for details.

## Meterline showcase

[Development project](meterline-dev/) — React, TypeScript, Node and SQLite usage billing console. [Development case study](meterline-dev/docs/case-study.md).

[QA project](meterline-qa/) — Playwright API and browser coverage for billing and usage. [Quality strategy](meterline-qa/docs/quality-strategy.md).

## Development

[Release Workbench](dev-portfolio-projects/) is a responsive release dashboard and webhook simulation API built with JavaScript and Node.js. It includes input validation, release updates, retry timelines and automated checks.

## Quality engineering

[Release Workbench QA Suite](qa-portfolio-projects/) provides Playwright browser and API checks for the development project. It covers successful workflows, invalid requests and retry behaviour.

## Run locally

Open the development folder and run `npm start`. Visit http://127.0.0.1:3000.

For the QA suite, open its folder, run `pnpm install`, `pnpm exec playwright install chromium` and `pnpm test`.

The projects use sample data. The webhook lab simulates deliveries without contacting external endpoints.

[LinkedIn](https://www.linkedin.com/in/shravan-akash/)
