import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { SITE_URL } from "@/lib/utils";
import { sectionList } from "@/content/topics";
import { articles } from "@/content/articles";
import { tests } from "@/content/tests";
import { courses } from "@/content/academy";
import { legalKeys } from "@/content/legal";

/**
 * All public, indexable pages in both languages, with hreflang alternates.
 * Left out on purpose: account pages (dashboard, admin, login, register), booking,
 * search results and the demo specialist profiles (fictional people, noindex).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    ...sectionList.flatMap((s) => [
      { path: `/${s.key}`, priority: 0.9, freq: "weekly" as const },
      ...s.topics.map((t) => ({ path: `/${s.key}/${t.slug}`, priority: 0.7, freq: "monthly" as const })),
    ]),
    { path: "/brain-science/explorer", priority: 0.8, freq: "monthly" },
    { path: "/knowledge", priority: 0.8, freq: "weekly" },
    ...articles.map((a) => ({ path: `/knowledge/${a.slug}`, priority: 0.7, freq: "monthly" as const })),
    { path: "/tests", priority: 0.8, freq: "monthly" },
    ...tests.map((t) => ({ path: `/tests/${t.slug}`, priority: 0.6, freq: "monthly" as const })),
    { path: "/specialists", priority: 0.8, freq: "weekly" },
    { path: "/become-specialist", priority: 0.5, freq: "monthly" },
    { path: "/services", priority: 0.8, freq: "monthly" },
    ...["brain-training", "mood", "meditation", "assistant", "academy", "community"].map((s) => ({ path: `/services/${s}`, priority: 0.7, freq: "monthly" as const })),
    ...courses.map((c) => ({ path: `/services/academy/${c.slug}`, priority: 0.6, freq: "monthly" as const })),
    { path: "/about", priority: 0.5, freq: "yearly" },
    { path: "/contact", priority: 0.4, freq: "yearly" },
    { path: "/faq", priority: 0.5, freq: "monthly" },
    ...legalKeys.map((k) => ({ path: `/legal/${k}`, priority: 0.2, freq: "yearly" as const })),
  ];
  // de-duplicate (a topic slug can appear in two sections only with different paths, but be safe)
  const seen = new Set<string>();
  return paths
    .filter((p) => (seen.has(p.path) ? false : (seen.add(p.path), true)))
    .flatMap((p) =>
      locales.map((lang) => ({
        url: `${SITE_URL}/${lang}${p.path}`,
        changeFrequency: p.freq,
        priority: p.priority,
        alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${p.path}`])) },
      })),
    );
}
