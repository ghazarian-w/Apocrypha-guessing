export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface ScoreRank {
  title: string;
  subtitle: string;
}

export function getScoreRank(correct: number, total: number): ScoreRank {
  if (total === 0) {
    return {
      title: "Uninitiated",
      subtitle: "No claims examined yet.",
    };
  }
  const pct = (correct / total) * 100;

  if (pct === 100) {
    return {
      title: "Grand Archivist",
      subtitle: "Flawless discernment—not a single forgery slipped past your eye.",
    };
  }
  if (pct >= 85) {
    return {
      title: "Keeper of the Canon",
      subtitle: "Extraordinary intuition for authentic doctrine and subtle fiction.",
    };
  }
  if (pct >= 70) {
    return {
      title: "Scholar of Rites",
      subtitle: "Sharp judgment across world traditions and gilded fabrications.",
    };
  }
  if (pct >= 50) {
    return {
      title: "Wandering Seeker",
      subtitle: "A worthy trial—truth and invention proved nearly as strange as each other.",
    };
  }
  return {
    title: "Beguiled by Apocrypha",
    subtitle: "History is stranger than fiction, and clever fiction wears history's cloak well.",
  };
}
