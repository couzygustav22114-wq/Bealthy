import { notFound } from "next/navigation";
import { HeartPulse } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { References } from "@/components/content/section-views";
import { BreathingExercise, GuidedPractices, MeditationLoginHint } from "@/components/services/breathing";
import { breathingRefs, guidedPractices } from "@/content/meditation";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/meditation">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services/meditation", t.meditation.title, t.meditation.text);
}

export default async function MeditationPage({ params }: PageProps<"/[lang]/services/meditation">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const refs = [...new Set([...breathingRefs, ...guidedPractices.flatMap((g) => g.refs)])];
  return (
    <>
      <PageHero
        title={t.meditation.title}
        text={t.meditation.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.services, href: mk(lang, "/services") },
              { label: t.meditation.title },
            ]}
          />
        }
      />
      <div className="container-x flex flex-col gap-14 py-10">
        <Notice icon={<HeartPulse className="size-4 text-accent" aria-hidden />}>{t.meditation.notTreatment}</Notice>
        <div className="flex flex-col gap-4">
          <BreathingExercise />
          <MeditationLoginHint />
        </div>
        <GuidedPractices />
        <References ids={refs} t={t} />
      </div>
    </>
  );
}
