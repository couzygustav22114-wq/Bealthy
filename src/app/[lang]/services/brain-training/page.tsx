import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { References } from "@/components/content/section-views";
import { BrainTraining } from "@/components/services/brain-games";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/brain-training">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services/brain-training", t.training.title, t.training.text);
}

export default async function BrainTrainingPage({ params }: PageProps<"/[lang]/services/brain-training">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.training.title}
        text={t.training.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.services, href: mk(lang, "/services") },
              { label: t.training.title },
            ]}
          />
        }
      />
      <div className="container-x py-10">
        <Notice icon={<Info className="size-4 text-accent" aria-hidden />} className="mb-8">
          {t.training.evidenceNote}
        </Notice>
        <BrainTraining />
        <References ids={["simons2016", "stroop1935"]} t={t} />
      </div>
    </>
  );
}
