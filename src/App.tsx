import { useEffect, useMemo, useState } from "react";
import { DEFAULT_STATEMENTS } from "./data/statements";
import { AnswerRecord, GamePhase, RoundMode, Statement } from "./types/game";
import { shuffleArray } from "./utils/shuffle";
import { logGuess, logCustomStatement } from "./utils/telemetry";
import { Header } from "./components/Header";
import { LandingView } from "./components/LandingView";
import { GameView } from "./components/GameView";
import { RecapView } from "./components/RecapView";
import { DeckCuratorModal } from "./components/DeckCuratorModal";
import { ContactModal } from "./components/ContactModal";
import { EnsureLanguageProvider } from "./i18n/LanguageProvider";

const DECK_STORAGE_KEY = "apocrypha_deck_v1";
const SESSION_STORAGE_KEY = "apocrypha_session_v1";
const CONTACT_EMAIL = "neutral@lvswgh.be";

interface PersistedSession {
  seenIds: string[];
  sessionAnswers: AnswerRecord[];
  roundNumber: number;
  bestStreak: number;
}

function isValidStatement(item: unknown): item is Statement {
  if (!item || typeof item !== "object") return false;
  const s = item as Partial<Statement>;
  return (
    typeof s.id === "string" &&
    s.id.length > 0 &&
    typeof s.text === "string" &&
    typeof s.isReal === "boolean" &&
    typeof s.source === "string" &&
    typeof s.eraOrRegion === "string" &&
    typeof s.originDetail === "string"
  );
}

function isValidAnswerRecord(item: unknown): item is AnswerRecord {
  if (!item || typeof item !== "object") return false;
  const r = item as Partial<AnswerRecord>;
  return (
    isValidStatement(r.statement) &&
    typeof r.guessedReal === "boolean" &&
    typeof r.isCorrect === "boolean" &&
    typeof r.roundNumber === "number"
  );
}

function loadDeck(): Statement[] {
  try {
    const raw = localStorage.getItem(DECK_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        // An explicitly emptied deck (via "Empty List") persists as []; honor
        // it instead of falling back to the defaults. First-time visitors
        // have no stored deck at all and still get the defaults below.
        return parsed.filter(isValidStatement);
      }
    }
  } catch {
    // fallback to default curated deck
  }
  return DEFAULT_STATEMENTS;
}

function loadSession(): PersistedSession {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.seenIds) && Array.isArray(parsed.sessionAnswers)) {
        return {
          seenIds: parsed.seenIds.filter((id: unknown): id is string => typeof id === "string"),
          sessionAnswers: parsed.sessionAnswers.filter(isValidAnswerRecord),
          roundNumber: typeof parsed.roundNumber === "number" ? parsed.roundNumber : 0,
          bestStreak: typeof parsed.bestStreak === "number" ? parsed.bestStreak : 0,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    seenIds: [],
    sessionAnswers: [],
    roundNumber: 0,
    bestStreak: 0,
  };
}

