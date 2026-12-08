"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, BookOpen, CalendarDays, Check, CheckCircle2, FileText, Languages, Paperclip, ShieldCheck, X, XCircle } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import { useIntegrations } from "@/components/providers/integrations";
import { Badge, EmptyState, Notice } from "@/components/ui/primitives";
import { Button, buttonClass } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { SpecialistAvatar } from "@/components/cards/cards";
import { fmtTime } from "@/components/booking/calendar";
import { statusTone } from "@/components/specialists/application-form";
import { articles, research } from "@/content/articles";
import { sectionList } from "@/content/topics";
import { tests } from "@/content/tests";
import { consultTypeLabel, demoSpecialists, getSpecialist, specialties } from "@/content/specialists";
import { reviewApplication, useApplications, type Application } from "@/lib/store/applications";
import { cancelBooking, useBookings } from "@/lib/store/bookings";
import { useMoodEntries, useTestResults, useTraining } from "@/lib/store/user-data";
import { useLocal } from "@/lib/store/local";
import { moderate, useCommunityPosts, type Text as CommunityText } from "@/lib/store/community";
import { auditContent } from "@/lib/content-audit";
import { formatDate, formatMNT } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { useNow } from "@/lib/use-now";
import type { AdminModule } from "./sections";

function Header({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">{title}</h1>
        {text && <p className="mt-1.5 max-w-2xl text-sm text-muted">{text}</p>}
      </div>
      {children}
    </div>
  );
}

function Tile({ label, value, tone = "accent", href }: { label: string; value: number | string; tone?: "accent" | "warning" | "mint"; href?: string }) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className={cn("mt-2 font-heading text-3xl font-semibold tabular-nums", tone === "warning" ? "text-warning" : tone === "mint" ? "text-accent-2" : "text-fg")}>{value}</p>
    </>
  );
  return href ? (
    <Link href={href} className="card block p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40">
      {body}
    </Link>
  ) : (
    <div className="card p-5">{body}</div>
  );
}

/** Generic table with horizontal scroll on small screens. */
function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-subtle">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}
const td = "px-4 py-3 align-middle";

function IntegrationList() {
  const { t } = useI18n();
  const flags = useIntegrations();
  const rows: { key: keyof typeof flags; label: string }[] = [
    { key: "supabase", label: "Supabase (Auth · contact · newsletter)" },
    { key: "userDataInDb", label: "Supabase (user data: tests, mood, bookings, community)" },
    { key: "ai", label: "Anthropic API (AI assistant)" },
    { key: "email", label: "Resend (email)" },
    { key: "payments", label: "Payments" },
    { key: "brainModel", label: "3D brain model (GLB)" },
  ];
  return (
    <ul className="divide-y divide-line">
      {rows.map((r) => (
        <li key={r.key} className="flex items-center justify-between gap-4 py-3 text-sm">
          <span>{r.label}</span>
          {flags[r.key] ? (
            <Badge tone="mint">
              <CheckCircle2 className="size-3" aria-hidden /> {t.admin.configured}
            </Badge>
          ) : (
            <Badge>{t.admin.notConfigured}</Badge>
          )}
        </li>
      ))}
    </ul>
  );
}

export function AdminOverview() {
  const { t, href } = useI18n();
  const [apps] = useApplications();
  const [bookings] = useBookings();
  const now = useNow();
  const audit = useMemo(() => auditContent(), []);
  const pending = apps.filter((a) => a.status === "pending").length;
  const unreviewed = articles.filter((a) => !a.reviewer).length;
  const upcoming = bookings.filter((b) => b.status === "confirmed" && new Date(b.startsAt).getTime() > now).length;
  return (
    <>
      <Header title={t.admin.title} text={t.admin.rbacNote} />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Tile label={`${t.admin.modules.verification} · ${t.admin.pending}`} value={pending} tone={pending ? "warning" : "accent"} href={href("/admin/verification")} />
        <Tile label={`${t.admin.modules.articles} · ${t.admin.reviewPending}`} value={unreviewed} tone={unreviewed ? "warning" : "mint"} href={href("/admin/articles")} />
        <Tile label={`${t.admin.modules.appointments} · ${t.booking.upcoming}`} value={upcoming} href={href("/admin/appointments")} />
        <Tile label={t.admin.missingTranslation} value={audit.issues.length} tone={audit.issues.length ? "warning" : "mint"} href={href("/admin/translations")} />
      </div>
      <section className="card mt-6 p-6">
        <h2 className="font-heading text-lg font-semibold">{t.admin.integrationStatus}</h2>
        <IntegrationList />
      </section>
    </>
  );
}

