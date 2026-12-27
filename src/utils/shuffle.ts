export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export type RankId =
  | "uninitiated"
  | "grandArchivist"
  | "keeperOfTheCanon"
  | "scholarOfRites"
  | "wanderingSeeker"
  | "beguiled";

export function getScoreRank(correct: number, total: number): RankId {
  if (total === 0) return "uninitiated";
  const pct = (correct / total) * 100;

  if (pct === 100) return "grandArchivist";
  if (pct >= 85) return "keeperOfTheCanon";
  if (pct >= 70) return "scholarOfRites";
  if (pct >= 50) return "wanderingSeeker";
  return "beguiled";
}
