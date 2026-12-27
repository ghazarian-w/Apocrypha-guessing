import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SUPPORTED_LOCALES, getLocaleMeta, type LocaleMeta } from "./config";
import { translate, resolveInitialLocale, LOCALE_STORAGE_KEY } from "./index";

interface I18nContextValue {
  locale: string;
  setLocale: (locale: string) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  dir: "ltr" | "rtl";
  locales: LocaleMeta[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<string>(() => resolveInitialLocale());

  const setLocale = useCallback((next: string) => {
    if (!SUPPORTED_LOCALES.some((l) => l.code === next)) return;
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* ignore storage errors */
    }
    // Keep the URL shareable: ?lang= reflects the active language so a copied
    // link opens in the same language and uses the same implementation.
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", next);
      window.history.replaceState({}, "", url.toString());
    } catch {
      /* ignore history errors (e.g. sandboxed iframes or file:// origins) */
    }
  }, []);

  // Reflect the active locale on <html> (lang + direction) and metadata.
  // useLayoutEffect applies RTL before the browser paints the updated UI.
  useLayoutEffect(() => {
    const meta = getLocaleMeta(locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
    document.title = translate(locale, "meta.title");

    const description = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    if (description) {
      description.content = translate(locale, "meta.description");
    }
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: (key, params) => translate(locale, key, params),
      dir: getLocaleMeta(locale).dir,
      locales: SUPPORTED_LOCALES,
    }),
    [locale, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function EnsureLanguageProvider({ children }: { children: ReactNode }) {
  const ctx = useContext(I18nContext);
  if (ctx) {
    return <>{children}</>;
  }
  return <LanguageProvider>{children}</LanguageProvider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within a LanguageProvider");
  }
  return ctx;
}
