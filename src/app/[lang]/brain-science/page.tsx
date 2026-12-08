import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale, tr } from "@/lib/i18n/config";
import { sections } from "@/content/topics";
import { SectionHub } from "@/components/content/section-views";
import { pageMeta } from "@/lib/seo";

const KEY = "brain-science" as const;

export async function generateMetadata({ params }: PageProps<"/[lang]/brain-science">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const s = sections[KEY];
  return pageMeta(lang, "/brain-science", tr(s.title, lang), tr(s.intro, lang));
}

export default async function Page({ params }: PageProps<"/[lang]/brain-science">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <SectionHub section={KEY} lang={lang} t={getDictionary(lang)} />;
}
