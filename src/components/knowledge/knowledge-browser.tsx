"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Article, ArticleCategory } from "@/content/articles";
import { ArticleCard } from "@/components/cards/cards";
import { EmptyState } from "@/components/ui/primitives";
import { useI18n } from "@/components/providers/i18n";
import { cn } from "@/lib/utils";

const PAGE = 6;
type Cat = "all" | ArticleCategory;

export function KnowledgeBrowser({ articles }: { articles: Article[] }) {
  const { t, lang, tr } = useI18n();
  const [cat, setCat] = useState<Cat>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const cats: Cat[] = ["all", "research", "psychology", "neuroscience", "brain-health", "growth", "wellness", "interviews", "videos", "podcasts", "infographics", "books"];

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    return articles.filter(
      (a) =>
        (cat === "all" || a.category === cat) &&
        (!qq || tr(a.title).toLowerCase().includes(qq) || tr(a.excerpt).toLowerCase().includes(qq)),
    );
  }, [articles, cat, q, tr]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const comingSoon = ["interviews", "videos", "podcasts", "infographics"].includes(cat);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label={t.common.filters} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {cats.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={cat === c}
              onClick={() => {
                setCat(c);
                setPage(1);
              }}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                cat === c ? "border-accent/50 bg-accent/10 text-accent" : "border-line text-muted hover:text-fg",
              )}
            >
              {t.knowledge.categories[c]}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">{t.common.search}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder={t.common.search + "…"}
            className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm outline-none focus:border-accent"
          />
        </label>
      </div>

      {comingSoon ? (
        <EmptyState title={t.knowledge.formatComing} text={t.knowledge.formatComingText} />
      ) : shown.length === 0 ? (
        <EmptyState title={t.common.noResults} text={t.common.noResultsHint} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {shown.map((a) => (
            <ArticleCard key={a.slug} a={a} lang={lang} t={t} />
          ))}
        </div>
      )}

      {pages > 1 && !comingSoon && (
        <nav aria-label={t.common.page} className="mt-10 flex items-center justify-center gap-2">
          <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40">
            {t.common.previous}
          </button>
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              aria-current={page === i + 1 ? "page" : undefined}
              className={cn("size-9 rounded-full text-sm", page === i + 1 ? "bg-accent/15 text-accent-strong" : "text-muted hover:bg-surface-2")}
            >
              {i + 1}
            </button>
          ))}
          <button disabled={page === pages} onClick={() => setPage((p) => p + 1)} className="rounded-full border border-line px-4 py-2 text-sm disabled:opacity-40">
            {t.common.next}
          </button>
        </nav>
      )}
    </div>
  );
}
