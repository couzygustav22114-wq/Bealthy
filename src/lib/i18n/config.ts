export const locales = ["mn", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "mn";
export const LOCALE_COOKIE = "bealthy-locale";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Bilingual string used throughout structured content. */
export type L = { mn: string; en: string };
export type LList = { mn: string[]; en: string[] };

export function tr(value: L, lang: Locale): string {
  return value[lang] ?? value.en;
}

export const localeNames: Record<Locale, string> = { mn: "Монгол", en: "English" };
export const htmlLang: Record<Locale, string> = { mn: "mn", en: "en" };
export const ogLocale: Record<Locale, string> = { mn: "mn_MN", en: "en_US" };

/** Prefix an internal path with the locale. */
export function href(lang: Locale, path = "/"): string {
  if (path === "/" || path === "") return `/${lang}`;
  return `/${lang}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Swap the locale segment of a pathname. */
export function switchLocalePath(pathname: string, next: Locale): string {
  const parts = pathname.split("/");
  if (parts[1] && isLocale(parts[1])) parts[1] = next;
  else parts.splice(1, 0, next);
  return parts.join("/") || `/${next}`;
}

export function formatDate(iso: string, lang: Locale, opts?: Intl.DateTimeFormatOptions) {
  const d = new Date(iso);
  if (lang === "mn") {
    // Intl support for "mn" varies between runtimes; use a stable numeric format.
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    if (opts?.hour) {
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      return `${y}.${String(m).padStart(2, "0")}.${String(day).padStart(2, "0")} ${hh}:${mm}`;
    }
    return `${y} оны ${m}-р сарын ${day}`;
  }
  return d.toLocaleDateString("en-US", opts ?? { year: "numeric", month: "short", day: "numeric" });
}

export function formatMNT(amount: number, lang: Locale) {
  const n = amount.toLocaleString("en-US");
  return lang === "mn" ? `${n}₮` : `MNT ${n}`;
}
