import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { SearchResults } from "@/components/pages/search-results";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/search">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return { ...pageMeta(lang, "/search", t.search.title, t.search.placeholder), robots: { index: false, follow: true } };
}

export default async function SearchPage({ params }: PageProps<"/[lang]/search">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero title={t.search.title} breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.search.title }]} />} />
      <div className="container-x max-w-4xl py-10">
        <Suspense fallback={<div className="h-16 animate-pulse rounded-[1.25rem] bg-surface-2" aria-busy="true" />}>
          <SearchResults />
        </Suspense>
      </div>
    </>
  );
}
