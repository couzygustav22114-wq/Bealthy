import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, HelpCircle, Stethoscope } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale } from "@/lib/i18n/config";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { CrisisBox } from "@/components/content/crisis-box";
import { ContactForm } from "@/components/pages/contact-form";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return pageMeta(lang, "/contact", t.contact.title, t.contact.text);
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const c = t.contact;
  const h = (p: string) => mk(lang, p);
  const ways = [
    { href: h("/faq"), icon: HelpCircle, title: c.faqCta, text: c.faqText },
    { href: h("/specialists"), icon: Stethoscope, title: c.specialistCta, text: c.specialistText },
  ];
  return (
    <>
      <PageHero
        title={c.title}
        text={c.text}
        breadcrumb={<Breadcrumb label={t.common.breadcrumb} items={[{ label: t.nav.home, href: h("/") }, { label: c.title }]} />}
      />
      <div className="container-x grid gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <ContactForm />
        <aside className="flex flex-col gap-4">
          <h2 className="sr-only">{c.otherWays}</h2>
          {ways.map((w) => (
            <Link key={w.href} href={w.href} className="card group flex items-center gap-4 p-5 transition-transform duration-300 hover:-translate-y-0.5">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent/10 text-accent">
                <w.icon className="size-5" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{w.title}</span>
                <span className="block text-sm text-muted">{w.text}</span>
              </span>
              <ArrowRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
          <p className="px-1 text-sm font-semibold">{c.notEmergency}</p>
          <CrisisBox t={t} />
        </aside>
      </div>
    </>
  );
}
