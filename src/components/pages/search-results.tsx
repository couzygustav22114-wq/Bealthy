"use client";
/**
 * Search results, computed in the browser from BEALTHY's own content.
 * Client-side so the page also works on a static host (GitHub Pages), where there is no server to read the query.
 */
import { useMemo } from "react";
import Link from "next/link";
import Form from "next/form";
import { useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, ClipboardList, FileText, LayoutGrid, Search, Sparkles, UserRound } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { href as mk } from "@/lib/i18n/config";
import { searchSite, type SearchKind } from "@/lib/search";
import { cn } from "@/lib/utils";

const KINDS: SearchKind[] = ["topics", "articles", "tests", "specialists", "pages"];
const ICONS = { topics: BookOpen, articles: FileText, tests: ClipboardList, specialists: UserRound, pages: LayoutGrid } as const;

export function SearchResults() {
  const { t, lang } = useI18n();
  const sp = useSearchParams();
  const s = t.search;
  const q = (sp.get("q") ?? "").trim().slice(0, 100);
  const kindParam = sp.get("type") ?? "";
  const kind = (KINDS as string[]).includes(kindParam) ? (kindParam as SearchKind) : null;
  const all = useMemo(() => (q.length >= 2 ? searchSite(q, lang, { limit: 60 }) : []), [q, lang]);
  const hits = kind ? all.filter((h) => h.kind === kind) : all;
  const counts = Object.fromEntries(KINDS.map((k) => [k, all.filter((h) => h.kind === k).length])) as Record<SearchKind, number>;
  const base = mk(lang, "/search");
  const link = (params: Record<string, string>) => `${base}?${new URLSearchParams(params).toString()}`;

  return (
    <>
      <Form action={base} role="search" className="card flex items-center gap-2 p-2">
        <label htmlFor="search-q" className="sr-only">
          {s.title}
        </label>
        <Search className="ml-3 size-5 shrink-0 text-subtle" aria-hidden />
        <input
          id="search-q"
          name="q"
          type="search"
          key={q}
          defaultValue={q}
          minLength={2}
          maxLength={100}
          placeholder={s.placeholder}
          autoComplete="off"
          className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-subtle"
        />
        <button type="submit" className="btn-primary inline-flex h-11 items-center gap-2 rounded-full px-5 font-semibold">
          <span className="hidden sm:inline">{s.title}</span>
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </Form>

      {q.length >= 2 && all.length > 0 && (
        <>
          <p className="mt-8 text-sm text-muted" role="status">
            {s.results.replace("{n}", String(all.length)).replace("{q}", q)}
          </p>
          <nav aria-label={s.title} className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {[null, ...KINDS].map((k) => {
              const active = k === kind;
              const n = k ? counts[k] : all.length;
              if (k && !n) return null;
              return (
                <Link
                  key={k ?? "all"}
                  href={link(k ? { q, type: k } : { q })}
                  aria-current={active ? "page" : undefined}
                  className={cn("shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors", active ? "border-accent bg-accent text-on-accent" : "border-line text-muted hover:border-accent/50 hover:text-fg")}
                >
                  {k ? s.groups[k] : s.all} <span className={cn("ml-1 text-xs", active ? "text-on-accent" : "text-subtle")}>{n}</span>
                </Link>
              );
            })}
          </nav>
          <ul className="mt-6 grid gap-3">
            {hits.map((h) => {
              const Icon = ICONS[h.kind];
              return (
                <li key={`${h.kind}:${h.path}`}>
                  <Link href={mk(lang, h.path)} className="card group flex gap-4 p-5 transition-transform duration-300 hover:-translate-y-0.5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-subtle">{s.groups[h.kind]}</span>
                      <span className="mt-0.5 block font-semibold group-hover:text-accent">{h.title}</span>
                      <span className="mt-1 line-clamp-2 block text-sm text-muted">{h.snippet}</span>
                    </span>
                    <ArrowRight className="mt-1 size-4 shrink-0 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {q.length >= 2 && all.length === 0 && (
        <div className="card mt-8 p-8 text-center" role="status">
          <p className="font-heading text-xl font-bold">{s.noResults.replace("{q}", q)}</p>
          <p className="mt-2 text-muted">{s.noResultsHint}</p>
          <Link href={mk(lang, "/services/assistant")} className="mt-5 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold hover:border-accent/50 hover:bg-accent/5">
            <Sparkles className="size-4 text-accent" aria-hidden /> {s.askAssistant}
          </Link>
        </div>
      )}

      {(q.length < 2 || all.length === 0) && (
        <section className="mt-10" aria-labelledby="popular-h">
          <h2 id="popular-h" className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle">
            {s.popular}
          </h2>
          <div className="flex flex-wrap gap-2">
            {s.popularList.map((p) => (
              <Link key={p} href={link({ q: p })} className="rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent/50 hover:text-accent">
                {p}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
