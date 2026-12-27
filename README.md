# Shravan Akash | Engineering Portfolio

Two projects demonstrate full stack development and automated quality checks.

## Development

[Release Workbench](dev-portfolio-projects/) is a responsive release dashboard and webhook simulation API built with JavaScript and Node.js. It includes input validation, release updates, retry timelines and automated checks.

## Quality engineering

[Release Workbench QA Suite](qa-portfolio-projects/) provides Playwright browser and API checks for the development project. It covers successful workflows, invalid requests and retry behaviour.

## Run locally

Open the development folder and run `npm start`. Visit http://127.0.0.1:3000.

For the QA suite, open its folder, run `pnpm install`, `pnpm exec playwright install chromium` and `pnpm test`.

The projects use sample data. The webhook lab simulates deliveries without contacting external endpoints.

[LinkedIn](https://www.linkedin.com/in/shravan-akash/)
