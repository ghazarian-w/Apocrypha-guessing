import React from "react";
import { Sparkles, Layers, RotateCcw, BookOpenCheck, ShieldCheck } from "lucide-react";
import { CrestEmblem, GoldDivider, CardCorners } from "./Ornaments";
import { RoundMode } from "../types/game";

interface LandingViewProps {
  totalCount: number;
  unseenCount: number;
  sessionAnswered: number;
  sessionCorrect: number;
  onStartRound: (mode: RoundMode) => void;
  onResetSession: () => void;
  onViewSessionRecap: () => void;
  onOpenCurator: () => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  totalCount,
  unseenCount,
  sessionAnswered,
  sessionCorrect,
  onStartRound,
  onResetSession,
  onViewSessionRecap,
  onOpenCurator,
}) => {
  const nextDrawCount = Math.min(10, unseenCount);
  const allExhausted = unseenCount === 0 && totalCount > 0;
  const seenCount = totalCount - unseenCount;
  const progressPct = totalCount > 0 ? Math.round((seenCount / totalCount) * 100) : 0;

  return (
    <main className="mx-auto flex min-h-[calc(100vh-65px)] max-w-3xl flex-col items-center justify-center px-4 py-12 sm:px-6">
      <div className="manuscript-card animate-fade-up relative w-full rounded-2xl px-6 py-10 text-center sm:px-12 sm:py-14">
        <CardCorners accent="gold" />

        {/* Crest & Title */}
        <div className="flex flex-col items-center">
          <CrestEmblem className="mb-5 h-16 w-16 drop-shadow-[0_0_24px_rgba(212,175,55,0.28)]" />
          <p className="font-display text-xs font-medium uppercase tracking-[0.35em] text-[#D4AF37]">
            A Game of Sacred Truth &amp; Fabrication
          </p>
          <h1 className="font-display text-gold-gradient mt-3 text-4xl font-semibold tracking-[0.16em] sm:text-5xl">
            APOCRYPHA
          </h1>
          <p className="font-serif-quote mt-3 text-xl italic text-[#E7DFCE] sm:text-2xl">
            Real Religion — or Pure Invention?
          </p>
        </div>

        <GoldDivider className="mx-auto my-7 max-w-xs" />

        {/* Concise premise */}
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#ACA599] sm:text-base">
          You will be shown mysterious tenets, rituals, and beliefs. Decide which belong to real
          world religions and which were invented out of thin air. Statements are drawn at random
          and <span className="text-[#F5F0E6]">never repeat</span> during your session.
        </p>

        {/* Session Progress Indicator (shown once player has seen at least 1 statement) */}
        {sessionAnswered > 0 && (
          <div className="mx-auto mt-7 max-w-md rounded-xl border border-[#D4AF37]/20 bg-[#0E0E13]/90 p-4 text-left">
            <div className="flex items-center justify-between text-xs">
              <span className="font-display uppercase tracking-[0.18em] text-[#D4AF37]">
                Active Session Archive
              </span>
              <span className="tabular-nums text-[#9D978C]">
                {seenCount} of {totalCount} examined
              </span>
            </div>

            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1F1F28]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#9E7F28] via-[#D4AF37] to-[#F1D37B] transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#9D978C]">
                Current Score:{" "}
                <strong className="text-[#F5F0E6]">
                  {sessionCorrect} / {sessionAnswered}
                </strong>{" "}
                ({Math.round((sessionCorrect / sessionAnswered) * 100)}%)
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onResetSession}
                  className="text-[#9D978C] transition hover:text-[#F5F0E6]"
                >
                  Reset Pool
                </button>
                <button
                  type="button"
                  onClick={onViewSessionRecap}
                  className="font-medium text-[#E8C96D] underline decoration-[#D4AF37]/40 underline-offset-4 transition hover:text-[#F7E39C]"
                >
                  View Session Recap →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode Selection Buttons */}
        <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row sm:justify-center">
          {allExhausted ? (
            <>
              <button
                type="button"
                onClick={() => onStartRound("ten")}
                className="btn-gold flex flex-1 items-center justify-center gap-2.5 rounded-xl px-6 py-4 text-sm font-semibold tracking-wide"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reshuffle &amp; Play 10</span>
              </button>
              {totalCount > 10 && (
                <button
                  type="button"
                  onClick={() => onStartRound("all")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#15151C] px-6 py-4 text-sm font-semibold tracking-wide text-[#F1D37B] transition duration-200 hover:border-[#D4AF37] hover:bg-[#1C1C26]"
                >
                  <Layers className="h-4 w-4" />
                  <span>Full List ({totalCount})</span>
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onStartRound("ten")}
                disabled={totalCount === 0}
                className="btn-gold flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-semibold tracking-wide disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {nextDrawCount === 10
                    ? sessionAnswered > 0
                      ? "Draw Next 10"
                      : "Play 10 Statements"
                    : `Play Remaining ${nextDrawCount}`}
                </span>
              </button>

              {unseenCount > 10 && (
                <button
                  type="button"
                  onClick={() => onStartRound("all")}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#15151C] px-6 py-4 text-sm font-semibold tracking-wide text-[#F1D37B] transition duration-200 hover:border-[#D4AF37] hover:bg-[#1C1C26]"
                >
                  <Layers className="h-4 w-4" />
                  <span>
                    {sessionAnswered > 0
                      ? `All Remaining (${unseenCount})`
                      : `Full List (${unseenCount})`}
                  </span>
                </button>
              )}
            </>
          )}
        </div>

        {/* Exhausted notice / Reset option */}
        {allExhausted && (
          <p className="mt-4 text-xs text-emerald-400/90">
            You have examined every statement in the archive this session!
          </p>
        )}

        {/* Feature highlights */}
        <div className="mt-9 grid grid-cols-1 gap-3 border-t border-[#D4AF37]/15 pt-7 text-xs text-[#9D978C] sm:grid-cols-3">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4AF37]/80" />
            <span>No repeats per session</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <BookOpenCheck className="h-4 w-4 shrink-0 text-[#D4AF37]/80" />
            <span>Full origin recap at end</span>
          </div>
          <button
            type="button"
            onClick={onOpenCurator}
            className="flex items-center justify-center gap-1.5 text-[#D4AF37]/90 transition hover:text-[#F7E39C]"
          >
            <span>✦ Customize your own list</span>
          </button>
        </div>
      </div>
    </main>
  );
};
