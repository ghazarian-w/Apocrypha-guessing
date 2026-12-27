import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { LanguageProvider } from "./i18n/LanguageProvider";
import { resolveInitialLocale } from "./i18n";
import { getLocaleMeta } from "./i18n/config";

// Apply the initial language before React paints, avoiding an LTR flash for RTL
// locales. The provider keeps these attributes in sync after language changes.
const initialLocale = resolveInitialLocale();
document.documentElement.lang = initialLocale;
document.documentElement.dir = getLocaleMeta(initialLocale).dir;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>
);
