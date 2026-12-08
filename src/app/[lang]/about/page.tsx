import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Brain, Check, FlaskConical, HeartHandshake, Languages, Leaf, Lock, ShieldCheck, Sprout, X } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr } from "@/lib/i18n/config";
import { sectionList } from "@/content/topics";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { MeshPanel } from "@/components/ui/mesh";
import { Reveal } from "@/components/ui/reveal";
import { pageMeta } from "@/lib/seo";

const ICONS = { Brain, HeartHandshake, Sprout, Leaf } as const;
const VALUE_ICONS = [FlaskConical, ShieldCheck, Lock, Languages];

export async function generateMetadata({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/about", t.about.title, t.about.missionText);
}

export default async function AboutPage({ params }: PageProps<"/[lang]/about">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const a = t.about;
  const h = (p: string) => mk(lang, p);

  return (
    <>
      <PageHero
        eyebrow={a.eyebrow}
        title={a.title}
        text={t.brand.slogan}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: h("/") }, { label: a.title }]} />}
      />

      <section className="container-x grid gap-6 py-14 md:grid-cols-2 md:py-20">
        {[
          { k: "m", title: a.mission, text: a.missionText },
          { k: "v", title: a.vision, text: a.visionText },
        ].map((x) => (
          <Reveal key={x.k}>
            <div className="card h-full p-8 md:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{x.title}</p>
              <p className="mt-4 font-heading text-2xl font-semibold leading-snug md:text-[1.7rem]">{x.text}</p>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="container-x" aria-labelledby="pillars-h">
        <h2 id="pillars-h" className="mb-8 font-heading text-3xl font-bold">
          {a.pillars}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sectionList.map((s) => {
            const Icon = ICONS[s.icon];
            return (
              <Reveal key={s.key}>
                <Link href={h(`/${s.key}`)} className="card group flex h-full flex-col p-6 transition-transform duration-300 hover:-translate-y-1">
                  <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <p className="mt-5 font-heading text-lg font-bold">{tr(s.title, lang)}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-muted">{tr(s.intro, lang)}</p>
                  <ArrowRight className="mt-auto size-4 translate-y-4 text-accent transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="container-x grid gap-6 py-14 md:py-20 lg:grid-cols-2">
        <Reveal>
          <div className="card h-full p-8">
            <h2 className="font-heading text-xl font-bold">{a.whatIs}</h2>
            <ul className="mt-5 space-y-3">
              {a.whatIsList.map((x) => (
                <li key={x} className="flex gap-3 text-muted">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-2/15 text-accent-2">
                    <Check className="size-3.5" aria-hidden />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal>
          <div className="card h-full p-8">
            <h2 className="font-heading text-xl font-bold">{a.whatIsNot}</h2>
            <ul className="mt-5 space-y-3">
              {a.whatIsNotList.map((x) => (
                <li key={x} className="flex gap-3 text-muted">
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-danger/10 text-danger">
                    <X className="size-3.5" aria-hidden />
                  </span>
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="container-x" aria-labelledby="values-h">
        <h2 id="values-h" className="mb-8 font-heading text-3xl font-bold">
          {a.values}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {a.valuesList.map((v, i) => {
            const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
            return (
              <Reveal key={v.t}>
                <div className="card h-full p-6">
                  <Icon className="size-6 text-accent" aria-hidden />
                  <p className="mt-4 font-semibold">{v.t}</p>
                  <p className="mt-1.5 text-sm text-muted">{v.d}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="container-x grid gap-6 py-14 md:py-20 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <div className="card h-full p-8">
            <h2 className="font-heading text-xl font-bold">{a.standards}</h2>
            <ol className="mt-5 space-y-4">
              {a.standardsList.map((x, i) => (
                <li key={x} className="flex gap-4 text-muted">
                  <span className="font-heading text-lg font-bold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pt-0.5">{x}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
        <Reveal>
          <MeshPanel className="h-full rounded-3xl p-8">
            <h2 className="font-heading text-xl font-bold">{a.partnerships}</h2>
            <p className="mt-3 leading-relaxed text-muted">{a.partnershipsText}</p>
            <ButtonLink href={`${h("/contact")}?topic=1`} className="mt-8">
              {a.contactCta} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
          </MeshPanel>
        </Reveal>
      </section>
    </>
  );
}
