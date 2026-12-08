import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { TestsBrowser } from "@/components/tests/tests-browser";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/tests">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/tests", t.tests.title, t.tests.text);
}

export default async function TestsPage({ params }: PageProps<"/[lang]/tests">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero title={t.tests.title} text={t.tests.text} breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.nav.tests }]} />} />
      <div className="container-x py-10">
        <Notice icon={<Info className="size-4 text-accent" aria-hidden />} className="mb-8">
          {t.tests.disclaimer}
        </Notice>
        <TestsBrowser />
      </div>
    </>
  );
}
