import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { Community } from "@/components/services/community";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/community">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services/community", t.community.title, t.community.text);
}

export default async function CommunityPage({ params }: PageProps<"/[lang]/services/community">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.community.title}
        text={t.community.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.services, href: mk(lang, "/services") },
              { label: t.community.title },
            ]}
          />
        }
      />
      <div className="container-x py-10">
        <Community />
      </div>
    </>
  );
}
