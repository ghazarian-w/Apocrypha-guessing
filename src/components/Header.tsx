import React from "react";
import { ScrollText, RotateCcw, Mail } from "lucide-react";
import { CrestEmblem } from "./Ornaments";
import { GamePhase } from "../types/game";

interface HeaderProps {
  phase: GamePhase;
  unseenCount: number;
  totalCount: number;
  sessionAnswered: number;
  sessionCorrect: number;
  onGoHome: () => void;
  onOpenCurator: () => void;
  onResetSession: () => void;
  onOpenContact: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  phase,
  unseenCount,
  totalCount,
  sessionAnswered,
  sessionCorrect,
  onGoHome,
  onOpenCurator,
  onResetSession,
  onOpenContact,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-[#D4AF37]/15 bg-[#0A0A0D]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
          title="Return to Title"
        >
          <CrestEmblem className="h-8 w-8 transition-transform duration-300 group-hover:rotate-45" />
          <div>
            <span className="font-display block text-sm font-semibold tracking-[0.22em] text-[#F5F0E6] sm:text-base">
              APOCRYPHA
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.2em] text-[#9D978C] sm:block">
              Canon or Invention
            </span>
          </div>
        </button>

        {/* Session Status & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {sessionAnswered > 0 && (
            <div className="hidden items-center gap-1.5 rounded-full border border-[#D4AF37]/20 bg-[#14141A] px-3 py-1.5 text-xs text-[#9D978C] md:flex">
              <span>Session:</span>
              <span className="font-semibold text-[#F1D37B]">
                {sessionCorrect}/{sessionAnswered}
              </span>
            </div>
          )}

          <div
            className="flex items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#14141A] px-3 py-1.5 text-xs"
            title="Statements remaining unseen in your current session"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                unseenCount > 0 ? "bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" : "bg-emerald-400"
              }`}
            />
            <span className="text-[#9D978C]">Pool:</span>
            <span className="font-semibold tabular-nums text-[#F5F0E6]">
              {unseenCount}
              <span className="text-[#9D978C]">/{totalCount}</span>
            </span>
          </div>

          {sessionAnswered > 0 && phase !== "playing" && (
            <button
              type="button"
              onClick={onResetSession}
              className="flex items-center gap-1.5 rounded-full border border-[#D4AF37]/20 bg-transparent px-2.5 py-1.5 text-xs text-[#9D978C] transition hover:border-[#D4AF37]/50 hover:text-[#F1D37B]"
              title="Reset seen statements for a fresh session"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenContact}
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#16161D] px-3 py-1.5 text-xs font-medium text-[#E8C96D] transition hover:border-[#D4AF37]/70 hover:bg-[#1E1E28]"
            title="Send feedback by email"
          >
            <Mail className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Feedback</span>
          </button>

          <button
            type="button"
            onClick={onOpenCurator}
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#16161D] px-3 py-1.5 text-xs font-medium text-[#E8C96D] transition hover:border-[#D4AF37]/70 hover:bg-[#1E1E28]"
            title="View or add your own statements to the deck"
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">My List</span>
          </button>
        </div>
      </div>
    </header>
  );
};
