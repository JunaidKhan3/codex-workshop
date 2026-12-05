# Agent Guide

## Project

ShopLedger is a small Express application for point of sale, inventory, customer khata (credit ledger), and reporting. It uses a JSON file as its datastore and serves a browser UI from `public/`.

## Commands

- `npm start` starts the server at `http://localhost:3000` (or the port set by `PORT`).
- `npm test` is a placeholder and currently exits with an error; no test suite is configured.

## Layout

- `server.js` configures Express, static assets, API routers, and the printable invoice route.
- `routes/` contains HTTP handlers for products, orders, customers, and reports.
- `lib/` contains business logic for pricing, tax, coupons, inventory, orders, khata, dates, invoices, persistence, and reports.
- `public/` contains the HTML, browser JavaScript, and CSS.
- `data/db.json` is the local database. `lib/store.js` reads and writes it synchronously.
- `config.js` contains shop settings and defaults for tax, inventory, and coupons.
- `docs/architecture.svg` is an architecture reference.

## Implementation conventions

- Follow the existing CommonJS and Express 4 patterns; the codebase uses plain JavaScript and generally uses `var` and callbacks.
- Keep business rules in `lib/` and HTTP request/response handling in `routes/`.
- API endpoints return JSON under `/api`; use appropriate HTTP status codes and an `{ error: "..." }` response for request failures.
- Keep monetary calculations rounded to two decimal places and use the existing pricing and tax helpers rather than duplicating calculations.
- Preserve the existing JSON database shape and update its structure defaults in `lib/store.js` when adding a persisted collection or counter.
- Treat `data/db.json` as user data. Do not reset, replace, or reformat it as part of unrelated work.
- Keep frontend changes in `public/` and use the existing plain HTML/CSS/JavaScript structure.

## Important behavior

- Order creation validates product IDs and sellable stock, calculates coupon/tax totals, and can charge a registered customer’s khata balance.
- Cancelling an order releases inventory and reverses a khata debit where applicable.
- The admin export endpoint is `GET /api/admin/export` and checks the configured query key.
- Printable invoices are served at `/orders/:id/invoice`.

## Verification

There are no configured automated tests. For a change, use focused checks appropriate to its scope and report clearly if verification was not run.

Additional rules 
dont push the code yourself instead you can give me command to me