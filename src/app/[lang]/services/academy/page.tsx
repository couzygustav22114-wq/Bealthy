import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { CourseGrid } from "@/components/services/academy";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/academy">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services/academy", t.academy.title, t.academy.text);
}

export default async function AcademyPage({ params }: PageProps<"/[lang]/services/academy">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.academy.title}
        text={t.academy.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.services, href: mk(lang, "/services") },
              { label: t.academy.title },
            ]}
          />
        }
      />
      <div className="container-x py-10">
        <Notice icon={<Info className="size-4 text-accent" aria-hidden />} className="mb-8">
          {t.academy.reviewNote} {t.academy.videoPlaceholder}
        </Notice>
        <CourseGrid />
      </div>
    </>
  );
}
