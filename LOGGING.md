# Anonymous usage logging

The site keeps two plain-text logs on the server so the maintainer can curate
the deck and peek at what players create. Everything is anonymous: no
accounts, no cookies, no IP addresses are ever written to disk.

## What gets logged

| Event | When | Endpoint |
| --- | --- | --- |
| A player answers a statement | every guess | `POST /api/log/guess` |
| A player adds their own statement | from the "My List" curator | `POST /api/log/custom-statement` |

Logging is fire-and-forget from the browser (`src/utils/telemetry.ts`): if the
server is unreachable, gameplay is completely unaffected.

## Log files (in `APOCRYPHA_DATA_DIR`, default `./data/`)

- **`answers.log`** — one tab-separated line per guess:
  `timestamp ⭾ statementId ⭾ correct|fooled ⭾ guessedReal=… ⭾ isReal=… ⭾ custom=yes|no ⭾ locale=… ⭾ text snippet`
  ("fooled" means the player got that statement wrong.)
- **`answers-summary.tsv`** — regenerated on every guess; one row per
  statement with `total`, `correct`, `fooled` and `foolRatePct`. Open it in a
  spreadsheet and sort by `foolRatePct` to find your best foolers (and the
  ones everyone sees through). `answers-stats.json` holds the same data.
- **`custom-statements.log`** — one readable block per player-added statement:
  verdict, text, source, era/region and origin explanation.

## Running it

Production (Docker) — a single Node process serves the built site and the
`/api` endpoints; logs persist in the `/data` volume:

```sh
docker build -t apocrypha .
docker run -d -p 80:80 -v apocrypha-data:/data apocrypha
```

Local development — run both processes; Vite proxies `/api` to the server:

```sh
npm ci
npm run server   # terminal 1: API + static server on :3001 (writes ./data)
npm run dev      # terminal 2: Vite dev server
```

Without Docker, `npm run build && npm start` serves the production build
exactly as the container does. Put your own TLS reverse proxy in front if
you need HTTPS.
