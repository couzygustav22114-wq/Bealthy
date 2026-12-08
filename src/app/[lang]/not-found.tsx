"use client";
import Link from "next/link";
import { ArrowRight, Home, Search } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { ButtonLink } from "@/components/ui/button";
import { MeshPanel } from "@/components/ui/mesh";

export default function NotFound() {
  const { t, href } = useI18n();
  const links = [
    { href: href("/brain-science"), label: t.nav.brainScience },
    { href: href("/psychology"), label: t.nav.psychology },
    { href: href("/tests"), label: t.nav.tests },
    { href: href("/specialists"), label: t.nav.specialists },
    { href: href("/faq"), label: t.nav.faq },
  ];
  return (
    <section className="container-x py-10">
      <MeshPanel className="flex flex-col items-center rounded-[2rem] px-6 py-16 text-center md:py-24">
        <p className="font-heading text-[clamp(5rem,16vw,10rem)] font-bold leading-none tracking-tight text-white/90">404</p>
        <h1 className="mt-4 font-heading text-3xl font-bold md:text-4xl">{t.common.notFoundTitle}</h1>
        <p className="mt-3 max-w-md text-muted">{t.common.notFoundBody}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={href("/")}>
            <Home className="size-4" aria-hidden /> {t.nav.home}
          </ButtonLink>
          <Link href={href("/search")} className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-2.5 font-semibold backdrop-blur-sm transition-colors hover:bg-white/20">
            <Search className="size-4" aria-hidden /> {t.search.title}
          </Link>
        </div>
      </MeshPanel>
      <nav aria-label={t.nav.home} className="mt-8 flex flex-wrap justify-center gap-2">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="group inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium transition-colors hover:border-accent/50 hover:text-accent">
            {l.label} <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        ))}
      </nav>
    </section>
  );
}
