import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, Info, ShieldCheck, UserRound } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { formatDate, href as mk, isLocale, tr } from "@/lib/i18n/config";
import { articles, getArticle, relatedArticles } from "@/content/articles";
import { sections } from "@/content/topics";
import { ArticleCard, ArticleCover } from "@/components/cards/cards";
import { Badge, Breadcrumb, Notice } from "@/components/ui/primitives";
import { CrisisBox, ProfessionalHelpCta, References } from "@/components/content/section-views";
import { ArticleActions } from "@/components/knowledge/article-actions";
import { pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/utils";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/knowledge/[slug]">) {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!isLocale(lang) || !a) return {};
  return pageMeta(lang, `/knowledge/${slug}`, tr(a.title, lang), tr(a.excerpt, lang), {
    openGraph: { type: "article", title: tr(a.title, lang), description: tr(a.excerpt, lang), publishedTime: a.publishedAt, url: `/${lang}/knowledge/${slug}` },
  });
}

async function ArticlePageContent({ params }: { params: PageProps<"/[lang]/knowledge/[slug]">["params"] }) {
  const { lang, slug } = await params;
  const a = getArticle(slug);
  if (!isLocale(lang) || !a) notFound();
  const t = getDictionary(lang);
  const sensitive = a.topics.some((x) => sections[x.section].topics.find((y) => y.slug === x.slug)?.sensitive);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: tr(a.title, lang),
    description: tr(a.excerpt, lang),
    datePublished: a.publishedAt,
    inLanguage: lang,
    author: { "@type": "Organization", name: tr(a.author, lang) },
    publisher: { "@type": "Organization", name: "BEALTHY", logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.svg` } },
    mainEntityOfPage: `${SITE_URL}/${lang}/knowledge/${a.slug}`,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="container-x max-w-4xl pt-10 md:pt-14">
        <Breadcrumb
          label={t.common.breadcrumb}
          items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.knowledge.title, href: mk(lang, "/knowledge") }, { label: t.knowledge.categories[a.category] }]}
        />
        <Badge tone="accent">{t.knowledge.categories[a.category]}</Badge>
        <h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight md:text-5xl">{tr(a.title, lang)}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted md:text-xl">{tr(a.excerpt, lang)}</p>
        <div className="mt-8 flex flex-col gap-5 border-y border-line py-5 md:flex-row md:items-center md:justify-between">
          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <div className="flex items-center gap-1.5">
              <UserRound className="size-4" aria-hidden />
              <dt className="sr-only">{t.knowledge.author}</dt>
              <dd>{tr(a.author, lang)}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="size-4" aria-hidden />
              <dt className="sr-only">{t.knowledge.reviewer}</dt>
              <dd>{a.reviewer ? tr(a.reviewer, lang) : <span className="text-warning">{t.sections.reviewPending}</span>}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden />
              <dt className="sr-only">{t.knowledge.published}</dt>
              <dd>
                <time dateTime={a.publishedAt}>{formatDate(a.publishedAt, lang)}</time>
              </dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              <dt className="sr-only">{t.knowledge.readingTime}</dt>
              <dd>
                {a.readingMin} {t.common.minRead}
              </dd>
            </div>
          </dl>
          <ArticleActions slug={a.slug} title={tr(a.title, lang)} />
        </div>
      </header>

      <div className="container-x max-w-4xl">
        <ArticleCover cover={a.cover} large className="mt-8 aspect-[21/9] rounded-3xl" />
      </div>

      <div className="container-x max-w-3xl py-12">
        {sensitive && (
          <div className="mb-10">
            <CrisisBox t={t} />
          </div>
        )}
        <div className="prose-b">
          {a.body.map((b, i) => {
            if (b.type === "h2") return <h2 key={i}>{tr(b.text, lang)}</h2>;
            if (b.type === "p") return <p key={i}>{tr(b.text, lang)}</p>;
            if (b.type === "ul")
              return (
                <ul key={i}>
                  {b.items.map((it, j) => (
                    <li key={j}>{tr(it, lang)}</li>
                  ))}
                </ul>
              );
            return (
              <aside key={i} className="my-8 rounded-2xl border-l-4 border-accent bg-accent/5 p-5 text-base">
                {tr(b.text, lang)}
              </aside>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap gap-2">
          {a.topics.map((x) => {
            const topic = sections[x.section].topics.find((y) => y.slug === x.slug);
            return topic ? (
              <Link key={`${x.section}-${x.slug}`} href={mk(lang, `/${x.section}/${x.slug}`)} className="rounded-full border border-line px-3 py-1 text-sm text-muted hover:border-accent/50 hover:text-fg">
                #{tr(topic.title, lang)}
              </Link>
            ) : null;
          })}
        </div>

        <References ids={a.refs} t={t} />
        <div className="mt-10 space-y-6">
          <Notice icon={<Info className="size-4 text-accent" aria-hidden />}>{t.sections.notDiagnosis}</Notice>
          <ProfessionalHelpCta lang={lang} t={t} />
        </div>
      </div>

      <section className="container-x pb-8">
        <h2 className="mb-6 font-heading text-2xl font-bold">{t.knowledge.relatedArticles}</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {relatedArticles(a).map((r) => (
            <ArticleCard key={r.slug} a={r} lang={lang} t={t} />
          ))}
        </div>
      </section>
    </article>
  );
}

export default function ArticlePage(props: PageProps<"/[lang]/knowledge/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ArticlePageContent params={props.params} />
    </Suspense>
  );
}
