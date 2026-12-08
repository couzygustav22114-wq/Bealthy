import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { MoodTracker } from "@/components/services/mood-tracker";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/mood">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services/mood", t.mood.title, t.mood.text);
}

export default async function MoodPage({ params }: PageProps<"/[lang]/services/mood">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.mood.title}
        text={t.mood.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.services, href: mk(lang, "/services") },
              { label: t.mood.title },
            ]}
          />
        }
      />
      <div className="container-x py-10">
        <Notice icon={<Lock className="size-4 text-accent" aria-hidden />} className="mb-8">
          {t.mood.privacy}
        </Notice>
        <MoodTracker />
      </div>
    </>
  );
}