function AppContent() {
  const [statements, setStatements] = useState<Statement[]>(() => loadDeck());
  const initialSession = useMemo(() => loadSession(), []);

  const [phase, setPhase] = useState<GamePhase>("landing");
  const [seenIds, setSeenIds] = useState<string[]>(initialSession.seenIds);
  const [sessionAnswers, setSessionAnswers] = useState<AnswerRecord[]>(
    initialSession.sessionAnswers
  );
  const [roundNumber, setRoundNumber] = useState<number>(initialSession.roundNumber);
  const [bestStreak, setBestStreak] = useState<number>(initialSession.bestStreak);

  // Active round state
  const [roundStatements, setRoundStatements] = useState<Statement[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [currentAnswer, setCurrentAnswer] = useState<AnswerRecord | null>(null);
  const [roundAnswers, setRoundAnswers] = useState<AnswerRecord[]>([]);
  const [streak, setStreak] = useState<number>(0);

  // Modal state
  const [isCuratorOpen, setIsCuratorOpen] = useState<boolean>(false);
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);

  // Persist deck to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(statements));
    } catch {
      // ignore quota errors
    }
  }, [statements]);

  // Persist active session to sessionStorage
  useEffect(() => {
    try {
      const payload: PersistedSession = {
        seenIds,
        sessionAnswers,
        roundNumber,
        bestStreak,
      };
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [seenIds, sessionAnswers, roundNumber, bestStreak]);

  // Compute unseen statements dynamically (also cleans out deleted IDs safely)
  const seenIdSet = useMemo(() => new Set(seenIds), [seenIds]);
  const unseenStatements = useMemo(
    () => statements.filter((s) => !seenIdSet.has(s.id)),
    [statements, seenIdSet]
  );

  const sessionCorrectCount = useMemo(
    () => sessionAnswers.filter((a) => a.isCorrect).length,
    [sessionAnswers]
  );

  const roundScore = useMemo(
    () => roundAnswers.filter((a) => a.isCorrect).length,
    [roundAnswers]
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetSession = () => {
    setSeenIds([]);
    setSessionAnswers([]);
    setRoundAnswers([]);
    setRoundStatements([]);
    setCurrentIndex(0);
    setCurrentAnswer(null);
    setStreak(0);
    setBestStreak(0);
    setRoundNumber(0);
    setPhase("landing");
    scrollToTop();
  };

  const handleStartRound = (mode: RoundMode) => {
    let pool = unseenStatements;

    // If the entire pool has been exhausted, automatically start a fresh session
    if (pool.length === 0) {
      if (statements.length === 0) return;
      setSeenIds([]);
      setSessionAnswers([]);
      setBestStreak(0);
      setRoundNumber(1);
      pool = statements;
    } else {
      setRoundNumber((prev) => prev + 1);
    }

    const shuffled = shuffleArray(pool);
    const drawn = mode === "ten" ? shuffled.slice(0, Math.min(10, shuffled.length)) : shuffled;

    setRoundStatements(drawn);
    setCurrentIndex(0);
    setCurrentAnswer(null);
    setRoundAnswers([]);
    setStreak(0);
    setPhase("playing");
    scrollToTop();
  };

  const handleGuess = (guessedReal: boolean) => {
    if (currentAnswer !== null) return;
    const activeStatement = roundStatements[currentIndex];
    if (!activeStatement) return;

    const isCorrect = guessedReal === activeStatement.isReal;
    const record: AnswerRecord = {
      statement: activeStatement,
      guessedReal,
      isCorrect,
      roundNumber: roundNumber || 1,
    };

    setCurrentAnswer(record);
    setRoundAnswers((prev) => [...prev, record]);
    setSessionAnswers((prev) => [...prev, record]);
    setSeenIds((prev) => (prev.includes(activeStatement.id) ? prev : [...prev, activeStatement.id]));

    // Anonymous server-side tally: how often this statement fools players.
    logGuess({
      statementId: activeStatement.id,
      guessedReal,
      isCorrect,
      isReal: activeStatement.isReal,
      isCustom: activeStatement.isCustom ?? false,
      text: activeStatement.text,
    });

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((best) => Math.max(best, nextStreak));
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < roundStatements.length) {
      setCurrentIndex((prev) => prev + 1);
      setCurrentAnswer(null);
    } else {
      setPhase("recap");
      scrollToTop();
    }
  };

  const handleFinishEarly = () => {
    if (roundAnswers.length > 0) {
      setPhase("recap");
      scrollToTop();
    } else {
      setPhase("landing");
    }
  };

  const handleAddStatement = (newStatement: Statement) => {
    setStatements((prev) => [newStatement, ...prev]);
    // Curiosity log: keep a server-side copy of entries players create.
    logCustomStatement(newStatement);
  };

  const handleDeleteStatement = (id: string) => {
    if (statements.length <= 1) return;
    setStatements((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((s) => s.id !== id);
    });
    setSeenIds((prev) => prev.filter((seenId) => seenId !== id));
  };

  const handleClearDeck = () => {
    // Empty the whole deck so the player can build a game entirely from
    // their own statements (instead of deleting hundreds one by one).
    setStatements([]);
    setSeenIds([]);
    setSessionAnswers([]);
    setRoundAnswers([]);
    setRoundStatements([]);
    setCurrentIndex(0);
    setCurrentAnswer(null);
    setStreak(0);
    setRoundNumber(0);
    setBestStreak(0);
    setPhase("landing");
  };

  const handleRestoreDefaults = () => {
    // Restore the full *current* default set automatically, rather than a
    // hard-coded initial size. Any user-added custom statements still present
    // in the current set are preserved alongside the defaults.
    setStatements((prev) => {
      const defaultIds = new Set(DEFAULT_STATEMENTS.map((s) => s.id));
      const customs = prev.filter((s) => s.isCustom && !defaultIds.has(s.id));
      return [...customs, ...DEFAULT_STATEMENTS];
    });
    setSeenIds([]);
    setSessionAnswers([]);
    setRoundAnswers([]);
    setRoundStatements([]);
    setCurrentIndex(0);
    setCurrentAnswer(null);
    setStreak(0);
    setRoundNumber(0);
    setBestStreak(0);
    setPhase("landing");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0D] text-[#F5F0E6]">
      <Header
        phase={phase}
        unseenCount={unseenStatements.length}
        totalCount={statements.length}
        sessionAnswered={sessionAnswers.length}
        sessionCorrect={sessionCorrectCount}
        onGoHome={() => {
          setPhase("landing");
          scrollToTop();
        }}
        onOpenCurator={() => setIsCuratorOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        onResetSession={handleResetSession}
      />

      {phase === "landing" && (
        <LandingView
          totalCount={statements.length}
          unseenCount={unseenStatements.length}
          sessionAnswered={sessionAnswers.length}
          sessionCorrect={sessionCorrectCount}
          onStartRound={handleStartRound}
          onResetSession={handleResetSession}
          onViewSessionRecap={() => {
            setPhase("recap");
            scrollToTop();
          }}
          onOpenCurator={() => setIsCuratorOpen(true)}
        />
      )}

      {phase === "playing" && (
        <GameView
          roundStatements={roundStatements}
          currentIndex={currentIndex}
          currentAnswer={currentAnswer}
          roundScore={roundScore}
          streak={streak}
          answeredCount={roundAnswers.length}
          onGuess={handleGuess}
          onNext={handleNext}
          onFinishEarly={handleFinishEarly}
        />
      )}

      {phase === "recap" && (
        <RecapView
          lastRoundAnswers={roundAnswers}
          sessionAnswers={sessionAnswers}
          totalDeckCount={statements.length}
          unseenCount={unseenStatements.length}
          bestStreak={bestStreak}
          onStartRound={handleStartRound}
          onResetSession={handleResetSession}
        />
      )}

      <DeckCuratorModal
        isOpen={isCuratorOpen}
        statements={statements}
        defaultCount={DEFAULT_STATEMENTS.length}
        onClose={() => setIsCuratorOpen(false)}
        onAddStatement={handleAddStatement}
        onDeleteStatement={handleDeleteStatement}
        onRestoreDefaults={handleRestoreDefaults}
        onClearDeck={handleClearDeck}
      />

      <ContactModal
        isOpen={isContactOpen}
        email={CONTACT_EMAIL}
        onClose={() => setIsContactOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <EnsureLanguageProvider>
      <AppContent />
    </EnsureLanguageProvider>
  );
}

export default App;
