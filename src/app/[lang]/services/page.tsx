import Link from "next/link";
import { notFound } from "next/navigation";
import { Activity, ArrowUpRight, Bot, Brain, Database, GraduationCap, MessagesSquare, SmilePlus, Wind } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Badge, Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { MeshPanel } from "@/components/ui/mesh";
import { Reveal } from "@/components/ui/reveal";
import { integrations } from "@/lib/supabase/config";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services", t.services.title, t.services.text);
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const items = [
    { path: "/brain-science/explorer", title: t.nav.explorer, tag: t.nav.servicesDesc.explorer, text: t.brain.explorerText, icon: Brain, featured: true },
    { path: "/services/brain-training", title: t.nav.brainTraining, tag: t.nav.servicesDesc.brainTraining, text: t.training.text, icon: Activity },
    { path: "/services/mood", title: t.nav.mood, tag: t.nav.servicesDesc.mood, text: t.mood.text, icon: SmilePlus },
    { path: "/services/meditation", title: t.nav.meditation, tag: t.nav.servicesDesc.meditation, text: t.meditation.text, icon: Wind },
    { path: "/services/assistant", title: t.nav.assistant, tag: t.nav.servicesDesc.assistant, text: t.assistant.text, icon: Bot, demo: !integrations.ai },
    { path: "/services/academy", title: t.nav.academy, tag: t.nav.servicesDesc.academy, text: t.academy.text, icon: GraduationCap },
    { path: "/services/community", title: t.nav.community, tag: t.nav.servicesDesc.community, text: t.community.text, icon: MessagesSquare },
  ];
  return (
    <>
      <PageHero
        title={t.services.title}
        text={t.services.text}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.nav.services }]} />}
      />
      <div className="container-x py-10">
        {!integrations.userDataInDb && (
          <Notice icon={<Database className="size-4 text-accent" aria-hidden />} className="mb-8">
            {t.common.localOnly}
          </Notice>
        )}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((s) => {
            const Icon = s.icon;
            const body = (
              <>
                <div className={cn("flex items-start justify-between gap-3", s.featured && "mb-auto pb-10")}>
                  <span className={cn("grid size-12 place-items-center rounded-2xl", s.featured ? "bg-white/20" : "bg-accent/10 text-accent")}>
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <ArrowUpRight className="size-5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
                </div>
                <p className={cn("mt-5 text-xs font-semibold uppercase tracking-[0.14em]", s.featured ? "text-white/80" : "text-accent")}>{s.tag}</p>
                <h2 className={cn("mt-1 font-heading font-bold", s.featured ? "text-3xl md:text-4xl" : "text-xl")}>
                  <Link href={mk(lang, s.path)} className="after:absolute after:inset-0 focus-visible:outline-none">
                    {s.title}
                  </Link>
                </h2>
                <p className={cn("mt-2 leading-relaxed text-muted", s.featured ? "max-w-md text-base" : "text-sm")}>{s.text}</p>
                {s.demo && (
                  <div className="mt-auto pt-4">
                    <Badge tone="warning">{t.common.demoMode}</Badge>
                  </div>
                )}
              </>
            );
            return (
              <li key={s.path} className={cn(s.featured && "sm:col-span-2 lg:col-span-3")}>
                <Reveal className="h-full">
                  {s.featured ? (
                    <MeshPanel className="group relative flex h-full min-h-[19rem] flex-col justify-end rounded-3xl p-7 shadow-[0_30px_70px_-30px_rgb(47_111_228/0.7)] transition-transform duration-300 hover:-translate-y-1 md:p-10">
                      <Brain className="pointer-events-none absolute -right-10 -top-10 size-72 text-white/10" strokeWidth={0.75} aria-hidden />
                      <div className="relative flex h-full flex-col">{body}</div>
                    </MeshPanel>
                  ) : (
                    <article className="card group relative flex h-full flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--glow)]">
                      {body}
                    </article>
                  )}
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
