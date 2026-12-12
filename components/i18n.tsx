"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { translate, type Locale, type MessageKey } from "@/lib/i18n";

type I18nValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nValue | null>(null);

function subscribeLocale(onChange: () => void) {
  window.addEventListener("nc-lang", onChange);
  return () => window.removeEventListener("nc-lang", onChange);
}

function readLocale(): Locale {
  return window.localStorage.getItem("nc-lang") === "is" ? "is" : "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, readLocale, () => "en" as Locale);

  useEffect(() => {
    document.documentElement.lang = locale === "is" ? "is" : "en";
  }, [locale]);

  const value = useMemo<I18nValue>(() => {
    return {
      locale,
      setLocale: (next) => {
        window.localStorage.setItem("nc-lang", next);
        window.dispatchEvent(new Event("nc-lang"));
      },
      t: (key, vars) => translate(locale, key, vars),
    };
  }, [locale]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}

export function useT() {
  return useI18n().t;
}

export function T({
  k,
  v,
}: {
  k: MessageKey;
  v?: Record<string, string | number>;
}) {
  const t = useT();
  return <>{t(k, v)}</>;
}

export function LocaleSwitch({
  en,
  is,
}: {
  en: React.ReactNode;
  is: React.ReactNode;
}) {
  const { locale } = useI18n();
  return <>{locale === "is" ? is : en}</>;
}
