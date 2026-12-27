// Per-locale override of a statement's content. All fields optional: when a
// field is omitted the base (English) value is used as a fallback.
export interface StatementTranslation {
  text?: string;
  source?: string;
  eraOrRegion?: string;
  originDetail?: string;
}

export interface Statement {
  id: string;
  text: string;
  isReal: boolean;
  source: string; // e.g., "Zoroastrianism" or "Creator's Invention"
  eraOrRegion: string; // e.g., "Ancient Persia" or "Modern Apocrypha"
  originDetail: string; // Detailed explanation of where the claim comes from
  isCustom?: boolean;
  // Per-locale content overrides (see src/i18n). Omit a field to fall back to
  // the base English value. Add a language later by populating its key here.
  translations?: Record<string, Partial<StatementTranslation>>;
}

export interface AnswerRecord {
  statement: Statement;
  guessedReal: boolean;
  isCorrect: boolean;
  roundNumber: number;
}

export type GamePhase = "landing" | "playing" | "recap";

export type RoundMode = "ten" | "all";
