import type { Statement } from "../types/game";

// Anonymous, fire-and-forget usage logging. The website server appends these
// to plain-text logs on disk (see server/index.mjs) so the maintainer can see
// how often each statement fools players, and what statements players add.
// Nothing here blocks or breaks gameplay: every failure is silently ignored,
// and no identifiers are collected.

function postJson(path: string, payload: unknown): void {
  try {
    void fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // Let the request survive even if the player navigates away right after
      // answering (e.g. closing the tab on the final reveal).
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // ignore — telemetry must never break the game
  }
}

function currentLocale(): string | undefined {
  const lang = document.documentElement.lang;
  return lang ? lang : undefined;
}

export interface GuessLogPayload {
  statementId: string;
  guessedReal: boolean;
  isCorrect: boolean;
  isReal: boolean;
  isCustom: boolean;
  text?: string;
}

/** Record one answer (correct = not fooled, incorrect = fooled). */
export function logGuess(payload: GuessLogPayload): void {
  postJson("/api/log/guess", {
    ...payload,
    text: payload.text?.slice(0, 120),
    locale: currentLocale(),
  });
}

/** Record a full player-submitted statement, for the maintainer's curiosity log. */
export function logCustomStatement(stmt: Statement): void {
  postJson("/api/log/custom-statement", {
    id: stmt.id,
    text: stmt.text,
    isReal: stmt.isReal,
    source: stmt.source,
    eraOrRegion: stmt.eraOrRegion,
    originDetail: stmt.originDetail,
    locale: currentLocale(),
  });
}