function Users() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  return (
    <>
      <Header title={t.admin.modules.users} />
      <Notice className="mb-6">{t.admin.usersDemo}</Notice>
      <Table head={[t.auth.name, t.auth.email, t.admin.role, t.dashboard.memberSince]}>
        {user && (
          <tr>
            <td className={td}>
              {user.name} <Badge className="ml-1">{t.admin.currentSession}</Badge>
            </td>
            <td className={td}>{user.email}</td>
            <td className={td}>
              <Badge tone="accent">{t.auth.roles[user.role]}</Badge>
            </td>
            <td className={td}>{formatDate(user.createdAt, lang)}</td>
          </tr>
        )}
      </Table>
    </>
  );
}

function Specialists() {
  const { t, tr, lang, href } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.specialists} text={t.admin.demoSpecialistsNote} />
      <Table head={[t.booking.steps[0], t.becomeSpecialist.profession, t.specialists.location, t.booking.fee, t.admin.status]}>
        {demoSpecialists.map((s) => (
          <tr key={s.id}>
            <td className={td}>
              <Link href={href(`/specialists/${s.id}`)} className="flex items-center gap-3 font-medium hover:text-accent">
                <span className="scale-75">
                  <SpecialistAvatar s={s} />
                </span>
                {tr(s.name)}
              </Link>
            </td>
            <td className={td}>{tr(specialties[s.specialty])}</td>
            <td className={td}>{tr(s.location)}</td>
            <td className={cn(td, "tabular-nums")}>{formatMNT(s.price, lang)}</td>
            <td className={td}>
              <Badge tone="warning">{t.common.demo}</Badge>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}

function ApplicationCard({ a }: { a: Application }) {
  const { t, tr, lang } = useI18n();
  const toast = useToast();
  const [note, setNote] = useState(a.reviewNote ?? "");
  const label = { pending: t.admin.pending, approved: t.admin.approved, rejected: t.admin.rejected };
  return (
    <motion.li layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-heading text-lg font-semibold">{a.name}</p>
          <p className="text-sm text-muted">
            {tr(specialties[a.profession])} · {a.years} {lang === "mn" ? "жил" : "yrs"} · {a.email}
          </p>
        </div>
        <Badge tone={statusTone[a.status]}>{label[a.status]}</Badge>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-subtle">{t.becomeSpecialist.license}</dt>
          <dd className="font-mono">{a.license}</dd>
        </div>
        <div>
          <dt className="text-subtle">{t.becomeSpecialist.organization}</dt>
          <dd>{a.organization ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-subtle">{t.dashboard.date}</dt>
          <dd>{formatDate(a.createdAt, lang)}</dd>
        </div>
      </dl>
      {a.bio && <p className="mt-3 rounded-xl bg-surface-2 p-3 text-sm text-muted">{a.bio}</p>}
      <div className="mt-4">
        <p className="text-xs font-medium text-subtle">{t.admin.documents}</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {a.documents.map((d) => (
            <li key={d.kind} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs">
              <Paperclip className="size-3" aria-hidden /> {d.name}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-subtle">{t.admin.filesNotUploaded}</p>
      </div>
      {a.status === "pending" ? (
        <div className="mt-5 grid gap-3">
          <label htmlFor={`note-${a.id}`} className="text-sm font-medium">
            {t.admin.reviewNote}
          </label>
          <Textarea id={`note-${a.id}`} value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20" maxLength={500} />
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              onClick={() => {
                reviewApplication(a.id, "approved", note || undefined);
                toast(t.admin.approved);
              }}
            >
              <Check className="size-4" aria-hidden /> {t.admin.approve}
            </Button>
            <Button
              size="sm"
              variant="danger"
              onClick={() => {
                reviewApplication(a.id, "rejected", note || undefined);
                toast(t.admin.rejected, "info");
              }}
            >
              <X className="size-4" aria-hidden /> {t.admin.reject}
            </Button>
          </div>
        </div>
      ) : (
        a.reviewNote && <p className="mt-4 text-sm text-muted">“{a.reviewNote}”</p>
      )}
    </motion.li>
  );
}

function Verification() {
  const { t } = useI18n();
  const [apps, , hydrated] = useApplications();
  const [tab, setTab] = useState<Application["status"]>("pending");
  const list = apps.filter((a) => a.status === tab);
  const label = { pending: t.admin.pending, approved: t.admin.approved, rejected: t.admin.rejected };
  return (
    <>
      <Header title={t.admin.modules.verification}>
        <div role="tablist" className="flex rounded-full border border-line bg-surface p-1">
          {(["pending", "approved", "rejected"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn("relative rounded-full px-4 py-1.5 text-sm font-medium", tab === k ? "text-on-accent" : "text-muted hover:text-fg")}>
              {tab === k && <motion.span layoutId="verif-tab" className="absolute inset-0 rounded-full bg-accent" />}
              <span className="relative">
                {label[k]} ({apps.filter((a) => a.status === k).length})
              </span>
            </button>
          ))}
        </div>
      </Header>
      {!hydrated ? null : list.length === 0 ? (
        <EmptyState icon={<ShieldCheck className="size-5" aria-hidden />} title={t.admin.noApplications} />
      ) : (
        <ul className="grid gap-4">
          <AnimatePresence initial={false}>
            {list.map((a) => (
              <ApplicationCard key={a.id} a={a} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  );
}

function Articles() {
  const { t, tr, lang, href } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.articles} />
      <Table head={[t.admin.modules.articles, t.knowledge.published, t.knowledge.reviewer, t.admin.status]}>
        {articles.map((a) => (
          <tr key={a.slug}>
            <td className={td}>
              <Link href={href(`/knowledge/${a.slug}`)} className="font-medium hover:text-accent">
                {tr(a.title)}
              </Link>
            </td>
            <td className={td}>{formatDate(a.publishedAt, lang)}</td>
            <td className={td}>{a.reviewer ? <Badge tone="mint">{tr(a.reviewer)}</Badge> : <Badge tone="warning">{t.admin.reviewPending}</Badge>}</td>
            <td className={td}>
              <Badge tone="accent">{t.admin.published}</Badge>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}

function Research() {
  const { t, tr } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.research} />
      <Table head={[t.admin.modules.research, t.common.topics, "Year", "Ref"]}>
        {research.map((r) => (
          <tr key={r.id}>
            <td className={cn(td, "font-medium")}>{tr(r.title)}</td>
            <td className={td}>{tr(r.field)}</td>
            <td className={cn(td, "tabular-nums")}>{r.year}</td>
            <td className={cn(td, "font-mono text-xs")}>{r.ref}</td>
          </tr>
        ))}
      </Table>
    </>
  );
}

function Categories() {
  const { t, tr, href } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.categories} />
      <div className="grid gap-4 sm:grid-cols-2">
        {sectionList.map((s) => (
          <div key={s.key} className="card p-5">
            <div className="flex items-center justify-between">
              <Link href={href(`/${s.key}`)} className="font-heading font-semibold hover:text-accent">
                {tr(s.title)}
              </Link>
              <Badge tone="accent">
                {s.topics.length} {t.admin.topics}
              </Badge>
            </div>
            <p className="mt-3 line-clamp-3 text-xs text-muted">{s.topics.map((x) => tr(x.title)).join(" · ")}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Assessments() {
  const { t, tr, href } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.assessments} />
      <Table head={[t.nav.tests, t.common.filters, t.tests.license, t.admin.status]}>
        {tests.map((x) => (
          <tr key={x.slug}>
            <td className={td}>
              <Link href={href(`/tests/${x.slug}`)} className="font-medium hover:text-accent">
                {tr(x.title)}
              </Link>
            </td>
            <td className={td}>{t.tests.categories[x.category]}</td>
            <td className={cn(td, "max-w-xs text-xs text-muted")}>
              <span className="line-clamp-2">{tr(x.license)}</span>
            </td>
            <td className={td}>
              <div className="flex flex-wrap gap-1">
                {x.sensitive && <Badge tone="danger">{t.admin.sensitive}</Badge>}
                {x.unofficialMn && <Badge tone="warning">{t.admin.unofficial}</Badge>}
                {!x.sensitive && !x.unofficialMn && <Badge tone="mint">{t.admin.complete}</Badge>}
              </div>
            </td>
          </tr>
        ))}
      </Table>
    </>
  );
}

function Appointments() {
  const { t, tr, lang } = useI18n();
  const [bookings] = useBookings();
  const now = useNow();
  const list = [...bookings].sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return (
    <>
      <Header title={t.admin.modules.appointments} text={t.common.localOnly} />
      {list.length === 0 ? (
        <EmptyState icon={<CalendarDays className="size-5" aria-hidden />} title={t.dashboard.noAppointments} />
      ) : (
        <Table head={[t.booking.when, t.booking.steps[0], t.booking.steps[1], t.booking.fullName, t.admin.status, t.admin.actions]}>
          {list.map((b) => {
            const s = getSpecialist(b.specialistId);
            const past = new Date(b.startsAt).getTime() < now;
            return (
              <tr key={b.id}>
                <td className={cn(td, "whitespace-nowrap")}>
                  {formatDate(b.startsAt, lang)}, {fmtTime(new Date(b.startsAt))}
                </td>
                <td className={td}>{s ? tr(s.name) : b.specialistId}</td>
                <td className={td}>{tr(consultTypeLabel[b.type])}</td>
                <td className={td}>{b.name}</td>
                <td className={td}>
                  {b.status === "cancelled" ? <Badge tone="danger">{t.booking.cancelled}</Badge> : past ? <Badge>{t.booking.past}</Badge> : <Badge tone="mint">{t.booking.upcoming}</Badge>}
                </td>
                <td className={td}>
                  {b.status === "confirmed" && !past && (
                    <Button size="sm" variant="ghost" onClick={() => cancelBooking(b.id)}>
                      {t.booking.cancelBooking}
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </>
  );
}

function Moderation() {
  const { t, lang } = useI18n();
  // Community posts live in the same store the community page writes to.
  const [posts] = useCommunityPosts();
  const txt = (x: CommunityText) => (typeof x === "string" ? x : x[lang]);
  const queue = posts.flatMap((p) => [
    ...(p.reports > 0 || p.flagged ? [{ key: p.id, postId: p.id, replyId: undefined, title: txt(p.title), body: txt(p.body), reports: p.reports, hidden: p.hidden, flagged: p.flagged }] : []),
    ...p.replies
      .filter((r) => r.reports > 0 || r.flagged)
      .map((r) => ({ key: r.id, postId: p.id, replyId: r.id, title: `${t.admin.reply}: ${txt(p.title)}`, body: txt(r.body), reports: r.reports, hidden: r.hidden, flagged: r.flagged })),
  ]);
  return (
    <>
      <Header title={t.admin.modules.moderation} text={t.admin.moderationNote} />
      {queue.length === 0 ? (
        <EmptyState icon={<CheckCircle2 className="size-5" aria-hidden />} title={t.admin.noReports} />
      ) : (
        <ul className="grid gap-3">
          {queue.map((p) => (
            <li key={p.key} className="card flex flex-wrap items-start gap-4 p-4">
              <AlertTriangle className={cn("mt-0.5 size-4", p.flagged ? "text-danger" : "text-warning")} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{p.title}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{p.body}</p>
                <p className="mt-1 text-xs text-subtle">
                  {p.flagged ? t.admin.crisisFlag : t.admin.reportCount.replace("{n}", String(p.reports))}
                  {p.hidden && !p.flagged ? ` · ${t.admin.rejected}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => moderate(p.postId, p.replyId, "keep")}>
                  {t.admin.keep}
                </Button>
                <Button size="sm" variant="danger" onClick={() => moderate(p.postId, p.replyId, "remove")}>
                  {t.admin.remove}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Translations() {
  const { t } = useI18n();
  const audit = useMemo(() => auditContent(), []);
  const m = t.admin.modules;
  const sourceLabel: Record<string, string> = { topics: m.categories, articles: m.articles, research: m.research, tests: m.assessments, specialists: m.specialists };
  return (
    <>
      <Header title={t.admin.modules.translations} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Tile label={t.admin.translationsChecked} value={audit.checked.toLocaleString("en-US")} />
        <Tile label={t.admin.missingTranslation} value={audit.issues.length} tone={audit.issues.length ? "warning" : "mint"} />
        <Tile label={t.admin.unofficial} value={tests.filter((x) => x.unofficialMn).length} tone="warning" />
      </div>
      <div className="mt-6">
        <Table head={[t.admin.source, t.admin.translationsChecked, t.admin.missingTranslation]}>
          {audit.bySource.map((s) => (
            <tr key={s.source}>
              <td className={cn(td, "font-medium")}>{sourceLabel[s.source] ?? s.source}</td>
              <td className={cn(td, "tabular-nums")}>{s.checked}</td>
              <td className={td}>{s.issues ? <Badge tone="warning">{s.issues}</Badge> : <Badge tone="mint">{t.admin.complete}</Badge>}</td>
            </tr>
          ))}
        </Table>
      </div>
      {audit.issues.length === 0 ? (
        <Notice className="mt-6" icon={<Languages className="size-4 text-accent" aria-hidden />}>
          {t.admin.allTranslated}
        </Notice>
      ) : (
        <ul className="mt-6 grid gap-2 text-sm">
          {audit.issues.slice(0, 50).map((i) => (
            <li key={`${i.source}${i.path}`} className="card px-4 py-2 font-mono text-xs">
              {i.source}.{i.path} — {i.problem}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Newsletter() {
  const { t } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.newsletter} />
      <Notice className="mb-6">{t.admin.newsletterNote}</Notice>
      <section className="card p-6">
        <h2 className="font-heading text-lg font-semibold">{t.admin.integrationStatus}</h2>
        <IntegrationList />
      </section>
    </>
  );
}

function Analytics() {
  const { t } = useI18n();
  const [bookings] = useBookings();
  const [results] = useTestResults();
  const [mood] = useMoodEntries();
  const [training] = useTraining();
  const [apps] = useApplications();
  const [saved] = useLocal<string[]>("saved-articles", []);
  return (
    <>
      <Header title={t.admin.modules.analytics} />
      <Notice className="mb-6">{t.admin.analyticsNote}</Notice>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <Tile label={t.admin.modules.appointments} value={bookings.length} />
        <Tile label={t.dashboard.testsTaken} value={results.length} />
        <Tile label={t.mood.entries} value={mood.length} />
        <Tile label={t.training.sessions} value={training.length} />
        <Tile label={t.admin.modules.verification} value={apps.length} />
        <Tile label={t.dashboard.saved} value={saved.length} />
      </div>
    </>
  );
}

function SettingsModule() {
  const { t } = useI18n();
  return (
    <>
      <Header title={t.admin.modules.settings} />
      <section className="card p-6">
        <h2 className="font-heading text-lg font-semibold">{t.admin.integrationStatus}</h2>
        <IntegrationList />
        <p className="mt-4 flex items-center gap-2 text-xs text-subtle">
          <FileText className="size-3.5" aria-hidden /> docs/INTEGRATIONS.md
        </p>
      </section>
      <Notice className="mt-6" icon={<ShieldCheck className="size-4 text-accent" aria-hidden />}>
        {t.admin.rbacNote}
      </Notice>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="#" className={cn(buttonClass("secondary", "sm"), "pointer-events-none opacity-60")} aria-disabled>
          <BookOpen className="size-4" aria-hidden /> CMS
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs text-subtle">
          <XCircle className="size-3.5" aria-hidden /> {t.common.requiresIntegration}
        </span>
      </div>
    </>
  );
}

export function AdminModuleView({ module }: { module: AdminModule }) {
  switch (module) {
    case "users":
      return <Users />;
    case "specialists":
      return <Specialists />;
    case "verification":
      return <Verification />;
    case "articles":
      return <Articles />;
    case "research":
      return <Research />;
    case "categories":
      return <Categories />;
    case "assessments":
      return <Assessments />;
    case "appointments":
      return <Appointments />;
    case "moderation":
      return <Moderation />;
    case "translations":
      return <Translations />;
    case "newsletter":
      return <Newsletter />;
    case "analytics":
      return <Analytics />;
    case "settings":
      return <SettingsModule />;
  }
}
