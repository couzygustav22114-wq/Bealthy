import type { Locale } from "@/lib/i18n/config";
import en, { type Dictionary } from "./en";
import mn from "./mn";

const dictionaries: Record<Locale, Dictionary> = { en, mn };

export function getDictionary(lang: Locale): Dictionary {
  return dictionaries[lang];
}
export type { Dictionary };
