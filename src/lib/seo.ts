import type { Metadata } from "next";
import { locales, ogLocale, type Locale } from "@/lib/i18n/config";

/** Build per-page metadata with canonical + hreflang alternates. `path` excludes the locale. */
export function pageMeta(lang: Locale, path: string, title: string, description: string, extra?: Partial<Metadata>): Metadata {
  const p = path === "/" ? "" : path;
  return {
    title,
    description,
    alternates: {
      canonical: `/${lang}${p}`,
      languages: Object.fromEntries([...locales.map((l) => [l, `/${l}${p}`]), ["x-default", `/mn${p}`]]),
    },
    openGraph: { title, description, url: `/${lang}${p}`, locale: ogLocale[lang], siteName: "BEALTHY", type: "website" },
    ...extra,
  };
}
