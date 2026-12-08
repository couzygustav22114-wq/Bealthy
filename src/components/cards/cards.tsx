import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Brain,
  Clock,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  Leaf,
  MapPin,
  Moon,
  Phone,
  ShieldAlert,
  Sparkles,
  Sprout,
  Target,
  Video,
  Wind,
  Building2,
} from "lucide-react";
import type { Article } from "@/content/articles";
import type { Research } from "@/content/articles";
import type { Specialist } from "@/content/specialists";
import type { Test } from "@/content/tests";
import type { Section } from "@/content/topics";
import { references } from "@/content/references";
import type { Dictionary } from "@/dictionaries/en";
import { formatDate, formatMNT, href as mk, tr, type Locale } from "@/lib/i18n/config";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const coverIcons = { Brain, Moon, Activity, Sparkles, HeartPulse, BookOpen, Wind, Target };
export const sectionIcons = { Brain, HeartHandshake, Sprout, Leaf };

/** Generative cover art: gradient + neural lines. Replaces stock photos until editorial images exist. */
export function ArticleCover({ cover, className, large }: { cover: Article["cover"]; className?: string; large?: boolean }) {
  const Icon = coverIcons[cover.icon];
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        background: `radial-gradient(70% 90% at 88% 8%, ${cover.to}d9 0%, transparent 62%), radial-gradient(70% 90% at 8% 95%, #22a9ec 0%, transparent 60%), radial-gradient(50% 60% at 60% 70%, #a9d2f2 0%, transparent 70%), #3b78e6`,
      }}
      aria-hidden
    >
      <svg className="absolute inset-0 size-full opacity-50" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
        <g stroke="#ffffff" strokeWidth="0.8" fill="none" opacity="0.6">
          <path d="M-10 180 C 80 120, 140 200, 220 140 S 360 60, 420 100" />
          <path d="M-10 120 C 60 80, 160 140, 240 90 S 340 20, 420 40" />
          <path d="M40 260 C 100 180, 200 220, 260 170 S 380 140, 420 160" />
        </g>
        <g fill="#ffffff">
          {[
            [60, 150],
            [140, 170],
            [220, 140],
            [300, 85],
            [100, 98],
            [240, 90],
            [330, 40],
            [260, 170],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} opacity="0.9" />
          ))}
        </g>
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className={cn("grid place-items-center rounded-2xl border border-white/30 bg-white/15 backdrop-blur-sm", large ? "size-20" : "size-14")}>
          <Icon className={cn("text-white/90", large ? "size-9" : "size-6")} strokeWidth={1.5} />
        </div>
      </div>
    </div>
  );
}

export function ArticleCard({ a, lang, t, variant = "default" }: { a: Article; lang: Locale; t: Dictionary; variant?: "default" | "wide" }) {
  return (
    <article className={cn("card group relative flex overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--glow)]", variant === "wide" ? "flex-col md:flex-row" : "flex-col")}>
      <ArticleCover cover={a.cover} className={variant === "wide" ? "aspect-[16/10] md:aspect-auto md:w-2/5" : "aspect-[16/9]"} />
      <div className="flex flex-1 flex-col p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
          <Badge tone="accent">{t.knowledge.categories[a.category]}</Badge>
          <span className="inline-flex items-center gap-1 text-subtle">
            <Clock className="size-3.5" aria-hidden /> {a.readingMin} {t.common.minRead}
          </span>
        </div>
        <h3 className="font-heading text-lg font-bold leading-snug">
          <Link href={mk(lang, `/knowledge/${a.slug}`)} className="after:absolute after:inset-0 focus-visible:outline-none">
            {tr(a.title, lang)}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{tr(a.excerpt, lang)}</p>
        <div className="mt-auto flex items-center justify-between pt-5 text-xs text-subtle">
          <span>{formatDate(a.publishedAt, lang)}</span>
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden />
        </div>
      </div>
    </article>
  );
}

