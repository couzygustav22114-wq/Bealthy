import { notFound } from "next/navigation";
import { BookMarked } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { articles, research } from "@/content/articles";
import { references } from "@/content/references";
import { ArticleCard, ResearchCard } from "@/components/cards/cards";
import { Breadcrumb, PageHero, SectionHeading } from "@/components/ui/primitives";
import { KnowledgeBrowser } from "@/components/knowledge/knowledge-browser";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/knowledge">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/knowledge", t.knowledge.title, t.knowledge.text);
}

const BOOKS = ["kandel2021", "purves2018", "sapolsky2004", "kahneman2011", "dweck2006", "kabatzinn1990", "bowlby1969", "wampold2015"];

export default async function KnowledgePage({ params }: PageProps<"/[lang]/knowledge">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const sorted = [...articles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const lead = sorted[0];
  return (
    <>
      <PageHero
        title={t.knowledge.title}
        text={t.knowledge.text}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.knowledge.title }]} />}
      />
      <section className="container-x py-12">
        <ArticleCard a={lead} lang={lang} t={t} variant="wide" />
      </section>
      <section className="container-x pb-16">
        <SectionHeading title={t.knowledge.latest} />
        <KnowledgeBrowser articles={sorted} />
      </section>
      <section className="border-y border-line bg-elevated py-16">
        <div className="container-x">
          <SectionHeading title={t.knowledge.categories.research} text={t.home.researchText} />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {research.map((r) => (
              <ResearchCard key={r.id} r={r} lang={lang} t={t} />
            ))}
          </div>
        </div>
      </section>
      <section className="container-x py-16">
        <SectionHeading title={t.knowledge.categories.books} />
        <ul className="grid gap-3 md:grid-cols-2">
          {BOOKS.map((id) => (
            <li key={id} className="card flex gap-4 p-4 text-sm">
              <BookMarked className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
              <span className="text-muted">{references[id].text}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
