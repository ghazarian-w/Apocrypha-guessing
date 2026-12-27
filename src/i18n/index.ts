import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from "./config";
import type { TranslationDict } from "./types";
import type { Statement, StatementTranslation } from "../types/game";
import { en } from "./locales/en";
import { fr } from "./locales/fr";
import { frStatements } from "./locales/fr-statements";

// ---- Dictionary registry -------------------------------------------------
// English is the canonical fallback and is always present.
const dictionaries: Record<string, TranslationDict> = { en };

// Register every bundled locale here. Adding a new language = drop a file in
// ./locales, import it, and add one line below. No other code changes needed.
dictionaries.fr = fr;

// Statement content lives separately from the UI dictionary. Keep a per-locale
// registry so additional languages can be added without touching game logic.
const statementDictionaries: Record<string, Record<string, StatementTranslation>> = {
  fr: frStatements,
};

export function getDictionary(code: string): TranslationDict {
  return dictionaries[code] ?? dictionaries[DEFAULT_LOCALE];
}

// ---- Lookup + translation -------------------------------------------------
function lookup(dict: TranslationDict, path: string): string | undefined {
  const parts = path.split(".");
  let cur: string | TranslationDict | undefined = dict;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as TranslationDict)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}

/**
 * Translate a key for a locale, falling back to English, then to the key itself
 * (so missing translations are visible rather than silent). Supports `{var}`
 * interpolation from the `params` object.
 */
export function translate(
  locale: string,
  key: string,
  params?: Record<string, string | number>
): string {
  const value =
    lookup(getDictionary(locale), key) ??
    lookup(getDictionary(DEFAULT_LOCALE), key) ??
    key;

  if (params) {
    return value.replace(/\{(\w+)\}/g, (_, k: string) =>
      k in params ? String(params[k]) : `{${k}}`
    );
  }
  return value;
}

// ---- Language detection ---------------------------------------------------
export const LOCALE_STORAGE_KEY = "apocrypha_locale_v1";

function normalizeSupportedLocale(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (!normalized) return null;

  const exact = SUPPORTED_LOCALES.find((l) => l.code.toLowerCase() === normalized);
  if (exact) return exact.code;

  const base = normalized.split(/[-_]/)[0];
  const match = SUPPORTED_LOCALES.find((l) => l.code.toLowerCase() === base);
  return match ? match.code : null;
}

/**
 * Resolve the initial locale using this precedence:
 *   1. `?lang=` URL parameter (shareable, deep-linkable)
 *   2. persisted choice in localStorage
 *   3. browser `navigator.language` (region-stripped, e.g. "fr-FR" -> "fr")
 *   4. DEFAULT_LOCALE
 */
export function resolveInitialLocale(): string {
  if (typeof window === "undefined") return DEFAULT_LOCALE;

  const fromUrl = normalizeSupportedLocale(
    new URLSearchParams(window.location.search).get("lang")
  );
  if (fromUrl) {
    return fromUrl;
  }

  try {
    const stored = normalizeSupportedLocale(
      window.localStorage.getItem(LOCALE_STORAGE_KEY)
    );
    if (stored) {
      return stored;
    }
  } catch {
    /* ignore storage errors */
  }

  const nav = normalizeSupportedLocale(window.navigator.language);
  if (nav) {
    return nav;
  }

  return DEFAULT_LOCALE;
}

// ---- Statement content localization --------------------------------------
/**
 * Return the statement's display strings for a given locale. When a locale has
 * no override for a field, the base (English) value is used. This is the hook
 * that makes statement content localizable language-by-language in the future
 * without changing the rendering code.
 */
export function getLocalizedStatement(
  stmt: Statement,
  locale: string
): Required<StatementTranslation> {
  if (locale === DEFAULT_LOCALE) {
    return {
      text: stmt.text,
      source: stmt.source,
      eraOrRegion: stmt.eraOrRegion,
      originDetail: stmt.originDetail,
    };
  }

  // Custom statements keep their user-supplied content. Bundled statements use
  // the locale dictionary, with explicit per-statement overrides taking
  // precedence when present.
  const bundledOverride = stmt.isCustom
    ? undefined
    : statementDictionaries[locale]?.[stmt.id];
  const explicitOverride = stmt.translations?.[locale];
  const field = <K extends keyof StatementTranslation>(key: K): string => {
    const explicit = explicitOverride?.[key];
    if (typeof explicit === "string" && explicit.trim().length > 0) {
      return explicit;
    }
    const bundled = bundledOverride?.[key];
    if (typeof bundled === "string" && bundled.trim().length > 0) {
      return bundled;
    }
    return stmt[key];
  };

  return {
    text: field("text"),
    source: field("source"),
    eraOrRegion: field("eraOrRegion"),
    originDetail: field("originDetail"),
  };
}