export function ResearchCard({ r, lang, t }: { r: Research; lang: Locale; t: Dictionary }) {
  const ref = references[r.ref];
  return (
    <article className="card flex h-full flex-col p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between text-xs">
        <Badge tone="mint">{tr(r.field, lang)}</Badge>
        <span className="font-mono text-subtle">{r.year}</span>
      </div>
      <h3 className="font-heading text-base font-bold leading-snug">{tr(r.title, lang)}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{tr(r.finding, lang)}</p>
      {ref && (
        <p className="mt-auto pt-4 text-xs leading-relaxed text-subtle">
          {ref.url ? (
            <a href={ref.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 hover:text-accent">
              <span className="line-clamp-2">{ref.text}</span>
              <ArrowUpRight className="mt-0.5 size-3 shrink-0" aria-hidden />
              <span className="sr-only">({t.common.references})</span>
            </a>
          ) : (
            ref.text
          )}
        </p>
      )}
    </article>
  );
}

export function CategoryCard({ s, lang, t, index = 0 }: { s: Section; lang: Locale; t: Dictionary; index?: number }) {
  const Icon = sectionIcons[s.icon];
  const tints = ["from-cyan/25", "from-mint/25", "from-cyan/20", "from-mint/20"];
  return (
    <Link
      href={mk(lang, `/${s.key}`)}
      className="card group relative flex h-full flex-col overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-[var(--glow)]"
    >
      <div className={cn("pointer-events-none absolute -right-12 -top-12 size-40 rounded-full bg-gradient-to-br to-transparent blur-2xl transition-opacity group-hover:opacity-100", tints[index % 4], "opacity-60")} aria-hidden />
      <span className="relative grid size-12 place-items-center rounded-2xl border border-accent/20 bg-accent/10 text-accent">
        <Icon className="size-6" strokeWidth={1.6} aria-hidden />
      </span>
      <h3 className="relative mt-6 font-heading text-xl font-bold">{tr(s.title, lang)}</h3>
      <p className="relative mt-2 text-sm leading-relaxed text-muted">{tr(s.intro, lang)}</p>
      <div className="relative mt-auto flex items-center justify-between pt-6 text-sm">
        <span className="text-subtle">
          {s.topics.length} {t.common.topics.toLowerCase()}
        </span>
        <ArrowUpRight className="size-5 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </div>
    </Link>
  );
}

export function SpecialistAvatar({ s, size = "md" }: { s: Specialist; size?: "md" | "lg" }) {
  const initials = s.name.en
    .replace(" (Demo)", "")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2);
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center rounded-2xl font-heading font-bold text-white", size === "lg" ? "size-24 text-2xl" : "size-14 text-lg")}
      style={{ background: `linear-gradient(135deg, hsl(${s.hue} 55% 42%), hsl(${s.hue + 30} 55% 28%))` }}
      aria-hidden
    >
      {initials}
    </div>
  );
}

export function SpecialistCard({ s, lang, t }: { s: Specialist; lang: Locale; t: Dictionary }) {
  const typeIcon = { online: Video, "in-person": Building2, phone: Phone };
  const typeLabel = { online: t.specialists.online, "in-person": t.specialists.inPerson, phone: t.specialists.phone };
  return (
    <article className="card flex h-full flex-col p-5 transition-all duration-300 hover:border-accent/40 hover:shadow-[var(--glow)]">
      <div className="flex gap-4">
        <SpecialistAvatar s={s} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="warning">
              <FlaskConical className="size-3" aria-hidden /> {t.common.demo}
            </Badge>
            {s.verified ? (
              <Badge tone="mint">
                <BadgeCheck className="size-3" aria-hidden /> {t.specialists.verified}
              </Badge>
            ) : (
              <Badge>
                <ShieldAlert className="size-3" aria-hidden /> {t.specialists.unverified}
              </Badge>
            )}
          </div>
          <h3 className="mt-2 truncate font-heading text-base font-bold">{tr(s.name, lang)}</h3>
          <p className="text-sm text-accent">{tr(s.title, lang)}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-muted">
        <div className="flex items-center gap-1.5">
          <dt className="sr-only">{t.specialists.experience}</dt>
          <dd>
            <strong className="text-fg">{s.years}</strong> {t.specialists.experience}
          </dd>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5" aria-hidden />
          <dt className="sr-only">{t.specialists.location}</dt>
          <dd className="truncate">{tr(s.location, lang)}</dd>
        </div>
        <div className="col-span-2 flex flex-wrap gap-1.5">
          <dt className="sr-only">{t.specialists.consultType}</dt>
          {s.types.map((ty) => {
            const I = typeIcon[ty];
            return (
              <dd key={ty} className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-1">
                <I className="size-3" aria-hidden /> {typeLabel[ty]}
              </dd>
            );
          })}
        </div>
      </dl>
      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <div>
          <p className="font-heading text-lg font-bold">{formatMNT(s.price, lang)}</p>
          <p className="text-xs text-subtle">{t.specialists.perSession}</p>
        </div>
        <Link
          href={mk(lang, `/specialists/${s.id}`)}
          className="inline-flex h-9 items-center gap-1 rounded-full border border-accent/40 px-4 text-sm font-semibold text-accent transition-colors hover:bg-accent/10"
        >
          {t.specialists.viewProfile}
        </Link>
      </div>
    </article>
  );
}

export function TestCard({ test, lang, t }: { test: Test; lang: Locale; t: Dictionary }) {
  const qCount = test.kind === "digit-span" || test.kind === "stroop" ? null : test.questions.length;
  return (
    <Link
      href={mk(lang, `/tests/${test.slug}`)}
      className="card group flex h-full flex-col p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[var(--glow)]"
    >
      <div className="flex items-center justify-between">
        <Badge tone={test.category === "clinical" ? "warning" : test.category === "cognitive" ? "mint" : "accent"}>{t.tests.categories[test.category]}</Badge>
        <span className="inline-flex items-center gap-1 text-xs text-subtle">
          <Clock className="size-3.5" aria-hidden /> {test.minutes} {t.common.minutes}
        </span>
      </div>
      <h3 className="mt-4 font-heading text-base font-bold leading-snug">{tr(test.title, lang)}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{tr(test.summary, lang)}</p>
      <div className="mt-auto flex items-center justify-between pt-5 text-xs text-subtle">
        <span>{qCount ? `${qCount} ${t.tests.questions}` : t.tests.categories.cognitive}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-accent">
          {t.common.start} <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
