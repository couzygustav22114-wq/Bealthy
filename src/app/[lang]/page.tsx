import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Brain, Clock, Gamepad2, Grid3x3, Puzzle, ScanEye, Search, ShieldCheck, Sparkles } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr } from "@/lib/i18n/config";
import { sectionList, sections } from "@/content/topics";
import { articles, research } from "@/content/articles";
import { demoSpecialists } from "@/content/specialists";
import { tests } from "@/content/tests";
import { ButtonLink } from "@/components/ui/button";
import { Badge, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { ArticleCard, CategoryCard, ResearchCard, SpecialistCard, TestCard } from "@/components/cards/cards";
import { HeroBrain } from "@/components/home/hero-brain";
import { NewsletterForm } from "@/components/home/newsletter-form";
import { MeshPanel } from "@/components/ui/mesh";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const h = (p: string) => mk(lang, p);
  const featured = articles.filter((a) => a.featured).slice(0, 3);
  const brainTopics = sections["brain-science"].topics.slice(0, 6);
  const psychTopics = sections.psychology.topics.filter((x) => ["emotions", "stress", "anxiety", "relationships", "personality", "mindfulness"].includes(x.slug));
  const homeTests = ["big-five", "perceived-stress", "digit-span", "reasoning"].map((s) => tests.find((x) => x.slug === s)!);

  return (
    <>
      {/* HERO */}
      <section className="container-x max-w-[1440px] pt-3 md:pt-4">
        <MeshPanel className="rounded-[2rem] shadow-[0_40px_100px_-30px_rgb(47_111_228/0.6)] md:rounded-[2.5rem]">
          <div className="relative grid min-h-[calc(100svh-6rem)] items-center gap-4 px-6 pb-10 pt-6 md:px-12 lg:grid-cols-[1.05fr_1fr] lg:px-16 lg:py-0">
            <div className="relative z-10 order-2 lg:order-1">
              <Reveal>
                <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[0.7rem] font-medium backdrop-blur-sm sm:text-xs">
                  <Sparkles className="size-3.5" aria-hidden /> {t.home.eyebrow}
                </p>
              </Reveal>
              <Reveal>
                <h1 className="font-heading text-[2.5rem] font-extrabold leading-[1.04] sm:text-6xl lg:text-[4rem]">
                  <span className="block">{t.home.heroTitle}</span>
                  <span className="block text-white/80">{t.home.heroTitle2}</span>
                </h1>
              </Reveal>
              <Reveal>
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.home.heroText}</p>
              </Reveal>
              <Reveal>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href={h("/brain-science")} size="lg">
                    {t.home.ctaExplore} <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                  <ButtonLink href={h("/specialists")} size="lg" variant="secondary" className="backdrop-blur-sm">
                    <Search className="size-4" aria-hidden /> {t.home.ctaSpecialist}
                  </ButtonLink>
                </div>
              </Reveal>
              <Reveal>
                <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/25 pt-6">
                  {t.home.heroStats.map((s) => (
                    <div key={s.label}>
                      <dt className="sr-only">{s.label}</dt>
                      <dd className="font-heading text-2xl font-bold">{s.value}</dd>
                      <dd className="mt-1 text-xs leading-snug text-subtle">{s.label}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>
            <div className="relative order-1 h-[34svh] min-h-64 lg:order-2 lg:h-[78svh]">
              <HeroBrain />
              <Link
                href={h("/brain-science/explorer")}
                className="absolute bottom-2 right-2 hidden items-center gap-3 rounded-2xl border border-white/30 bg-white/15 px-4 py-3 text-sm backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/25 md:flex lg:bottom-14"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-white/20">
                  <Brain className="size-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{t.nav.explorer}</span>
                  <span className="block text-xs text-muted">{t.nav.servicesDesc.explorer}</span>
                </span>
              </Link>
            </div>
          </div>
        </MeshPanel>
      </section>

      {/* CATEGORIES */}
      <section className="container-x py-20 md:py-28" aria-labelledby="cat-h">
        <Reveal>
          <SectionHeading eyebrow="01" title={t.home.categoriesTitle} text={t.home.categoriesText} />
        </Reveal>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sectionList.map((s, i) => (
            <Reveal key={s.key} delay={i * 0.06}>
              <CategoryCard s={s} lang={lang} t={t} index={i} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* FEATURED ARTICLES */}
      <section className="container-x py-12 md:py-16">
        <Reveal>
          <SectionHeading
            eyebrow="02"
            title={t.home.featuredTitle}
            text={t.home.featuredText}
            action={
              <ButtonLink href={h("/knowledge")} variant="ghost" size="sm">
                {t.common.viewAll} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.06}>
              <ArticleCard a={a} lang={lang} t={t} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* RESEARCH */}
      <section className="relative py-20 md:py-24">
        <div className="absolute inset-0 border-y border-line bg-elevated" aria-hidden />
        <div className="container-x relative">
          <Reveal>
            <SectionHeading eyebrow="03" title={t.home.researchTitle} text={t.home.researchText} />
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {research.slice(0, 6).map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 0.06}>
                <ResearchCard r={r} lang={lang} t={t} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BRAIN SCIENCE INTRO */}
      <section className="container-x grid items-center gap-12 py-20 md:py-28 lg:grid-cols-2">
        <Reveal>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-line bg-[radial-gradient(circle_at_50%_45%,rgba(64,201,232,0.18),transparent_60%)]">
            <div className="grid-bg absolute inset-0 opacity-50" aria-hidden />
            <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <circle key={i} cx="200" cy="200" r={60 + i * 32} fill="none" stroke="var(--accent)" strokeOpacity={0.18 - i * 0.025} strokeDasharray="2 6" />
              ))}
            </svg>
            <div className="absolute inset-0 grid place-items-center">
              <div className="relative grid size-40 place-items-center rounded-full border border-accent/30 bg-accent/10 shadow-[var(--glow)]">
                <Brain className="size-20 text-accent" strokeWidth={1} aria-hidden />
              </div>
            </div>
            <div className="absolute inset-x-6 bottom-6 grid grid-cols-2 gap-3 text-xs">
              {brainTopics.slice(0, 4).map((x) => (
                <Link key={x.slug} href={h(`/brain-science/${x.slug}`)} className="glass rounded-xl px-3 py-2.5 font-medium transition-colors hover:border-accent/50">
                  {tr(x.title, lang)}
                </Link>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">04 · {t.nav.brainScience}</p>
          <h2 className="font-heading text-3xl font-bold leading-tight md:text-4xl">{t.home.brainTitle}</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">{t.home.brainText}</p>
          <ul className="mt-8 grid gap-2 sm:grid-cols-2">
            {brainTopics.map((x) => (
              <li key={x.slug}>
                <Link href={h(`/brain-science/${x.slug}`)} className="flex items-center gap-2 rounded-xl border border-line px-4 py-3 text-sm transition-colors hover:border-accent/50 hover:text-accent">
                  <span className="size-1.5 rounded-full bg-accent" aria-hidden /> {tr(x.title, lang)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={h("/brain-science/explorer")}>
              <ScanEye className="size-4" aria-hidden /> {t.home.brainCta}
            </ButtonLink>
            <ButtonLink href={h("/brain-science")} variant="secondary">
              {t.common.learnMore}
            </ButtonLink>
          </div>
        </Reveal>
      </section>

      {/* PSYCHOLOGY INTRO */}
      <section className="container-x py-12 md:py-16">
        <div className="card relative overflow-hidden p-8 md:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-mint/10 blur-3xl" aria-hidden />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_1.2fr]">
            <Reveal>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-2">05 · {t.nav.psychology}</p>
              <h2 className="font-heading text-3xl font-bold leading-tight md:text-4xl">{t.home.psychTitle}</h2>
              <p className="mt-5 text-lg leading-relaxed text-muted">{t.home.psychText}</p>
              <ButtonLink href={h("/psychology")} variant="outline" className="mt-8">
                {t.common.learnMore} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            </Reveal>
            <div className="grid gap-3 sm:grid-cols-2">
              {psychTopics.map((x, i) => (
                <Reveal key={x.slug} delay={i * 0.04}>
                  <Link href={h(`/psychology/${x.slug}`)} className="group block h-full rounded-2xl border border-line bg-bg/40 p-5 transition-colors hover:border-accent-2/50">
                    <p className="font-heading font-semibold group-hover:text-accent-2">{tr(x.title, lang)}</p>
                    <p className="mt-1.5 line-clamp-2 text-sm text-muted">{tr(x.summary, lang)}</p>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SPECIALISTS */}
      <section className="container-x py-20 md:py-24">
        <Reveal>
          <SectionHeading
            eyebrow="06"
            title={t.home.specialistTitle}
            text={t.home.specialistText}
            action={
              <ButtonLink href={h("/specialists")} variant="ghost" size="sm">
                {t.common.viewAll} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            }
          />
        </Reveal>
        <div className="mb-5 flex items-start gap-2 text-sm text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <p>{t.common.demoNotice}</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {demoSpecialists.slice(0, 3).map((s, i) => (
            <Reveal key={s.id} delay={i * 0.06}>
              <SpecialistCard s={s} lang={lang} t={t} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* TESTS */}
      <section className="relative py-20 md:py-24">
        <div className="absolute inset-0 border-y border-line bg-elevated" aria-hidden />
        <div className="container-x relative">
          <Reveal>
            <SectionHeading
              eyebrow="07"
              title={t.home.testsTitle}
              text={t.home.testsText}
              action={
                <ButtonLink href={h("/tests")} variant="ghost" size="sm">
                  {t.common.viewAll} <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              }
            />
          </Reveal>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {homeTests.map((x, i) => (
              <Reveal key={x.slug} delay={i * 0.05}>
                <TestCard test={x} lang={lang} t={t} />
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-xs text-subtle">{t.tests.disclaimer}</p>
        </div>
      </section>

      {/* GROWTH + WELLNESS */}
      <section className="container-x grid gap-6 py-20 md:py-28 lg:grid-cols-2">
        {(["growth", "wellness"] as const).map((k, i) => {
          const s = sections[k];
          return (
            <Reveal key={k} delay={i * 0.08}>
              <div className="card flex h-full flex-col p-8">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent">0{8 + i} · {tr(s.title, lang)}</p>
                <h2 className="font-heading text-2xl font-bold md:text-3xl">{k === "growth" ? t.home.growthTitle : t.home.wellnessTitle}</h2>
                <p className="mt-3 text-muted">{k === "growth" ? t.home.growthText : t.home.wellnessText}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {s.topics.slice(0, 8).map((x) => (
                    <Link key={x.slug} href={h(`/${k}/${x.slug}`)} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-fg">
                      {tr(x.title, lang)}
                    </Link>
                  ))}
                </div>
                <div className="mt-auto pt-8">
                  <ButtonLink href={h(`/${k}`)} variant="secondary" size="sm">
                    {t.common.viewAll} <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          );
        })}
      </section>

      {/* BRAIN TRAINING */}
      <section className="container-x">
        <Reveal>
          <MeshPanel className="rounded-[2rem] p-8 md:p-12">
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <Badge tone="mint" className="mb-4">
                  <Clock className="size-3" aria-hidden /> 5 {t.common.minutes}
                </Badge>
                <h2 className="font-heading text-3xl font-bold md:text-4xl">{t.home.trainingTitle}</h2>
                <p className="mt-4 text-lg text-muted">{t.home.trainingText}</p>
                <ButtonLink href={h("/services/brain-training")} className="mt-8">
                  <Gamepad2 className="size-4" aria-hidden /> {t.home.trainingCta}
                </ButtonLink>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: Grid3x3, label: t.training.memory, desc: t.training.memoryDesc },
                  { icon: ScanEye, label: t.training.attention, desc: t.training.attentionDesc },
                  { icon: Puzzle, label: t.training.pattern, desc: t.training.patternDesc },
                  { icon: Brain, label: t.training.logic, desc: t.training.logicDesc },
                ].map((g) => (
                  <div key={g.label} className="rounded-2xl border border-white/25 bg-white/10 p-4 backdrop-blur-sm transition-transform hover:-translate-y-1">
                    <g.icon className="size-5" aria-hidden />
                    <p className="mt-3 font-semibold">{g.label}</p>
                    <p className="mt-1 text-xs text-muted">{g.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </MeshPanel>
        </Reveal>
      </section>

      {/* NEWSLETTER */}
      <section className="container-x py-20 md:py-28">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">{t.home.newsletterTitle}</h2>
            <p className="mt-4 text-muted">{t.home.newsletterText}</p>
            <div className="mx-auto mt-8 max-w-lg text-left">
              <NewsletterForm />
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
