# Signal Noise Planner

A static Next.js planner for choosing up to three daily signal tasks, keeping noise work visible, and tracking goals plus impediments in same-device browser storage.

## Setup

```powershell
npm install
npx playwright install chromium
```

## Run Locally

```powershell
npm run dev
```

Primary routes:

- `/` for Today
- `/signals` for Signals
- `/goals` for Goals
- `/impediments` for Impediments

## Validate

```powershell
npm run typecheck
npm run test
npm run build
```

`npm run build` produces the static export in `out/`. The app has no runtime server, account, database, private API, analytics, or third-party embeds.

## Static Preview

After building, serve `out/` with any static file server, for example:

```powershell
npx serve out
```
