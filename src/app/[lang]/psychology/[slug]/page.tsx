import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale, tr } from "@/lib/i18n/config";
import { getTopic, sections } from "@/content/topics";
import { TopicView } from "@/components/content/section-views";
import { pageMeta } from "@/lib/seo";

const KEY = "psychology" as const;

export function generateStaticParams() {
  return sections[KEY].topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/psychology/[slug]">) {
  const { lang, slug } = await params;
  const topic = getTopic(KEY, slug);
  if (!isLocale(lang) || !topic) return {};
  return pageMeta(lang, `/psychology/${slug}`, tr(topic.title, lang), tr(topic.summary, lang));
}

async function PageContent({ params }: { params: PageProps<"/[lang]/psychology/[slug]">["params"] }) {
  const { lang, slug } = await params;
  if (!isLocale(lang) || !getTopic(KEY, slug)) notFound();
  return <TopicView section={KEY} slug={slug} lang={lang} t={getDictionary(lang)} />;
}

export default function Page(props: PageProps<"/[lang]/psychology/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent params={props.params} />
    </Suspense>
  );
}
