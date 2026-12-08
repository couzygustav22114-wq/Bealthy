import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr } from "@/lib/i18n/config";
import { faqGroups, faqs, type FaqGroup } from "@/content/faq";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { MeshPanel } from "@/components/ui/mesh";
import { FaqList, type FaqView } from "@/components/pages/faq-list";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/faq", t.faq.title, t.faq.text);
}

export default async function FaqPage({ params }: PageProps<"/[lang]/faq">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const items: FaqView[] = faqs.map((x) => ({
    id: x.id,
    group: x.group,
    q: tr(x.q, lang),
    a: tr(x.a, lang),
    links: (x.links ?? []).map((l) => ({ href: mk(lang, l.path), label: tr(l.label, lang) })),
  }));
  const groups = (Object.keys(faqGroups) as FaqGroup[]).map((k) => ({ key: k, label: tr(faqGroups[k], lang) }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        title={t.faq.title}
        text={t.faq.text}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.faq.title }]} />}
      />
      <div className="container-x py-10">
        <FaqList items={items} groups={groups} />
        <MeshPanel className="mt-12 flex flex-col gap-6 rounded-3xl p-8 md:flex-row md:items-center md:justify-between md:p-10">
          <div>
            <h2 className="font-heading text-2xl font-bold">{t.faq.stillQuestions}</h2>
            <p className="mt-2 text-muted">{t.faq.stillText}</p>
          </div>
          <ButtonLink href={mk(lang, "/contact")} className="self-start md:self-auto">
            {t.nav.contact} <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
        </MeshPanel>
      </div>
    </>
  );
}
