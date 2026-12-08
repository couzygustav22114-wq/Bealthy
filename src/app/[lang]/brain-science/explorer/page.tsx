import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr } from "@/lib/i18n/config";
import { brainRegions } from "@/content/brain-regions";
import { getTopic, sections } from "@/content/topics";
import { getRefs } from "@/content/references";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { BrainExplorer, type RegionExtras } from "@/components/brain/brain-explorer";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/brain-science/explorer">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/brain-science/explorer", t.brain.explorerTitle, t.brain.explorerText);
}

export default async function ExplorerPage({ params }: PageProps<"/[lang]/brain-science/explorer">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const extras: RegionExtras = Object.fromEntries(
    brainRegions.map((r) => [
      r.id,
      {
        topics: r.topics.flatMap(({ section, slug }) => {
          const topic = getTopic(section, slug);
          return topic ? [{ href: mk(lang, `/${section}/${slug}`), title: tr(topic.title, lang) }] : [];
        }),
        refs: getRefs(r.refs),
      },
    ]),
  );
  return (
    <>
      <PageHero
        title={t.brain.explorerTitle}
        text={t.brain.explorerText}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: tr(sections["brain-science"].title, lang), href: mk(lang, "/brain-science") },
              { label: t.brain.explorerTitle },
            ]}
          />
        }
      />
      <div className="container-x py-10">
        <BrainExplorer extras={extras} modelUrl={process.env.NEXT_PUBLIC_BRAIN_MODEL_URL || undefined} />
      </div>
    </>
  );
}
