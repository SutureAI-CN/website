import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { TRANSLATIONS } from "./translations.js";

const STORAGE_KEY = "sutureai_website_lang";

const I18nContext = createContext(null);

function detectInitialLang() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "zh") {
        return saved;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  if (typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("zh")) {
    return "zh";
  }
  return "en";
}

export function I18nProvider({ children, initialLang }) {
  const [lang, setLang] = useState(() =>
    initialLang === "en" || initialLang === "zh" ? initialLang : detectInitialLang()
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    }
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(STORAGE_KEY, lang);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [lang]);

  const value = useMemo(() => {
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;

    const t = (key) => dict[key] ?? TRANSLATIONS.en[key] ?? key;

    const pick = (localized, fallback = "") => {
      if (!localized) return fallback;
      if (typeof localized === "string") return localized;
      return localized[lang] || localized.en || localized.zh || fallback;
    };

    return { lang, setLang, t, pick };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
