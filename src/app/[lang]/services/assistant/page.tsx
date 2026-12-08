import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { AssistantChat } from "@/components/services/assistant-chat";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services/assistant">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/services/assistant", t.assistant.title, t.assistant.text);
}

export default async function AssistantPage({ params }: PageProps<"/[lang]/services/assistant">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.assistant.title}
        text={t.assistant.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.services, href: mk(lang, "/services") },
              { label: t.assistant.title },
            ]}
          />
        }
      />
      <div className="container-x py-10">
        <AssistantChat />
      </div>
    </>
  );
}
