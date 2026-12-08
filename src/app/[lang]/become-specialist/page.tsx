import { notFound } from "next/navigation";
import { CheckCircle2, ClipboardList, FileCheck2, SearchCheck, UserCheck } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { ApplicationForm } from "@/components/specialists/application-form";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/become-specialist">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/become-specialist", t.becomeSpecialist.title, t.becomeSpecialist.text);
}

const icons = [ClipboardList, FileCheck2, SearchCheck, UserCheck];

export default async function BecomeSpecialistPage({ params }: PageProps<"/[lang]/become-specialist">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const b = t.becomeSpecialist;
  return (
    <>
      <PageHero
        title={b.title}
        text={b.text}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.nav.specialists, href: mk(lang, "/specialists") }, { label: t.nav.becomeSpecialist }]} />}
      />
      <div className="container-x grid gap-8 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid content-start gap-6">
          <section className="card p-6 sm:p-8">
            <h2 className="font-heading text-xl font-bold">{b.howItWorks}</h2>
            <ol className="relative mt-6 grid gap-6">
              <span aria-hidden className="absolute bottom-6 left-5 top-6 w-px bg-gradient-to-b from-accent via-accent-2 to-transparent" />
              {b.steps.map((s, i) => {
                const I = icons[i];
                return (
                  <li key={s} className="relative flex gap-4">
                    <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line bg-bg text-accent">
                      <I className="size-4" aria-hidden />
                    </span>
                    <div>
                      <p className="font-heading font-semibold">
                        <span className="mr-1.5 text-subtle">{i + 1}.</span>
                        {s}
                      </p>
                      <p className="mt-1 text-sm text-muted">{b.stepsText[i]}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
          <section className="mesh-panel grain relative overflow-hidden rounded-[1.5rem] p-6 sm:p-8">
            <h2 className="relative font-heading text-xl font-bold">{b.requirements}</h2>
            <ul className="relative mt-5 grid gap-3">
              {b.requirementsList.map((r) => (
                <li key={r} className="flex gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {r}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <ApplicationForm />
      </div>
    </>
  );
}
