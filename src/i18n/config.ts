export interface LocaleMeta {
  code: string;
  label: string; // native name, shown in the language switcher
  englishLabel: string;
  dir: "ltr" | "rtl";
}

// Single source of truth for which languages the app ships with. To add a new
// language later, append an entry here AND register its dictionary in
// `src/i18n/index.ts` (see the registration block there). Nothing else needs to
// change — the switcher, fallback logic, and RTL handling all read from this list.
export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: "en", label: "English", englishLabel: "English", dir: "ltr" },
  { code: "fr", label: "Français", englishLabel: "French", dir: "ltr" },
  // RTL examples for later: { code: "ar", label: "العربية", englishLabel: "Arabic", dir: "rtl" },
  //                         { code: "he", label: "עברית", englishLabel: "Hebrew", dir: "rtl" },
];

export const DEFAULT_LOCALE = "en";

export const getLocaleMeta = (locale: string): LocaleMeta =>
  SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];

export const isRtl = (locale: string): boolean =>
  getLocaleMeta(locale).dir === "rtl";
