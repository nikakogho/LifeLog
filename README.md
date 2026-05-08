# LifeLog

Local-first life RPG journal for daily scores, notes, dreams, trends, and a 2D fantasy realm backdrop.

## Run Locally

```bash
npm install
npm run dev
```

The React app runs at `http://127.0.0.1:5173` and the local API writes to `data/lifelog.json`.

## Data

Real logs are stored in `data/lifelog.json`, which is gitignored. `data/lifelog.sample.json` documents the committed shape.

## Checks

```bash
npm test
npm run typecheck
npm run build
npm run e2e
```

Playwright E2E runs against `.tmp/e2e-lifelog.json` so it does not touch private log data.
