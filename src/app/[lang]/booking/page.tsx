import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FlaskConical } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, Notice, PageHero } from "@/components/ui/primitives";
import { BookingPageClient } from "@/components/booking/booking-wizard";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/booking">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return { ...pageMeta(lang, "/booking", t.booking.title, t.booking.text), robots: { index: false } };
}

export default async function BookingPage({ params }: PageProps<"/[lang]/booking">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  return (
    <>
      <PageHero
        title={t.booking.title}
        text={t.booking.text}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[{ label: t.nav.home, href: mk(lang, "/") }, { label: t.nav.specialists, href: mk(lang, "/specialists") }, { label: t.booking.title }]}
          />
        }
      />
      <div className="container-x py-10">
        <Notice tone="warning" icon={<FlaskConical className="size-4 text-warning" aria-hidden />} className="mb-8">
          {t.common.demoNotice}
        </Notice>
        <Suspense fallback={<div className="card h-[520px] animate-pulse" aria-busy="true" />}>
          <BookingPageClient />
        </Suspense>
      </div>
    </>
  );
}
