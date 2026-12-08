import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Clock, FileText, Languages, ListChecks, Scale } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr } from "@/lib/i18n/config";
import { getTest, tests } from "@/content/tests";
import { getTopic } from "@/content/topics";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { References } from "@/components/content/section-views";
import { TestRunner } from "@/components/tests/test-runner";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return tests.map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tests/[slug]">) {
  const { lang, slug } = await params;
  const test = getTest(slug);
  if (!isLocale(lang) || !test) return {};
  return pageMeta(lang, `/tests/${slug}`, tr(test.title, lang), tr(test.summary, lang));
}

async function TestContent({ params }: { params: PageProps<"/[lang]/tests/[slug]">["params"] }) {
  const { lang, slug } = await params;
  const test = getTest(slug);
  if (!isLocale(lang) || !test) notFound();
  const t = getDictionary(lang);
  const qCount = test.kind === "digit-span" || test.kind === "stroop" ? null : test.questions.length;
  const recommendations = test.recommend
    .map((r) => {
      const topic = getTopic(r.section, r.slug);
      return topic ? { href: mk(lang, `/${r.section}/${r.slug}`), title: tr(topic.title, lang) } : null;
    })
    .filter((x): x is { href: string; title: string } => !!x);

  return (
    <>
      <PageHero
        title={tr(test.title, lang)}
        text={tr(test.summary, lang)}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.nav.tests, href: mk(lang, "/tests") }, { label: tr(test.title, lang) }]} />}
      >
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 backdrop-blur-sm">
            <Clock className="size-3.5" aria-hidden /> {test.minutes} {t.common.minutes}
          </span>
          {qCount && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 backdrop-blur-sm">
              <ListChecks className="size-3.5" aria-hidden /> {qCount} {t.tests.questions}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 backdrop-blur-sm">{t.tests.categories[test.category]}</span>
        </div>
      </PageHero>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <TestRunner slug={test.slug} recommendations={recommendations} />
          <References ids={test.refs} t={t} />
        </div>
        <aside className="grid content-start gap-4 lg:sticky lg:top-28 lg:self-start">
          <div className="card p-5">
            <p className="flex items-center gap-2 font-heading font-semibold">
              <FileText className="size-4 text-accent" aria-hidden /> {t.common.learnMore}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{tr(test.intro, lang)}</p>
          </div>
          <div className="card p-5">
            <p className="flex items-center gap-2 font-heading font-semibold">
              <Scale className="size-4 text-accent" aria-hidden /> {t.tests.license}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted">{tr(test.license, lang)}</p>
            {test.unofficialMn && lang === "mn" && (
              <p className="mt-3 flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-xs text-warning">
                <Languages className="mt-0.5 size-3.5 shrink-0" aria-hidden /> {t.tests.unofficialTranslation}
              </p>
            )}
          </div>
          <Notice>{t.tests.disclaimer}</Notice>
        </aside>
      </div>
    </>
  );
}

export default function TestPage(props: PageProps<"/[lang]/tests/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TestContent params={props.params} />
    </Suspense>
  );
}
