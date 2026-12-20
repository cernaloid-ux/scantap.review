"use client";

import { useRouter } from "next/navigation";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { enDictionary } from "./dictionaries/en";
import { roDictionary } from "./dictionaries/ro";
import { ruDictionary } from "./dictionaries/ru";
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Dictionary,
  type Locale,
} from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = {
  ru: ruDictionary,
  ro: roDictionary,
  en: enDictionary,
};

interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  t: ruDictionary,
  setLocale: () => {},
});

export function I18nProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback(
    (next: Locale) => {
      if (!SUPPORTED_LOCALES.includes(next)) return;
      setLocaleState(next);
      if (typeof document !== "undefined") {
        document.cookie = `st_lang=${next}; Path=/; Max-Age=${60 * 60 * 24 * 365}; SameSite=Lax`;
        document.documentElement.lang = next;
        router.refresh();
      }
    },
    [router],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: DICTIONARIES[locale] ?? ruDictionary,
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
