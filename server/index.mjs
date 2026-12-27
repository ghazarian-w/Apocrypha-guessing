// Apocrypha — tiny dependency-free server.
// Serves the built frontend (dist/) and exposes two anonymous logging
// endpoints the client fire-and-forgets to:
//   POST /api/log/guess             one line per answered statement
//   POST /api/log/custom-statement  full text of player-submitted statements
//   GET  /api/health                liveness probe
//
// Plain-text logs live in APOCRYPHA_DATA_DIR (default: ./data):
//   answers.log            TSV, one line per guess
//   answers-stats.json     per-statement aggregates (total / correct / fooled)
//   answers-summary.tsv    same aggregates, spreadsheet-friendly, with fool rate
//   custom-statements.log  readable blocks, one per player-added statement
//
// No IP addresses or identifiers are ever written to disk; the per-IP rate
// limiter below keeps counts in memory only.

import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, appendFileSync, writeFileSync, statSync } from "node:fs";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const ROOT = resolve(HERE, "..");

const PORT = Number(process.env.PORT ?? 3001);
const DIST_DIR = process.env.APOCRYPHA_DIST_DIR ? resolve(process.env.APOCRYPHA_DIST_DIR) : join(ROOT, "dist");
const DATA_DIR = process.env.APOCRYPHA_DATA_DIR ? resolve(process.env.APOCRYPHA_DATA_DIR) : join(ROOT, "data");

const ANSWERS_LOG = join(DATA_DIR, "answers.log");
const STATS_FILE = join(DATA_DIR, "answers-stats.json");
const SUMMARY_FILE = join(DATA_DIR, "answers-summary.tsv");
const CUSTOM_LOG = join(DATA_DIR, "custom-statements.log");

const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT = 120; // requests per IP per window
const RATE_WINDOW_MS = 60_000;

mkdirSync(DATA_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Per-statement aggregates (loaded at boot so restarts keep history)
// ---------------------------------------------------------------------------

/** @type {Record<string, {total:number, correct:number, fooled:number, isReal:boolean|null, custom:boolean, text:string}>} */
let stats = {};
try {
  if (existsSync(STATS_FILE)) {
    const parsed = JSON.parse(readFileSync(STATS_FILE, "utf8"));
    if (parsed && typeof parsed === "object") stats = parsed;
    console.log(`[apocrypha] loaded stats for ${Object.keys(stats).length} statements`);
  }
} catch (err) {
  console.error("[apocrypha] could not load stats file, starting fresh:", err);
  stats = {};
}

function persistStats() {
  try {
    const tmp = `${STATS_FILE}.tmp`;
    writeFileSync(tmp, JSON.stringify(stats, null, 2));
    renameSync(tmp, STATS_FILE);

    const lines = [
      "statementId\tverdict\ttotal\tcorrect\tfooled\tfoolRatePct\tcustom\ttextSnippet",
    ];
    for (const id of Object.keys(stats).sort()) {
      const s = stats[id];
      const foolRate = s.total > 0 ? ((s.fooled / s.total) * 100).toFixed(1) : "0.0";
      const verdict = s.isReal === null ? "" : s.isReal ? "real" : "invented";
      lines.push(
        [id, verdict, s.total, s.correct, s.fooled, foolRate, s.custom ? "yes" : "no", cleanField(s.text)].join("\t")
      );
    }
    writeFileSync(SUMMARY_FILE, lines.join("\n") + "\n");
  } catch (err) {
    console.error("[apocrypha] failed to persist stats:", err);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// Collapse whitespace (incl. tabs/newlines) so a field can never break the
// one-line-per-record log formats.
function cleanField(value, maxLen = 500) {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim().slice(0, maxLen);
}

const STATEMENT_ID_RE = /^[A-Za-z0-9:_-]{1,128}$/;

function isValidId(value) {
  return typeof value === "string" && STATEMENT_ID_RE.test(value);
}

// Minimal in-memory fixed-window rate limiter (per IP). Counts are never
// persisted, so no visitor IPs are stored anywhere.
const rateBuckets = new Map();
function rateLimited(ip) {
  const now = Date.now();
  let bucket = rateBuckets.get(ip);
  if (!bucket || now - bucket.start >= RATE_WINDOW_MS) {
    bucket = { start: now, count: 0 };
    rateBuckets.set(ip, bucket);
  }
  bucket.count += 1;
  if (rateBuckets.size > 5000) {
    for (const [key, b] of rateBuckets) {
      if (now - b.start >= RATE_WINDOW_MS) rateBuckets.delete(key);
    }
  }
  return bucket.count > RATE_LIMIT;
}

function readJsonBody(req) {
  return new Promise((resolveBody, rejectBody) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        rejectBody(new Error("body too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolveBody(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        rejectBody(new Error("invalid JSON"));
      }
    });
    req.on("error", rejectBody);
  });
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
  });
  res.end(payload);
}

// ---------------------------------------------------------------------------
// API handlers
// ---------------------------------------------------------------------------

