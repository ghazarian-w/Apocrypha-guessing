import React from "react";
import { ScrollText, RotateCcw, Mail, Globe, ChevronDown } from "lucide-react";
import { CrestEmblem } from "./Ornaments";
import { GamePhase } from "../types/game";
import { useI18n } from "../i18n/LanguageProvider";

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
  const { t, locale, setLocale, locales } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-[#D4AF37]/15 bg-[#0A0A0D]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={onGoHome}
          className="group flex items-center gap-2.5 text-start focus:outline-none"
          title={t("header.homeTitle")}
        >
          <CrestEmblem className="h-8 w-8 transition-transform duration-300 group-hover:rotate-45" />
          <div>
            <span className="font-display block text-sm font-semibold tracking-[0.22em] text-[#F5F0E6] sm:text-base">
              APOCRYPHA
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.2em] text-[#9D978C] sm:block">
              {t("header.subtitle")}
            </span>
          </div>
        </button>

        {/* Session Status & Controls */}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          {sessionAnswered > 0 && (
            <div className="hidden items-center gap-1.5 rounded-full border border-[#D4AF37]/20 bg-[#14141A] px-3 py-1.5 text-xs text-[#9D978C] md:flex">
              <span>{t("header.sessionLabel")}</span>
              <span className="font-semibold text-[#F1D37B]">
                {sessionCorrect}/{sessionAnswered}
              </span>
            </div>
          )}

          <div
            className="flex items-center gap-2 rounded-full border border-[#D4AF37]/25 bg-[#14141A] px-3 py-1.5 text-xs"
            title={t("header.remainingTitle")}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                unseenCount > 0 ? "bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" : "bg-emerald-400"
              }`}
            />
            <span className="text-[#9D978C]">{t("header.poolLabel")}</span>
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
              title={t("header.resetTitle")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("header.reset")}</span>
            </button>
          )}

          {/* Language switcher */}
          <div className="relative" title={t("header.language")}>
            <Globe className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9D978C]" />
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              aria-label={t("header.language")}
              className="cursor-pointer appearance-none rounded-full border border-[#D4AF37]/25 bg-[#14141A] py-1.5 pe-7 ps-8 text-xs text-[#F5F0E6] transition hover:border-[#D4AF37]/60 focus:border-[#D4AF37] focus:outline-none"
            >
              {locales.map((l) => (
                <option
                  key={l.code}
                  value={l.code}
                  className="bg-[#14141A] text-[#F5F0E6]"
                >
                  {l.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[#9D978C]" />
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#16161D] px-3 py-1.5 text-xs font-medium text-[#E8C96D] transition hover:border-[#D4AF37]/70 hover:bg-[#1E1E28]"
            title={t("header.feedbackTitle")}
          >
            <Mail className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("header.feedback")}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCurator}
            className="flex items-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#16161D] px-3 py-1.5 text-xs font-medium text-[#E8C96D] transition hover:border-[#D4AF37]/70 hover:bg-[#1E1E28]"
            title={t("header.myListTitle")}
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("header.myList")}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
