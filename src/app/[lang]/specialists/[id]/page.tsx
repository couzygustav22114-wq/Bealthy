import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  FlaskConical,
  GraduationCap,
  Languages,
  Lock,
  MapPin,
  MessageSquareQuote,
  Phone,
  ShieldAlert,
  Sparkles,
  Video,
} from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { formatMNT, href as mk, isLocale, tr } from "@/lib/i18n/config";
import { demoSpecialists, getSpecialist } from "@/content/specialists";
import {
  Badge,
  Breadcrumb,
  EmptyState,
  Notice,
} from "@/components/ui/primitives";
import { ButtonLink } from "@/components/ui/button";
import { MeshPanel } from "@/components/ui/mesh";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { SpecialistAvatar } from "@/components/cards/cards";
import { SlotPicker } from "@/components/specialists/slot-picker";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return demoSpecialists.map((s) => ({ id: s.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/specialists/[id]">) {
  const { lang, id } = await params;
  const s = getSpecialist(id);
  if (!isLocale(lang) || !s) return {};
  // Demo profiles must not be indexed as if they were real people.
  return {
    ...pageMeta(
      lang,
      `/specialists/${id}`,
      tr(s.name, lang),
      tr(s.title, lang),
    ),
    robots: { index: false, follow: true },
  };
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Sparkles;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <h2 className="mb-4 flex items-center gap-2 font-heading text-lg font-bold">
        <Icon className="size-5 text-accent" aria-hidden /> {title}
      </h2>
      {children}
    </section>
  );
}

async function ProfileContent({
  params,
}: {
  params: PageProps<"/[lang]/specialists/[id]">["params"];
}) {
  const { lang, id } = await params;
  const s = getSpecialist(id);
  if (!isLocale(lang) || !s) notFound();
  const t = getDictionary(lang);
  const typeIcon = { online: Video, "in-person": Building2, phone: Phone };
  const typeLabel = {
    online: t.specialists.online,
    "in-person": t.specialists.inPerson,
    phone: t.specialists.phone,
  };

  return (
    <>
      <section className="container-x pt-4 md:pt-6">
        <MeshPanel className="rounded-[1.75rem] p-6 md:rounded-[2.25rem] md:p-10">
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.nav.specialists, href: mk(lang, "/specialists") },
              { label: tr(s.name, lang) },
            ]}
          />
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <SpecialistAvatar s={s} size="lg" />
              <div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <Badge tone="warning">
                    <FlaskConical className="size-3" aria-hidden />{" "}
                    {t.specialists.demoProfile}
                  </Badge>
                  <Badge>
                    <ShieldAlert className="size-3" aria-hidden />{" "}
                    {t.specialists.unverified}
                  </Badge>
                </div>
                <h1 className="font-heading text-3xl font-bold md:text-4xl">
                  {tr(s.name, lang)}
                </h1>
                <p className="mt-1 text-lg text-muted">{tr(s.title, lang)}</p>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-subtle">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-4" aria-hidden />{" "}
                    {tr(s.location, lang)}
                  </span>
                  <span>
                    {s.years} {t.specialists.experience}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Languages className="size-4" aria-hidden />{" "}
                    {s.languages.map((l) => l.toUpperCase()).join(" · ")}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex flex-col items-start gap-3 md:items-end">
              <p className="font-heading text-3xl font-bold">
                {formatMNT(s.price, lang)}{" "}
                <span className="text-sm font-normal text-subtle">
                  / {t.specialists.perSession}
                </span>
              </p>
              <ButtonLink
                href={`${mk(lang, "/booking")}?specialist=${s.id}`}
                size="lg"
              >
                <CalendarDays className="size-4" aria-hidden />{" "}
                {t.specialists.book}
              </ButtonLink>
            </div>
          </div>
        </MeshPanel>
      </section>

      <div className="container-x grid gap-6 py-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          <Notice
            tone="warning"
            icon={<FlaskConical className="size-4 text-warning" aria-hidden />}
          >
            {t.specialists.demoProfileNote}
          </Notice>
          <Section icon={Sparkles} title={t.specialists.biography}>
            <p className="leading-relaxed text-muted">{tr(s.bio, lang)}</p>
          </Section>
          <Section
            icon={GraduationCap}
            title={`${t.specialists.education} · ${t.specialists.qualifications}`}
          >
            <ul className="space-y-2 text-sm text-muted">
              {s.education.map((e, i) => (
                <li key={i} className="flex gap-2">
                  <ShieldAlert
                    className="mt-0.5 size-4 shrink-0 text-warning"
                    aria-hidden
                  />{" "}
                  {tr(e, lang)}
                </li>
              ))}
            </ul>
          </Section>
          <Section icon={BadgeCheck} title={t.specialists.specializations}>
            <div className="flex flex-wrap gap-2">
              {s.focus.map((f, i) => (
                <Badge key={i} tone="accent">
                  {tr(f, lang)}
                </Badge>
              ))}
            </div>
          </Section>
          <Section icon={CalendarDays} title={t.specialists.calendar}>
            <SlotPicker specialistId={s.id} />
          </Section>
          <Section icon={MessageSquareQuote} title={t.specialists.reviews}>
            <EmptyState
              title={t.specialists.noReviews}
              icon={<MessageSquareQuote className="size-5" aria-hidden />}
            />
          </Section>
        </div>
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <section className="card p-6">
            <h2 className="mb-4 font-heading text-lg font-bold">
              {t.specialists.services}
            </h2>
            <ul className="divide-y divide-line">
              {s.services.map((sv, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <span>
                    <span className="block font-medium">
                      {tr(sv.name, lang)}
                    </span>
                    <span className="text-subtle">
                      {sv.minutes} {t.common.minutes}
                    </span>
                  </span>
                  <span className="font-semibold">
                    {formatMNT(sv.price, lang)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-subtle">{t.booking.paymentNote}</p>
          </section>
          <section className="card p-6">
            <h2 className="mb-4 font-heading text-lg font-bold">
              {t.specialists.consultType}
            </h2>
            <ul className="space-y-2">
              {s.types.map((ty) => {
                const I = typeIcon[ty];
                return (
                  <li
                    key={ty}
                    className="flex items-center gap-3 rounded-xl bg-surface-2 px-4 py-3 text-sm"
                  >
                    <I className="size-4 text-accent" aria-hidden />{" "}
                    {typeLabel[ty]}
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="card p-6">
            <h2 className="mb-2 flex items-center gap-2 font-heading text-lg font-bold">
              <Lock className="size-4 text-accent" aria-hidden />{" "}
              {t.specialists.contact}
            </h2>
            <p className="text-sm text-muted">{t.specialists.contactHidden}</p>
          </section>
        </aside>
      </div>
    </>
  );
}

export default function ProfilePage(
  props: PageProps<"/[lang]/specialists/[id]">,
) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfileContent params={props.params} />
    </Suspense>
  );
}