async function handleGuess(req, res) {
  const ip = req.socket.remoteAddress || "unknown";
  if (rateLimited(ip)) {
    return sendJson(res, 429, { error: "rate limited" });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: "bad request" });
  }

  const { statementId, guessedReal, isCorrect, isReal, isCustom, locale, text } = body ?? {};
  if (
    !isValidId(statementId) ||
    typeof guessedReal !== "boolean" ||
    typeof isCorrect !== "boolean"
  ) {
    return sendJson(res, 400, { error: "invalid payload" });
  }

  const now = new Date().toISOString();
  const custom = isCustom === true;
  const snippet = cleanField(typeof text === "string" ? text : "", 120);
  const localeStr = cleanField(typeof locale === "string" ? locale : "", 16);

  // answers.log — one TSV line per guess. "fooled" = player got it wrong.
  const line = [
    now,
    statementId,
    isCorrect ? "correct" : "fooled",
    `guessedReal=${guessedReal}`,
    typeof isReal === "boolean" ? `isReal=${isReal}` : "isReal=?",
    `custom=${custom ? "yes" : "no"}`,
    localeStr ? `locale=${localeStr}` : "",
    snippet,
  ].join("\t");
  try {
    appendFileSync(ANSWERS_LOG, line + "\n");
  } catch (err) {
    console.error("[apocrypha] failed to append to answers.log:", err);
    return sendJson(res, 500, { error: "log write failed" });
  }

  const entry = stats[statementId] ?? {
    total: 0,
    correct: 0,
    fooled: 0,
    isReal: typeof isReal === "boolean" ? isReal : null,
    custom,
    text: snippet,
  };
  entry.total += 1;
  if (isCorrect) entry.correct += 1;
  else entry.fooled += 1;
  if (typeof isReal === "boolean") entry.isReal = isReal;
  entry.custom = custom;
  if (snippet && !entry.text) entry.text = snippet;
  stats[statementId] = entry;
  persistStats();

  res.writeHead(204);
  res.end();
}

async function handleCustomStatement(req, res) {
  const ip = req.socket.remoteAddress || "unknown";
  if (rateLimited(ip)) {
    return sendJson(res, 429, { error: "rate limited" });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { error: "bad request" });
  }

  const { id, text, isReal, source, eraOrRegion, originDetail } = body ?? {};
  if (!isValidId(id) || typeof text !== "string" || typeof isReal !== "boolean") {
    return sendJson(res, 400, { error: "invalid payload" });
  }

  const now = new Date().toISOString();
  const block = [
    `=== ${now} id=${id} verdict=${isReal ? "real" : "invented"} ===`,
    `Statement: ${cleanField(text, 2000)}`,
    `Source: ${cleanField(typeof source === "string" ? source : "", 300)}`,
    `Era/Region: ${cleanField(typeof eraOrRegion === "string" ? eraOrRegion : "", 300)}`,
    `Origin: ${cleanField(typeof originDetail === "string" ? originDetail : "", 1000)}`,
    "",
  ].join("\n");

  try {
    appendFileSync(CUSTOM_LOG, block);
  } catch (err) {
    console.error("[apocrypha] failed to append to custom-statements.log:", err);
    return sendJson(res, 500, { error: "log write failed" });
  }

  res.writeHead(204);
  res.end();
}

// ---------------------------------------------------------------------------
// Static file serving (built frontend)
// ---------------------------------------------------------------------------

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".txt": "text/plain; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

function serveStatic(req, res, pathname) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end();
  }

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }

  // Resolve inside DIST_DIR and refuse anything escaping it.
  const target = resolve(DIST_DIR, "." + normalize(decoded));
  if (target !== DIST_DIR && !target.startsWith(DIST_DIR + sep)) {
    res.writeHead(403);
    return res.end();
  }

  let filePath = target;
  let isFallback = false;
  try {
    if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
      // SPA fallback: unknown paths get index.html (mirrors the old nginx.conf).
      filePath = join(DIST_DIR, "index.html");
      isFallback = true;
    }
  } catch {
    filePath = join(DIST_DIR, "index.html");
    isFallback = true;
  }

  if (!existsSync(filePath)) {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Frontend build not found (dist/ missing). Run `npm run build`.");
  }

  const ext = extname(filePath).toLowerCase();
  const headers = { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" };
  if (!isFallback && decoded.startsWith("/assets/")) {
    headers["Cache-Control"] = "public, max-age=31536000, immutable";
  } else if (ext === ".html") {
    headers["Cache-Control"] = "no-cache";
  }

  res.writeHead(200, headers);
  if (req.method === "HEAD") return res.end();
  createReadStream(filePath).pipe(res);
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    const pathname = url.pathname;

    if (pathname === "/api/health" && req.method === "GET") {
      return sendJson(res, 200, { ok: true });
    }
    if (pathname === "/api/log/guess" && req.method === "POST") {
      return await handleGuess(req, res);
    }
    if (pathname === "/api/log/custom-statement" && req.method === "POST") {
      return await handleCustomStatement(req, res);
    }
    if (pathname.startsWith("/api/")) {
      return sendJson(res, 404, { error: "not found" });
    }

    return serveStatic(req, res, pathname);
  } catch (err) {
    console.error("[apocrypha] unhandled error:", err);
    if (!res.headersSent) sendJson(res, 500, { error: "internal error" });
    else res.end();
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`[apocrypha] listening on http://0.0.0.0:${PORT}`);
  console.log(`[apocrypha] serving frontend from ${DIST_DIR}`);
  console.log(`[apocrypha] writing logs to ${DATA_DIR}`);
});

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
