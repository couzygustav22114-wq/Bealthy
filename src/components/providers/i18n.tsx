"use client";
import { createContext, useContext } from "react";
import type { Dictionary } from "@/dictionaries/en";
import type { Locale, L } from "@/lib/i18n/config";
import { href as mkHref } from "@/lib/i18n/config";

type Ctx = { lang: Locale; dict: Dictionary };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ lang, dict, children }: Ctx & { children: React.ReactNode }) {
  return <I18nContext.Provider value={{ lang, dict }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  const { lang, dict } = ctx;
  return {
    lang,
    t: dict,
    tr: (v: L) => v[lang] ?? v.en,
    href: (path?: string) => mkHref(lang, path),
  };
}
