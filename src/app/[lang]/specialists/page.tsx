import { notFound } from "next/navigation";
import { FlaskConical, UserPlus } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { SpecialistDirectory } from "@/components/specialists/directory";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/specialists">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/specialists", t.specialists.title, t.specialists.text);
}

export default async function SpecialistsPage({ params }: PageProps<"/[lang]/specialists">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.specialists.title}
        text={t.specialists.text}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.nav.specialists }]} />}
      >
        <ButtonLink href={mk(lang, "/become-specialist")} variant="secondary" size="sm">
          <UserPlus className="size-4" aria-hidden /> {t.nav.becomeSpecialist}
        </ButtonLink>
      </PageHero>
      <div className="container-x py-10">
        <Notice tone="warning" icon={<FlaskConical className="size-4 text-warning" aria-hidden />} className="mb-8">
          {t.common.demoNotice}
        </Notice>
        <SpecialistDirectory />
      </div>
    </>
  );
}
