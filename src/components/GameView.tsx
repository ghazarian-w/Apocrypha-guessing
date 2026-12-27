import React, { useEffect } from "react";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Flame,
  Landmark,
  Feather,
  Flag,
} from "lucide-react";
import { Statement, AnswerRecord } from "../types/game";
import { getLocalizedStatement } from "../i18n";
import { useI18n } from "../i18n/LanguageProvider";
import { CardCorners, GoldDivider } from "./Ornaments";

interface GameViewProps {
  roundStatements: Statement[];
  currentIndex: number;
  currentAnswer: AnswerRecord | null;
  roundScore: number;
  streak: number;
  answeredCount: number;
  onGuess: (guessedReal: boolean) => void;
  onNext: () => void;
  onFinishEarly: () => void;
}

export const GameView: React.FC<GameViewProps> = ({
  roundStatements,
  currentIndex,
  currentAnswer,
  roundScore,
  streak,
  answeredCount,
  onGuess,
  onNext,
  onFinishEarly,
}) => {
  const { t, locale } = useI18n();
  const statement = roundStatements[currentIndex];
  const totalInRound = roundStatements.length;
  const isLast = currentIndex === totalInRound - 1;
  const hasAnswered = currentAnswer !== null;

  // Keyboard shortcuts for snappy play
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (!hasAnswered) {
        if (e.key === "1" || e.key.toLowerCase() === "r") {
          e.preventDefault();
          onGuess(true);
        } else if (e.key === "2" || e.key.toLowerCase() === "i") {
          e.preventDefault();
          onGuess(false);
        }
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasAnswered, onGuess, onNext]);

  if (!statement) return null;

  // Resolve localized content for the active language (falls back to English).
  const s = getLocalizedStatement(statement, locale);

  const progressPct = ((currentIndex + (hasAnswered ? 1 : 0)) / totalInRound) * 100;

  const cardAccent: "gold" | "emerald" | "crimson" = !hasAnswered
    ? "gold"
    : currentAnswer.isCorrect
    ? "emerald"
    : "crimson";

  const cardExtraClass = !hasAnswered
    ? ""
    : currentAnswer.isCorrect
    ? "manuscript-card-correct"
    : "manuscript-card-wrong";

  const getOptionStyle = (optionIsReal: boolean) => {
    if (!hasAnswered) {
      return "border-[#D4AF37]/30 bg-[#14141B] text-[#F5F0E6] hover:border-[#D4AF37] hover:bg-[#1B1B25] hover:shadow-[0_0_24px_-6px_rgba(212,175,55,0.28)]";
    }

    const wasChosen = currentAnswer.guessedReal === optionIsReal;
    const isActualTruth = statement.isReal === optionIsReal;

    if (wasChosen && currentAnswer.isCorrect) {
      return "border-emerald-400 bg-emerald-500/15 text-emerald-100 shadow-[0_0_24px_-6px_rgba(16,185,129,0.45)]";
    }
    if (wasChosen && !currentAnswer.isCorrect) {
      return "border-rose-500 bg-rose-500/15 text-rose-100 shadow-[0_0_24px_-6px_rgba(225,29,72,0.45)]";
    }
    if (!wasChosen && isActualTruth) {
      return "border-emerald-400/60 bg-emerald-500/8 text-emerald-200/90";
    }
    return "border-white/8 bg-[#111116] text-[#6E6A63] opacity-55";
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-65px)] max-w-3xl flex-col justify-center px-4 py-8 sm:px-6 sm:py-10">
      {/* Round Progress HUD */}
      <div className="mb-5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-display uppercase tracking-[0.2em] text-[#D4AF37]">
              {t("game.claimOf", { current: currentIndex + 1, total: totalInRound })}
            </span>

            {streak >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#F1D37B]">
                <Flame className="h-3 w-3 text-[#D4AF37]" />
                {t("game.streak", { count: streak })}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[#9D978C]">
              {t("game.roundScore")}{" "}
              <strong className="tabular-nums text-[#F5F0E6]">
                {roundScore} / {answeredCount}
              </strong>
            </span>

            {totalInRound > 10 && answeredCount > 0 && !isLast && (
              <button
                type="button"
                onClick={onFinishEarly}
                className="inline-flex items-center gap-1 rounded-md border border-[#D4AF37]/20 px-2 py-0.5 text-[11px] text-[#9D978C] transition hover:border-[#D4AF37]/50 hover:text-[#F1D37B]"
                title={t("game.endEarlyTitle")}
              >
                <Flag className="h-3 w-3" />
                {t("game.endEarly")}
              </button>
            )}
          </div>
        </div>

        {/* Hairline Gold Progress Bar */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-[#1C1C24]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#9E7F28] via-[#D4AF37] to-[#F7E39C] transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Manuscript Statement Card */}
      <section
        key={statement.id}
        className={`manuscript-card animate-fade-up relative rounded-2xl px-6 py-8 transition-shadow duration-300 sm:px-11 sm:py-11 ${cardExtraClass}`}
      >
        <CardCorners accent={cardAccent} />

        {/* Subtle Roman/Seal Eyebrow */}
        <div className="mb-4 flex items-center justify-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#D4AF37]/80">
            {t("game.examine")}
          </span>
        </div>

        {/* Statement Text */}
        <blockquote className="relative text-center">
          <span
            className="font-serif-quote pointer-events-none block text-4xl leading-none text-[#D4AF37]/30 select-none"
            aria-hidden="true"
          >
            “
          </span>
          <p className="font-serif-quote -mt-2 text-2xl leading-snug font-medium text-[#F5F0E6] sm:text-[1.85rem] sm:leading-[1.38]">
            {s.text}
          </p>
        </blockquote>

        <GoldDivider className="mx-auto my-7 max-w-[180px]" />

        {/* Binary Choice Buttons */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={hasAnswered}
            onClick={() => onGuess(true)}
            className={`group relative flex items-center justify-between rounded-xl border px-5 py-4 text-start transition-all duration-200 disabled:cursor-default ${getOptionStyle(
              true
            )}`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  hasAnswered && statement.isReal
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                    : hasAnswered && currentAnswer.guessedReal && !currentAnswer.isCorrect
                    ? "border-rose-400/50 bg-rose-500/20 text-rose-300"
                    : "border-[#D4AF37]/25 bg-[#0D0D12] text-[#D4AF37] group-hover:border-[#D4AF37]/60"
                }`}
              >
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display block text-sm font-semibold tracking-[0.12em]">
                  {t("game.realReligionLabel")}
                </span>
                <span className="text-xs text-[#9D978C]">{t("game.realReligionSub")}</span>
              </div>
            </div>

            {hasAnswered ? (
              statement.isReal ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              ) : currentAnswer.guessedReal ? (
                <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
              ) : null
            ) : (
              <kbd className="hidden rounded border border-[#D4AF37]/25 bg-[#0B0B0F] px-2 py-0.5 text-[11px] font-medium text-[#9D978C] sm:inline-block">
                1
              </kbd>
            )}
          </button>

          <button
            type="button"
            disabled={hasAnswered}
            onClick={() => onGuess(false)}
            className={`group relative flex items-center justify-between rounded-xl border px-5 py-4 text-start transition-all duration-200 disabled:cursor-default ${getOptionStyle(
              false
            )}`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  hasAnswered && !statement.isReal
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                    : hasAnswered && !currentAnswer.guessedReal && !currentAnswer.isCorrect
                    ? "border-rose-400/50 bg-rose-500/20 text-rose-300"
                    : "border-[#D4AF37]/25 bg-[#0D0D12] text-[#D4AF37] group-hover:border-[#D4AF37]/60"
                }`}
              >
                <Feather className="h-5 w-5" />
              </div>
              <div>
                <span className="font-display block text-sm font-semibold tracking-[0.12em]">
                  {t("game.inventedLabel")}
                </span>
                <span className="text-xs text-[#9D978C]">{t("game.inventedSub")}</span>
              </div>
            </div>

            {hasAnswered ? (
              !statement.isReal ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              ) : !currentAnswer.guessedReal ? (
                <XCircle className="h-5 w-5 shrink-0 text-rose-400" />
              ) : null
            ) : (
              <kbd className="hidden rounded border border-[#D4AF37]/25 bg-[#0B0B0F] px-2 py-0.5 text-[11px] font-medium text-[#9D978C] sm:inline-block">
                2
              </kbd>
            )}
          </button>
        </div>

        {/* Immediate Verdict & Origin Reveal Panel */}
        {hasAnswered && (
          <div
            className={`animate-reveal mt-6 rounded-xl border p-5 ${
              currentAnswer.isCorrect
                ? "border-emerald-500/35 bg-emerald-950/25"
                : "border-rose-500/35 bg-rose-950/25"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {currentAnswer.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 text-rose-400" />
                )}
                <span
                  className={`font-display text-sm font-semibold tracking-[0.14em] uppercase ${
                    currentAnswer.isCorrect ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {currentAnswer.isCorrect ? t("common.correct") : t("common.incorrect")} —{" "}
                  {statement.isReal ? t("game.verdictReal") : t("game.verdictInvented")}
                </span>
              </div>

              <span className="rounded-full border border-[#D4AF37]/30 bg-[#0D0D12]/80 px-3 py-0.5 text-xs font-medium text-[#F1D37B]">
                {s.source}
              </span>
            </div>

            <p className="mt-1.5 text-[11px] uppercase tracking-[0.16em] text-[#9D978C]">
              {s.eraOrRegion}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[#E3DDD1]">
              {s.originDetail}
            </p>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onNext}
                className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold tracking-wide"
              >
                <span>{isLast ? t("game.viewRecap") : t("game.nextStatement")}</span>
                <ArrowRight className="rtl-flip h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Subtle Desktop Shortcut Hint */}
      <p className="mt-4 hidden text-center text-xs text-[#6E6A63] sm:block">
        {!hasAnswered
          ? t("game.shortcutGuess")
          : t("game.shortcutContinue")}
      </p>
    </main>
  );
};
