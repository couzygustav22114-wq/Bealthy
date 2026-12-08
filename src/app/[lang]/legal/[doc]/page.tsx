import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, FileText, Scale } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr, type Locale } from "@/lib/i18n/config";
import { PERSONAL_DATA_LAW_URL, isLegalKey, legalDocs, legalKeys } from "@/content/legal";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return legalKeys.map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/legal/[doc]">) {
  const { lang, doc } = await params;
  if (!isLocale(lang) || !isLegalKey(doc)) return {};
  const d = legalDocs[doc];
  return pageMeta(lang, `/legal/${doc}`, tr(d.title, lang), tr(d.intro, lang));
}

function formatDate(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang === "mn" ? "mn-MN" : "en-GB", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(iso));
}

async function LegalContent({ params }: { params: PageProps<"/[lang]/legal/[doc]">["params"] }) {
  const { lang, doc } = await params;
  if (!isLocale(lang) || !isLegalKey(doc)) notFound();
  const t = getDictionary(lang);
  const d = legalDocs[doc];
  return (
    <>
      <PageHero
        title={tr(d.title, lang)}
        text={tr(d.intro, lang)}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.footer.legal }, { label: tr(d.title, lang) }]} />}
      >
        <p className="text-sm text-white/80">
          {t.legal.updated}: <time dateTime={d.updated}>{formatDate(d.updated, lang)}</time>
        </p>
      </PageHero>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <nav aria-label={t.legal.contents} className="card p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-subtle">{t.legal.contents}</p>
            <ol className="space-y-1.5 text-sm">
              {d.sections.map((s, i) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="flex gap-2 rounded-lg px-2 py-1 text-muted transition-colors hover:bg-surface-2 hover:text-fg">
                    <span className="font-mono text-xs text-subtle">{i + 1}.</span> {tr(s.h, lang)}
                  </a>
                </li>
              ))}
            </ol>
            <p className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-subtle">{t.legal.otherDocs}</p>
            <ul className="space-y-1 text-sm">
              {legalKeys.map((k) => (
                <li key={k}>
                  <Link
                    href={mk(lang, `/legal/${k}`)}
                    aria-current={k === doc ? "page" : undefined}
                    className={cn("flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors", k === doc ? "bg-accent/10 font-semibold text-accent" : "text-muted hover:bg-surface-2 hover:text-fg")}
                  >
                    <FileText className="size-4" aria-hidden /> {tr(legalDocs[k].title, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <article className="min-w-0">
          <Notice tone="warning" icon={<Scale className="size-5 text-warning" aria-hidden />} className="mb-8">
            <p className="font-semibold text-fg">{t.legal.draftTitle}</p>
            <p className="mt-1">{t.legal.draftNote}</p>
          </Notice>
          <div className="card p-6 md:p-10">
            {d.sections.map((s, i) => (
              <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-28 border-b border-line py-7 first:pt-0 last:border-0 last:pb-0">
                <h2 id={`${s.id}-h`} className="font-heading text-xl font-bold">
                  <span className="mr-2 text-accent">{i + 1}.</span>
                  {tr(s.h, lang)}
                </h2>
                {s.p.map((p) => (
                  <p key={p.en.slice(0, 40)} className="mt-3 leading-relaxed text-muted">
                    {tr(p, lang)}
                  </p>
                ))}
                {doc === "privacy" && s.id === "rights" && (
                  <a href={PERSONAL_DATA_LAW_URL} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm text-accent hover:underline">
                    {t.legal.lawLink} <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                )}
              </section>
            ))}
          </div>
        </article>
      </div>
    </>
  );
}

export default function LegalPage(props: PageProps<"/[lang]/legal/[doc]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <LegalContent params={props.params} />
    </Suspense>
  );
}
