export interface Statement {
  id: string;
  text: string;
  isReal: boolean;
  source: string; // e.g., "Zoroastrianism" or "Creator's Invention"
  eraOrRegion: string; // e.g., "Ancient Persia" or "Modern Apocrypha"
  originDetail: string; // Detailed explanation of where the claim comes from
  isCustom?: boolean;
}

export interface AnswerRecord {
  statement: Statement;
  guessedReal: boolean;
  isCorrect: boolean;
  roundNumber: number;
}

export type GamePhase = "landing" | "playing" | "recap";

export type RoundMode = "ten" | "all";
