import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, ClipboardList, FileText, LayoutGrid, Search, Sparkles, UserRound } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, type Locale } from "@/lib/i18n/config";
import { searchSite, type SearchKind } from "@/lib/search";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

const KINDS: SearchKind[] = ["topics", "articles", "tests", "specialists", "pages"];
const ICONS = { topics: BookOpen, articles: FileText, tests: ClipboardList, specialists: UserRound, pages: LayoutGrid } as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/search">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return { ...pageMeta(lang, "/search", t.search.title, t.search.placeholder), robots: { index: false, follow: true } };
}

function one(v: string | string[] | undefined) {
  return (Array.isArray(v) ? v[0] : v) ?? "";
}

async function Results({ lang, searchParams }: { lang: Locale; searchParams: PageProps<"/[lang]/search">["searchParams"] }) {
  const sp = await searchParams;
  const t = getDictionary(lang);
  const s = t.search;
  const q = one(sp.q).trim().slice(0, 100);
  const kindParam = one(sp.type);
  const kind = (KINDS as string[]).includes(kindParam) ? (kindParam as SearchKind) : null;
  const all = q.length >= 2 ? searchSite(q, lang, { limit: 60 }) : [];
  const hits = kind ? all.filter((h) => h.kind === kind) : all;
  const counts = Object.fromEntries(KINDS.map((k) => [k, all.filter((h) => h.kind === k).length])) as Record<SearchKind, number>;
  const base = mk(lang, "/search");
  const link = (params: Record<string, string>) => `${base}?${new URLSearchParams(params).toString()}`;

  return (
    <>
      <form action={base} method="get" role="search" className="card flex items-center gap-2 p-2">
        <label htmlFor="search-q" className="sr-only">
          {s.title}
        </label>
        <Search className="ml-3 size-5 shrink-0 text-subtle" aria-hidden />
        <input
          id="search-q"
          name="q"
          type="search"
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
      </form>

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

export default async function SearchPage({ params, searchParams }: PageProps<"/[lang]/search">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero title={t.search.title} breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.search.title }]} />} />
      <div className="container-x max-w-4xl py-10">
        <Suspense fallback={<div className="h-16 animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />}>
          <Results lang={lang} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
