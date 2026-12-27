import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Layers,
  RotateCcw,
  Award,
  Landmark,
  Feather,
  Trophy,
} from "lucide-react";
import { AnswerRecord, RoundMode } from "../types/game";
import { getScoreRank } from "../utils/shuffle";
import { getLocalizedStatement } from "../i18n";
import { useI18n } from "../i18n/LanguageProvider";
import { CardCorners, GoldDivider } from "./Ornaments";

interface RecapViewProps {
  lastRoundAnswers: AnswerRecord[];
  sessionAnswers: AnswerRecord[];
  totalDeckCount: number;
  unseenCount: number;
  bestStreak: number;
  onStartRound: (mode: RoundMode) => void;
  onResetSession: () => void;
}

type RecapScope = "round" | "session";
type RecapFilter = "all" | "missed" | "real" | "invented";

export const RecapView: React.FC<RecapViewProps> = ({
  lastRoundAnswers,
  sessionAnswers,
  totalDeckCount,
  unseenCount,
  bestStreak,
  onStartRound,
  onResetSession,
}) => {
  const { t, locale } = useI18n();
  const hasMultipleRounds = sessionAnswers.length > lastRoundAnswers.length && lastRoundAnswers.length > 0;
  const [scope, setScope] = useState<RecapScope>(lastRoundAnswers.length > 0 ? "round" : "session");
  const [filter, setFilter] = useState<RecapFilter>("all");

  const activeAnswers = scope === "round" && lastRoundAnswers.length > 0 ? lastRoundAnswers : sessionAnswers;

  const stats = useMemo(() => {
    const total = activeAnswers.length;
    const correct = activeAnswers.filter((a) => a.isCorrect).length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    const realItems = activeAnswers.filter((a) => a.statement.isReal);
    const realCorrect = realItems.filter((a) => a.isCorrect).length;

    const inventedItems = activeAnswers.filter((a) => !a.statement.isReal);
    const inventedCorrect = inventedItems.filter((a) => a.isCorrect).length;

    const missedCount = total - correct;

    return {
      total,
      correct,
      pct,
      realTotal: realItems.length,
      realCorrect,
      inventedTotal: inventedItems.length,
      inventedCorrect,
      missedCount,
    };
  }, [activeAnswers]);

  const filteredAnswers = useMemo(() => {
    switch (filter) {
      case "missed":
        return activeAnswers.filter((a) => !a.isCorrect);
      case "real":
        return activeAnswers.filter((a) => a.statement.isReal);
      case "invented":
        return activeAnswers.filter((a) => !a.statement.isReal);
      default:
        return activeAnswers;
    }
  }, [activeAnswers, filter]);

  const rankId = getScoreRank(stats.correct, stats.total);
  const nextDrawCount = Math.min(10, unseenCount);
  const allDone = unseenCount === 0 && totalDeckCount > 0;

  const sessionCorrectTotal = sessionAnswers.filter((a) => a.isCorrect).length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Score Summary Plaque */}
      <section className="manuscript-card animate-fade-up relative rounded-2xl px-6 py-9 text-center sm:px-11 sm:py-11">
        <CardCorners accent="gold" />

        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#F1D37B]">
          {allDone ? <Trophy className="h-3.5 w-3.5" /> : <Award className="h-3.5 w-3.5" />}
          <span>
            {allDone
              ? t("recap.fullArchive")
              : scope === "round"
              ? t("recap.roundComplete")
              : t("recap.sessionArchive")}
          </span>
        </div>

        {/* Scope switcher when multiple rounds have been played */}
        {hasMultipleRounds && (
          <div className="mt-5 flex justify-center">
            <div className="inline-flex rounded-full border border-[#D4AF37]/25 bg-[#0D0D12] p-1 text-xs">
              <button
                type="button"
                onClick={() => setScope("round")}
                className={`rounded-full px-4 py-1.5 font-medium transition ${
                  scope === "round"
                    ? "bg-[#D4AF37] text-[#0A0A0D]"
                    : "text-[#9D978C] hover:text-[#F5F0E6]"
                }`}
              >
                {t("recap.thisRound", { count: lastRoundAnswers.length })}
              </button>
              <button
                type="button"
                onClick={() => setScope("session")}
                className={`rounded-full px-4 py-1.5 font-medium transition ${
                  scope === "session"
                    ? "bg-[#D4AF37] text-[#0A0A0D]"
                    : "text-[#9D978C] hover:text-[#F5F0E6]"
                }`}
              >
                {t("recap.entireSession", { count: sessionAnswers.length })}
              </button>
            </div>
          </div>
        )}

        {/* Big Score */}
        <div className="mt-6 flex flex-col items-center">
          <div className="font-display text-gold-gradient text-5xl font-bold tracking-wider tabular-nums sm:text-6xl">
            {stats.correct}
            <span className="text-3xl font-normal text-[#9D978C] sm:text-4xl">
              {" "}
              / {stats.total}
            </span>
          </div>
          <p className="mt-1.5 text-sm font-medium tracking-[0.18em] text-[#D4AF37] uppercase">
            {t("recap.accuracy", { pct: stats.pct })}
          </p>
          <h2 className="font-serif-quote mt-3 text-3xl font-semibold text-[#F5F0E6]">
            {t(`ranks.${rankId}.title`)}
          </h2>
          <p className="mt-1.5 max-w-lg text-sm text-[#ACA599]">
            {t(`ranks.${rankId}.subtitle`)}
          </p>
        </div>

        {/* Stat Breakdown Tiles */}
        <div className="mx-auto mt-7 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[#D4AF37]/18 bg-[#0E0E13] px-4 py-3.5">
            <div className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#9D978C]">
              <Landmark className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{t("recap.realReligions")}</span>
            </div>
            <p className="mt-1.5 text-lg font-semibold tabular-nums text-[#F5F0E6]">
              {stats.realCorrect} <span className="text-sm text-[#9D978C]">/ {stats.realTotal}</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/18 bg-[#0E0E13] px-4 py-3.5">
            <div className="flex items-center justify-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#9D978C]">
              <Feather className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{t("recap.inventionsCaught")}</span>
            </div>
            <p className="mt-1.5 text-lg font-semibold tabular-nums text-[#F5F0E6]">
              {stats.inventedCorrect}{" "}
              <span className="text-sm text-[#9D978C]">/ {stats.inventedTotal}</span>
            </p>
          </div>

          <div className="rounded-xl border border-[#D4AF37]/18 bg-[#0E0E13] px-4 py-3.5">
            <div className="text-xs uppercase tracking-[0.14em] text-[#9D978C]">
              {hasMultipleRounds ? t("recap.sessionTotal") : t("recap.bestStreak")}
            </div>
            <p className="mt-1.5 text-lg font-semibold tabular-nums text-[#F1D37B]">
              {hasMultipleRounds ? (
                <>
                  {sessionCorrectTotal}{" "}
                  <span className="text-sm text-[#9D978C]">/ {sessionAnswers.length}</span>
                </>
              ) : (
                t("recap.inARow", { count: bestStreak })
              )}
            </p>
          </div>
        </div>

        <GoldDivider className="mx-auto my-7 max-w-sm" />

        {/* Session Continuation / Try Again Buttons */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          {allDone ? (
            <button
              type="button"
              onClick={() => onStartRound("ten")}
              className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold tracking-wide sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t("recap.resetSessionFresh")}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onStartRound("ten")}
                className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold tracking-wide sm:w-auto"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {nextDrawCount === 10
                    ? t("recap.tryAgain")
                    : t("recap.finishLast", { count: nextDrawCount })}
                </span>
              </button>

              {unseenCount > 10 && (
                <button
                  type="button"
                  onClick={() => onStartRound("all")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#15151C] px-6 py-3.5 text-sm font-semibold text-[#F1D37B] transition hover:border-[#D4AF37] hover:bg-[#1D1D28] sm:w-auto"
                >
                  <Layers className="h-4 w-4" />
                  <span>{t("recap.playAllRemaining", { count: unseenCount })}</span>
                </button>
              )}
            </>
          )}

          {!allDone && (
            <button
              type="button"
              onClick={onResetSession}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-transparent px-4 py-3.5 text-xs font-medium text-[#9D978C] transition hover:border-[#D4AF37]/40 hover:text-[#F5F0E6] sm:w-auto"
              title={t("recap.resetPoolTitle")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("recap.resetPool")}</span>
            </button>
          )}
        </div>

        {!allDone && (
          <p className="mt-3.5 text-xs text-[#9D978C]">
            {unseenCount === 1
              ? t("recap.unseenRemainOne", { count: unseenCount })
              : t("recap.unseenRemainMany", { count: unseenCount })}
          </p>
        )}
      </section>

      {/* Claim-by-Claim Origin Recap */}
      <section className="mt-10">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
              {t("recap.originCodex")}
            </p>
            <h3 className="font-serif-quote mt-1 text-2xl font-semibold text-[#F5F0E6] sm:text-3xl">
              {t("recap.whereFrom")}
            </h3>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: t("recap.filterAll", { count: stats.total }) },
                { id: "missed", label: t("recap.filterMissed", { count: stats.missedCount }) },
                { id: "real", label: t("recap.filterReal", { count: stats.realTotal }) },
                { id: "invented", label: t("recap.filterInvented", { count: stats.inventedTotal }) },
              ] as { id: RecapFilter; label: string }[]
            ).map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => setFilter(pill.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  filter === pill.id
                    ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#F7E39C]"
                    : "border-white/10 bg-[#131319] text-[#9D978C] hover:border-[#D4AF37]/40 hover:text-[#F5F0E6]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {filteredAnswers.length === 0 ? (
          <div className="rounded-2xl border border-[#D4AF37]/15 bg-[#121217] p-8 text-center text-sm text-[#9D978C]">
            {filter === "missed"
              ? t("recap.noMissed")
              : t("recap.noFilterMatch")}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAnswers.map((record, idx) => {
              const { statement, guessedReal, isCorrect } = record;
              const s = getLocalizedStatement(statement, locale);
              return (
                <article
                  key={`${statement.id}-${idx}`}
                  className={`relative overflow-hidden rounded-2xl border bg-[#121217] p-5 transition sm:p-6 ${
                    isCorrect
                      ? "border-emerald-500/25 hover:border-emerald-500/45"
                      : "border-rose-500/25 hover:border-rose-500/45"
                  }`}
                >
                  {/* Colored edge accent bar (logical inset so it flips with RTL) */}
                  <span
                    className={`absolute top-0 bottom-0 start-0 w-1 ${
                      isCorrect ? "bg-emerald-400" : "bg-rose-500"
                    }`}
                    aria-hidden="true"
                  />

                  <div className="ps-2">
                    {/* Top Verdict Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isCorrect
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {isCorrect ? t("common.correct") : t("common.missed")}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            statement.isReal
                              ? "border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#F1D37B]"
                              : "border-white/15 bg-white/5 text-[#D5CFC4]"
                          }`}
                        >
                          {statement.isReal ? (
                            <Landmark className="h-3 w-3" />
                          ) : (
                            <Feather className="h-3 w-3" />
                          )}
                          {statement.isReal ? t("common.realReligion") : t("common.invented")}
                        </span>
                      </div>

                      <span className="text-xs text-[#9D978C]">
                        {t("common.youGuessed")}{" "}
                        <strong className={isCorrect ? "text-emerald-300" : "text-rose-300"}>
                          {guessedReal ? t("common.realReligion") : t("common.invented")}
                        </strong>
                      </span>
                    </div>

                    {/* Statement Text */}
                    <p className="font-serif-quote mt-3.5 text-xl leading-snug text-[#F5F0E6] sm:text-[1.35rem]">
                      “{s.text}”
                    </p>

                    {/* Origin Explanation Box */}
                    <div className="mt-4 rounded-xl border border-[#D4AF37]/15 bg-[#0C0C10] p-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-display text-xs font-semibold tracking-[0.14em] text-[#F1D37B] uppercase">
                          {t("recap.origin", { source: s.source })}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.14em] text-[#8A847A]">
                          {s.eraOrRegion}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#CFC8BC]">
                        {s.originDetail}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
