import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Dumbbell, Info, Lightbulb, MessageCircleHeart, ScanEye, UserRoundSearch } from "lucide-react";
import type { Dictionary } from "@/dictionaries/en";
import { href as mk, tr, type Locale } from "@/lib/i18n/config";
import { sections, type SectionKey, type Topic } from "@/content/topics";
import { articles, articlesForTopic } from "@/content/articles";
import { getRefs } from "@/content/references";
import { ArticleCard, sectionIcons } from "@/components/cards/cards";
import { Badge, Breadcrumb, Notice, PageHero, SectionHeading } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { CrisisBox } from "./crisis-box";

export { CrisisBox };

export function References({ ids, t }: { ids: string[]; t: Dictionary }) {
  const refs = getRefs(ids);
  if (!refs.length) return null;
  return (
    <section aria-labelledby="refs-h" className="mt-12 border-t border-line pt-8">
      <h2 id="refs-h" className="mb-4 font-heading text-lg font-bold">
        {t.common.references}
      </h2>
      <ol className="space-y-2.5 text-sm text-muted">
        {refs.map((r, i) => (
          <li key={r.id} id={`ref-${i + 1}`} className="flex gap-3">
            <span className="font-mono text-xs text-subtle">[{i + 1}]</span>
            <span>
              {r.text}{" "}
              {r.url && (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-accent hover:underline">
                  {r.url.includes("doi.org") ? "DOI" : "Link"} <ArrowUpRight className="size-3" aria-hidden />
                </a>
              )}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ProfessionalHelpCta({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <div className="card relative overflow-hidden p-6 md:p-8">
      <div className="pointer-events-none absolute -right-16 -top-16 size-52 rounded-full bg-mint/15 blur-3xl" aria-hidden />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent-2/10 text-accent-2">
            <MessageCircleHeart className="size-6" aria-hidden />
          </span>
          <div>
            <p className="font-heading text-lg font-bold">{t.sections.professionalHelp}</p>
            <p className="mt-1 text-sm text-muted">{t.sections.professionalHelpText}</p>
          </div>
        </div>
        <ButtonLink href={mk(lang, "/specialists")} className="shrink-0">
          <UserRoundSearch className="size-4" aria-hidden /> {t.home.ctaSpecialist}
        </ButtonLink>
      </div>
    </div>
  );
}

function TopicTile({ topic, section, lang, t }: { topic: Topic; section: SectionKey; lang: Locale; t: Dictionary }) {
  const n = articlesForTopic(section, topic.slug).length;
  return (
    <Link
      href={mk(lang, `/${section}/${topic.slug}`)}
      className="card group flex h-full flex-col p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--glow)]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-base font-bold leading-snug group-hover:text-accent">{tr(topic.title, lang)}</h3>
        <ArrowUpRight className="size-4 shrink-0 text-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
      </div>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{tr(topic.summary, lang)}</p>
      <div className="mt-auto flex flex-wrap gap-2 pt-4 text-xs text-subtle">
        <span className="inline-flex items-center gap-1">
          <Lightbulb className="size-3.5" aria-hidden /> {topic.points[lang].length} {t.sections.keyPoints.toLowerCase()}
        </span>
        {n > 0 && (
          <span className="inline-flex items-center gap-1">
            <BookOpen className="size-3.5" aria-hidden /> {n} {t.sections.articles.toLowerCase()}
          </span>
        )}
        {topic.exercise && (
          <span className="inline-flex items-center gap-1">
            <Dumbbell className="size-3.5" aria-hidden /> {t.sections.exercises.toLowerCase()}
          </span>
        )}
      </div>
    </Link>
  );
}

export function SectionHub({ section: key, lang, t }: { section: SectionKey; lang: Locale; t: Dictionary }) {
  const s = sections[key];
  const Icon = sectionIcons[s.icon];
  const secArticles = articles.filter((a) => a.topics.some((x) => x.section === key));
  return (
    <>
      <PageHero
        eyebrow={t.sections.subcategories}
        title={tr(s.title, lang)}
        text={tr(s.intro, lang)}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: tr(s.title, lang) }]} />}
      >
        <div className="flex flex-wrap gap-2">
          {s.topics.map((x) => (
            <Link key={x.slug} href={mk(lang, `/${key}/${x.slug}`)} className="rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-sm text-white/90 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/25">
              {tr(x.title, lang)}
            </Link>
          ))}
        </div>
      </PageHero>

      {key === "brain-science" && (
        <section className="container-x pt-12">
          <Link
            href={mk(lang, "/brain-science/explorer")}
            className="mesh-panel group flex flex-col gap-6 rounded-3xl p-8 transition-transform duration-300 hover:-translate-y-1 md:flex-row md:items-center md:justify-between md:p-10"
          >
            <div className="relative flex items-center gap-5">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl border border-white/30 bg-white/15">
                <ScanEye className="size-8" strokeWidth={1.5} aria-hidden />
              </span>
              <div>
                <p className="font-heading text-2xl font-bold">{t.brain.explorerTitle}</p>
                <p className="mt-1 max-w-xl text-muted">{t.brain.explorerText}</p>
              </div>
            </div>
            <span className="btn-primary relative inline-flex items-center gap-2 self-start rounded-full px-5 py-3 font-semibold md:self-auto">
              {t.home.brainCta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </section>
      )}

      <section className="container-x py-14 md:py-20">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
            <Icon className="size-5" aria-hidden />
          </span>
          <h2 className="font-heading text-2xl font-bold">
            {t.sections.subcategories} <span className="text-subtle">({s.topics.length})</span>
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {s.topics.map((x) => (
            <Reveal key={x.slug}>
              <TopicTile topic={x} section={key} lang={lang} t={t} />
            </Reveal>
          ))}
        </div>
      </section>

      {secArticles.length > 0 && (
        <section className="container-x pb-14">
          <SectionHeading
            title={t.sections.articles}
            action={
              <ButtonLink href={mk(lang, "/knowledge")} variant="ghost" size="sm">
                {t.nav.knowledge} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
          />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {secArticles.slice(0, 3).map((a) => (
              <ArticleCard key={a.slug} a={a} lang={lang} t={t} />
            ))}
          </div>
        </section>
      )}

      <section className="container-x space-y-6">
        {(key === "psychology" || key === "wellness") && <ProfessionalHelpCta lang={lang} t={t} />}
        <Notice icon={<Info className="size-4 text-accent" aria-hidden />}>{t.sections.notDiagnosis}</Notice>
      </section>
    </>
  );
}

export function TopicView({ section: key, slug, lang, t }: { section: SectionKey; slug: string; lang: Locale; t: Dictionary }) {
  const s = sections[key];
  const topic = s.topics.find((x) => x.slug === slug)!;
  const topicArticles = articlesForTopic(key, slug);
  const related = s.topics.filter((x) => x.slug !== slug).slice(0, 6);
  const idx = s.topics.findIndex((x) => x.slug === slug);
  const ordered = [...s.topics.slice(idx + 1), ...s.topics.slice(0, idx)].slice(0, 3);

  return (
    <article>
      <PageHero
        eyebrow={tr(s.title, lang)}
        title={tr(topic.title, lang)}
        text={tr(topic.summary, lang)}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: tr(s.title, lang), href: mk(lang, `/${key}`) }, { label: tr(topic.title, lang) }]}
          />
        }
      >
        <div className="flex flex-wrap gap-2">
          <Badge tone="warning">{t.sections.reviewPending}</Badge>
          {topic.sensitive && <Badge tone="danger">{t.sections.notDiagnosis.split(".")[0]}</Badge>}
        </div>
      </PageHero>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-16">
        <div className="min-w-0 space-y-10">
          {topic.sensitive && <CrisisBox t={t} />}

          <section aria-labelledby="kp-h">
            <h2 id="kp-h" className="mb-5 font-heading text-2xl font-bold">
              {t.sections.keyPoints}
            </h2>
            <ul className="space-y-3">
              {topic.points[lang].map((p, i) => (
                <li key={i} className="card flex gap-4 p-5">
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent-2" aria-hidden />
                  <p className="leading-relaxed">{p}</p>
                </li>
              ))}
            </ul>
          </section>

          {topic.exercise && (
            <section aria-labelledby="ex-h" className="rounded-2xl border border-accent/25 bg-accent/5 p-6">
              <h2 id="ex-h" className="mb-2 flex items-center gap-2 font-heading text-lg font-bold">
                <Dumbbell className="size-5 text-accent" aria-hidden /> {t.sections.exercises}
              </h2>
              <p className="leading-relaxed">{tr(topic.exercise, lang)}</p>
            </section>
          )}

          <section aria-labelledby="art-h">
            <h2 id="art-h" className="mb-5 font-heading text-2xl font-bold">
              {t.sections.articles}
            </h2>
            {topicArticles.length ? (
              <div className="grid gap-5 md:grid-cols-2">
                {topicArticles.map((a) => (
                  <ArticleCard key={a.slug} a={a} lang={lang} t={t} />
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-line p-6 text-sm text-muted">{t.knowledge.formatComingText}</p>
            )}
          </section>

          <section aria-labelledby="exp-h" className="card p-6">
            <h2 id="exp-h" className="mb-2 font-heading text-lg font-bold">
              {t.sections.expertInsight}
            </h2>
            <p className="text-sm text-muted">{t.sections.expertPending}</p>
          </section>

          <ProfessionalHelpCta lang={lang} t={t} />
          <References ids={topic.refs} t={t} />
          <Notice icon={<Info className="size-4 text-accent" aria-hidden />}>{t.sections.notDiagnosis}</Notice>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-subtle">{t.common.related}</p>
            <ul className="space-y-1">
              {related.map((x) => (
                <li key={x.slug}>
                  <Link href={mk(lang, `/${key}/${x.slug}`)} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-fg">
                    {tr(x.title, lang)} <ArrowRight className="size-3.5 shrink-0" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-subtle">{t.common.next}</p>
            {ordered.map((x) => (
              <Link key={x.slug} href={mk(lang, `/${key}/${x.slug}`)} className="block border-b border-line py-3 last:border-0">
                <p className="text-sm font-semibold hover:text-accent">{tr(x.title, lang)}</p>
                <p className="mt-0.5 line-clamp-2 text-xs text-muted">{tr(x.summary, lang)}</p>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </article>
  );
}
