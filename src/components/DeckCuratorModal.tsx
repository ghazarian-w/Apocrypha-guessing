import React, { useState } from "react";
import { X, Plus, Trash2, Eye, EyeOff, RotateCcw, Landmark, Feather, Eraser } from "lucide-react";
import { Statement } from "../types/game";
import { getLocalizedStatement } from "../i18n";
import { useI18n } from "../i18n/LanguageProvider";

interface DeckCuratorModalProps {
  isOpen: boolean;
  statements: Statement[];
  defaultCount: number;
  onClose: () => void;
  onAddStatement: (statement: Statement) => void;
  onDeleteStatement: (id: string) => void;
  onRestoreDefaults: () => void;
  onClearDeck: () => void;
}

export const DeckCuratorModal: React.FC<DeckCuratorModalProps> = ({
  isOpen,
  statements,
  defaultCount,
  onClose,
  onAddStatement,
  onDeleteStatement,
  onRestoreDefaults,
  onClearDeck,
}) => {
  const { t, locale } = useI18n();
  const [tab, setTab] = useState<"add" | "list">("add");
  const [text, setText] = useState("");
  const [isReal, setIsReal] = useState<boolean>(false);
  const [source, setSource] = useState("");
  const [eraOrRegion, setEraOrRegion] = useState("");
  const [originDetail, setOriginDetail] = useState("");
  const [showSpoilers, setShowSpoilers] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [confirmingEmpty, setConfirmingEmpty] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmingEmpty(false);
    onClose();
  };

  const handleEmptyDeck = () => {
    setConfirmingEmpty(false);
    onClearDeck();
  };

  const realCount = statements.filter((s) => s.isReal).length;
  const inventedCount = statements.length - realCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const newStatement: Statement = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      text: trimmedText,
      isReal,
      source:
        source.trim() ||
        (isReal ? t("curator.defaultRealSource") : t("curator.defaultInventedSource")),
      eraOrRegion:
        eraOrRegion.trim() ||
        (isReal ? t("curator.defaultRealEra") : t("curator.defaultInventedEra")),
      originDetail:
        originDetail.trim() ||
        (isReal ? t("curator.defaultRealDetail") : t("curator.defaultInventedDetail")),
      isCustom: true,
    };

    onAddStatement(newStatement);
    setText("");
    setSource("");
    setEraOrRegion("");
    setOriginDetail("");
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="curator-title"
    >
      <div className="manuscript-card animate-fade-up relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-6 py-4">
          <div>
            <h2
              id="curator-title"
              className="font-display text-base font-semibold tracking-[0.18em] text-[#F1D37B] uppercase"
            >
              {t("curator.title")}
            </h2>
            <p className="mt-0.5 text-xs text-[#9D978C]">
              {t("curator.counts", {
                total: statements.length,
                real: realCount,
                invented: inventedCount,
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1.5 text-[#9D978C] transition hover:bg-white/5 hover:text-[#F5F0E6]"
            aria-label={t("contact.close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#D4AF37]/15 bg-[#0D0D12] px-6 pt-3">
          <button
            type="button"
            onClick={() => setTab("add")}
            className={`border-b-2 px-4 pb-2.5 text-xs font-semibold tracking-wider uppercase transition ${
              tab === "add"
                ? "border-[#D4AF37] text-[#F1D37B]"
                : "border-transparent text-[#9D978C] hover:text-[#F5F0E6]"
            }`}
          >
            {t("curator.addTab")}
          </button>
          <button
            type="button"
            onClick={() => setTab("list")}
            className={`border-b-2 px-4 pb-2.5 text-xs font-semibold tracking-wider uppercase transition ${
              tab === "list"
                ? "border-[#D4AF37] text-[#F1D37B]"
                : "border-transparent text-[#9D978C] hover:text-[#F5F0E6]"
            }`}
          >
            {t("curator.allTab", { count: statements.length })}
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === "add" ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#D4AF37]">
                  {t("curator.claimLabel")}
                </label>
                <textarea
                  required
                  rows={3}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={t("curator.claimPlaceholder")}
                  className="w-full rounded-xl border border-[#D4AF37]/25 bg-[#0C0C10] px-4 py-3 text-sm text-[#F5F0E6] placeholder-[#6A655D] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#D4AF37]">
                  {t("curator.verdictLabel")}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsReal(true)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold uppercase tracking-wider transition ${
                      isReal
                        ? "border-emerald-400 bg-emerald-500/15 text-emerald-200"
                        : "border-white/10 bg-[#0C0C10] text-[#9D978C] hover:border-[#D4AF37]/40"
                    }`}
                  >
                    <Landmark className="h-4 w-4" />
                    {t("common.realReligion")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsReal(false)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold uppercase tracking-wider transition ${
                      !isReal
                        ? "border-[#D4AF37] bg-[#D4AF37]/15 text-[#F7E39C]"
                        : "border-white/10 bg-[#0C0C10] text-[#9D978C] hover:border-[#D4AF37]/40"
                    }`}
                  >
                    <Feather className="h-4 w-4" />
                    {t("common.invented")}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#9D978C]">
                    {isReal ? t("curator.religionTradition") : t("curator.labelOptional")}
                  </label>
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder={
                      isReal
                        ? t("curator.religionPlaceholder")
                        : t("curator.inventionSourcePlaceholder")
                    }
                    className="w-full rounded-xl border border-[#D4AF37]/20 bg-[#0C0C10] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder-[#6A655D] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#9D978C]">
                    {t("curator.eraRegion")}
                  </label>
                  <input
                    type="text"
                    value={eraOrRegion}
                    onChange={(e) => setEraOrRegion(e.target.value)}
                    placeholder={
                      isReal ? t("curator.eraPlaceholder") : t("curator.inventionEraPlaceholder")
                    }
                    className="w-full rounded-xl border border-[#D4AF37]/20 bg-[#0C0C10] px-3.5 py-2.5 text-sm text-[#F5F0E6] placeholder-[#6A655D] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-[0.14em] text-[#9D978C]">
                  {t("curator.recapLabel")}
                </label>
                <textarea
                  rows={2}
                  value={originDetail}
                  onChange={(e) => setOriginDetail(e.target.value)}
                  placeholder={t("curator.recapPlaceholder")}
                  className="w-full rounded-xl border border-[#D4AF37]/20 bg-[#0C0C10] px-4 py-2.5 text-sm text-[#F5F0E6] placeholder-[#6A655D] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                {justAdded ? (
                  <span className="text-xs font-medium text-emerald-400">
                    {t("curator.justAdded")}
                  </span>
                ) : (
                  <span className="text-xs text-[#8A847A]">
                    {t("curator.savedLocally")}
                  </span>
                )}

                <button
                  type="submit"
                  className="btn-gold inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  <Plus className="h-4 w-4" />
                  {t("curator.addToPool")}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => setShowSpoilers((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/25 bg-[#0D0D12] px-3 py-1.5 text-xs text-[#E8C96D] transition hover:border-[#D4AF37]/60"
                >
                  {showSpoilers ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showSpoilers ? t("curator.hideAnswers") : t("curator.revealAnswers")}
                </button>

                <button
                  type="button"
                  onClick={onRestoreDefaults}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#9D978C] transition hover:border-[#D4AF37]/40 hover:text-[#F5F0E6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("curator.restoreDefault", { count: defaultCount })}
                </button>

                {confirmingEmpty ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-rose-300">
                      {t("curator.emptyConfirm", { count: statements.length })}
                    </span>
                    <button
                      type="button"
                      onClick={handleEmptyDeck}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/50 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
                    >
                      <Eraser className="h-3.5 w-3.5" />
                      {t("curator.emptyListConfirm")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingEmpty(false)}
                      className="inline-flex items-center rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#9D978C] transition hover:border-[#D4AF37]/40 hover:text-[#F5F0E6]"
                    >
                      {t("curator.keepList")}
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingEmpty(true)}
                    disabled={statements.length === 0}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[#9D978C] transition hover:border-rose-500/50 hover:text-rose-300 disabled:opacity-30 disabled:hover:border-white/10 disabled:hover:text-[#9D978C]"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    {t("curator.emptyList")}
                  </button>
                )}
              </div>

              {statements.length === 0 && (
                <p className="rounded-xl border border-[#D4AF37]/20 bg-[#0E0E13] p-4 text-center text-sm text-[#9D978C]">
                  {t("curator.listEmpty")}
                </p>
              )}

              <div className="space-y-2.5">
                {statements.map((item) => {
                  const s = getLocalizedStatement(item, locale);
                  return (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[#D4AF37]/15 bg-[#0E0E13] p-3.5"
                    >
                      <div className="min-w-0 flex-1 text-start">
                        <p className="text-sm leading-snug text-[#ECE6DA]">{s.text}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                          {showSpoilers ? (
                            <>
                              <span
                                className={`rounded-full px-2 py-0.5 font-medium ${
                                  item.isReal
                                    ? "bg-emerald-500/15 text-emerald-300"
                                    : "bg-[#D4AF37]/15 text-[#F1D37B]"
                                }`}
                              >
                                {item.isReal ? t("common.realReligion") : t("common.invented")}
                              </span>
                              <span className="text-[#9D978C]">{s.source}</span>
                            </>
                          ) : (
                            <span className="text-[#78736A] italic">{t("curator.answerHidden")}</span>
                          )}
                          {item.isCustom && (
                            <span className="rounded-full border border-[#D4AF37]/30 px-2 py-0.5 text-[#D4AF37]">
                              {t("curator.custom")}
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDeleteStatement(item.id)}
                        disabled={statements.length <= 1}
                        className="shrink-0 rounded-lg p-1.5 text-[#78736A] transition hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-30"
                        title={t("curator.removeStatement")}
                        aria-label={t("curator.removeStatement")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
