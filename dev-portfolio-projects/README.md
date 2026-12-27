# Release Workbench

A dependency-free full-stack portfolio demo with two product views.

- **Release board** — responsive dashboard, stage filters, item creation and inline updates.
- **Webhook lab** — REST-backed retry simulations with an attempt timeline and exponential backoff.

## Run locally

Requires Node.js 20 or newer.

```sh
npm start
# Open http://127.0.0.1:3000
npm test
```

Use `PORT=8080 HOST=0.0.0.0 npm start` for a hosted environment. The server exposes `GET /api/health`, `GET/POST /api/releases`, `PATCH /api/releases/:id` and `GET/POST /api/deliveries`.

## Design and limits

The browser uses native JavaScript and accessible form controls. The Node HTTP server validates inputs and limits request size. The demo stores data in memory and resets on restart. Delivery attempts are simulated and never contact external endpoints. Authentication, durable storage and production rate limiting would be required for a public multi-user service.

## Verify

The test suite covers input validation, unique IDs, retry timing and HTTP create/update/error paths. Run `npm test` from this directory.
