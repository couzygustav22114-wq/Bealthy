import Link from "next/link";
import { Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import type { Dictionary } from "@/dictionaries/en";
import { href as mk, type Locale } from "@/lib/i18n/config";
import { crisisLines, helplineDirectory } from "@/config/crisis";

export function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const h = (p: string) => mk(lang, p);
  const cols = [
    {
      title: t.footer.explore,
      links: [
        [t.nav.brainScience, "/brain-science"],
        [t.nav.psychology, "/psychology"],
        [t.nav.growth, "/growth"],
        [t.nav.wellness, "/wellness"],
        [t.nav.knowledge, "/knowledge"],
        [t.nav.tests, "/tests"],
      ],
    },
    {
      title: t.footer.services,
      links: [
        [t.nav.specialists, "/specialists"],
        [t.nav.booking, "/booking"],
        [t.nav.brainTraining, "/services/brain-training"],
        [t.nav.mood, "/services/mood"],
        [t.nav.meditation, "/services/meditation"],
        [t.nav.assistant, "/services/assistant"],
        [t.nav.academy, "/services/academy"],
        [t.nav.community, "/services/community"],
      ],
    },
    {
      title: t.footer.company,
      links: [
        [t.nav.about, "/about"],
        [t.nav.becomeSpecialist, "/become-specialist"],
        [t.nav.contact, "/contact"],
        [t.nav.faq, "/faq"],
      ],
    },
    {
      title: t.footer.legal,
      links: [
        [t.nav.privacy, "/legal/privacy"],
        [t.nav.terms, "/legal/terms"],
        [t.nav.disclaimer, "/legal/disclaimer"],
      ],
    },
  ] as const;

  return (
    <footer className="relative mt-24 border-t border-line bg-elevated">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-muted">{t.footer.tagline}</p>
          <p className="mt-6 text-sm text-subtle">{t.brand.slogan}</p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.16em] text-subtle">{c.title}</p>
              <ul className="space-y-2.5 text-sm">
                {c.links.map(([label, p]) => (
                  <li key={p}>
                    <Link href={h(p)} className="text-muted transition-colors hover:text-accent">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-4 py-6 text-xs text-subtle md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl leading-relaxed">{t.footer.disclaimer}</p>
          <div className="flex flex-wrap items-center gap-3">
            {crisisLines.map((c) => (
              <a key={c.key} href={`tel:${c.number}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-muted hover:border-accent/50 hover:text-fg">
                <Phone className="size-3.5" aria-hidden /> {c.number} · {t.crisis[c.key]}
              </a>
            ))}
            <a href={helplineDirectory} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
              findahelpline.com
            </a>
          </div>
        </div>
        <div className="container-x pb-8 text-xs text-subtle">© 2026 BEALTHY. {t.footer.rights}</div>
      </div>
    </footer>
  );
}
