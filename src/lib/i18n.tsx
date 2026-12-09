"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import en from "@/messages/en.json";
import fa from "@/messages/fa.json";
import type { Language } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

type Dict = typeof en;

const dictionaries: Record<Language, Dict> = { en, fa };

interface I18nContextValue {
  language: Language;
  dir: "ltr" | "rtl";
  t: (path: string, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function getPath(dict: Dict, path: string): string | undefined {
  const parts = path.split(".");
  let current: unknown = dict;
  for (const part of parts) {
    if (typeof current !== "object" || current === null || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const language = useAppStore((s) => s.settings.language);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "fa" ? "rtl" : "ltr";
  }, [language, hydrated]);

  const t = useCallback(
    (path: string, vars?: Record<string, string | number>) => {
      const dict = dictionaries[language] ?? dictionaries.en;
      let value = getPath(dict, path) ?? getPath(dictionaries.en, path) ?? path;
      if (vars) {
        for (const [key, val] of Object.entries(vars)) {
          value = value.replaceAll(`{{${key}}}`, String(val));
        }
      }
      return value;
    },
    [language],
  );

  const value = useMemo(
    () => ({
      language,
      dir: (language === "fa" ? "rtl" : "ltr") as "ltr" | "rtl",
      t,
    }),
    [language, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
