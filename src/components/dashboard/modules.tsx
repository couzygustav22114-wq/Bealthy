"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  BookmarkMinus,
  Brain,
  CalendarDays,
  Check,
  ClipboardCheck,
  Download,
  Flame,
  Plus,
  RotateCcw,
  ShieldCheck,
  SmilePlus,
  Trash2,
  Wind,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth";
import { useI18n } from "@/components/providers/i18n";
import { useToast } from "@/components/providers/toast";
import { Badge, EmptyState, Notice } from "@/components/ui/primitives";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { ArticleCover } from "@/components/cards/cards";
import { BookingHistory } from "@/components/booking/booking-wizard";
import { fmtTime } from "@/components/booking/calendar";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { useSavedArticles } from "@/components/knowledge/article-actions";
import { MoodChart, TrainingChart } from "./charts";
import type { DashboardSection } from "./sections";
import { getArticle } from "@/content/articles";
import { bandFor, getTest } from "@/content/tests";
import { getSpecialist } from "@/content/specialists";
import { useBookings } from "@/lib/store/bookings";
import { useApplications } from "@/lib/store/applications";
import {
  activityStreak,
  addGoal,
  deleteTestResult,
  removeGoal,
  toggleGoal,
  useGoals,
  useMoodEntries,
  useSettings,
  useTestResults,
  useTraining,
  type Goal,
} from "@/lib/store/user-data";
import { clearAll, exportAll } from "@/lib/store/local";
import { useIntegrations } from "@/components/providers/integrations";
import { formatDate } from "@/lib/i18n/config";
import { cn, todayKey } from "@/lib/utils";
import { useNow } from "@/lib/use-now";

/* ───────── shared bits ───────── */

function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("card p-5 sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="font-heading text-lg font-semibold">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function StatTile({ label, value, icon: Icon, hint }: { label: string; value: string; icon: typeof Flame; hint?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{label}</p>
        <Icon className="size-4 text-accent" aria-hidden />
      </div>
      <p className="mt-3 font-heading text-3xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-subtle">{hint}</p>}
    </div>
  );
}

function ModuleHeader({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">{title}</h1>
      {text && <p className="mt-1.5 text-sm text-muted">{text}</p>}
    </div>
  );
}

const MotionList = ({ children }: { children: React.ReactNode }) => <ul className="grid gap-2">{children}</ul>;

/* ───────── derived data ───────── */

function useActivity() {
  const [results] = useTestResults();
  const [mood] = useMoodEntries();
  const [training] = useTraining();
  const [goals] = useGoals();
  return useMemo(() => {
    const days = new Set<string>();
    results.forEach((r) => days.add(todayKey(new Date(r.at))));
    mood.forEach((m) => days.add(m.date));
    training.forEach((s) => days.add(todayKey(new Date(s.at))));
    goals.forEach((g) => g.doneOn.forEach((d) => days.add(d)));
    return activityStreak(days);
  }, [results, mood, training, goals]);
}

function avgMood(entries: { date: string; mood: number }[], days: number, now: number) {
  const since = todayKey(new Date(now - (days - 1) * 86400000));
  const recent = entries.filter((e) => e.date >= since);
  if (!recent.length) return null;
  return recent.reduce((s, e) => s + e.mood, 0) / recent.length;
}

function useNotifications() {
  const { t, tr } = useI18n();
  const [bookings] = useBookings();
  const [apps] = useApplications();
  const [goals] = useGoals();
  const [mood] = useMoodEntries();
  const [settings] = useSettings();
  const { user } = useAuth();
  const now = useNow();
  return useMemo(() => {
    const n = t.dashboard.notif;
    const out: { id: string; icon: typeof Bell; text: string; href?: string; when?: string }[] = [];
    bookings
      .filter((b) => b.status === "confirmed" && new Date(b.startsAt).getTime() > now && new Date(b.startsAt).getTime() - now < 7 * 86400000)
      .forEach((b) => {
        const s = getSpecialist(b.specialistId);
        out.push({ id: `b-${b.id}`, icon: CalendarDays, text: n.appointment.replace("{name}", s ? tr(s.name) : ""), href: "/dashboard/appointments", when: b.startsAt });
      });
    apps
      .filter((a) => a.email === user?.email)
      .forEach((a) =>
        out.push({
          id: `a-${a.id}`,
          icon: ShieldCheck,
          text: a.status === "approved" ? n.applicationApproved : a.status === "rejected" ? n.applicationRejected : n.applicationPending,
          href: "/become-specialist",
          when: a.reviewedAt ?? a.createdAt,
        }),
      );
    if (settings.reminders) {
      const left = goals.filter((g) => !g.doneOn.includes(todayKey())).length;
      if (left) out.push({ id: "goals", icon: Check, text: n.goals.replace("{n}", String(left)), href: "/dashboard/goals" });
      if (!mood.some((m) => m.date === todayKey())) out.push({ id: "mood", icon: SmilePlus, text: n.mood, href: "/services/mood" });
    }
    return out;
  }, [bookings, apps, goals, mood, settings.reminders, user?.email, t, tr, now]);
}

/* ───────── modules ───────── */

export function Overview() {
  const { t, tr, lang, href } = useI18n();
  const { user } = useAuth();
  const [results, , hydrated] = useTestResults();
  const [mood] = useMoodEntries();
  const [bookings] = useBookings();
  const [goals] = useGoals();
  const streak = useActivity();
  const now = useNow();
  const d = t.dashboard;
  const avg = avgMood(mood, 30, now);
  const upcoming = bookings
    .filter((b) => b.status === "confirmed" && new Date(b.startsAt).getTime() > now)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const next = upcoming[0];
  const nextS = next ? getSpecialist(next.specialistId) : undefined;
  const today = todayKey();

  if (!hydrated) return <div className="h-[600px] animate-pulse rounded-[1.25rem] bg-surface-2" />;

  return (
    <div className="grid gap-6">
      <div className="mesh-panel grain relative overflow-hidden rounded-[1.5rem] p-6 sm:p-8">
        <p className="relative text-sm opacity-85">{d.welcome},</p>
        <h1 className="relative mt-1 font-heading text-3xl font-bold sm:text-4xl">{user?.name}</h1>
        <p className="relative mt-3 flex items-center gap-2 text-sm opacity-90">
          <ShieldCheck className="size-4" aria-hidden /> {d.privateNote}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label={d.streak} value={String(streak)} icon={Flame} />
        <StatTile label={d.testsTaken} value={String(results.length)} icon={ClipboardCheck} />
        <StatTile label={d.avgMood} value={avg ? avg.toFixed(1) : "—"} icon={SmilePlus} hint={avg ? `${t.mood.moods[Math.round(avg) - 1]} · ${d.last30}` : d.last30} />
        <StatTile label={t.booking.upcoming} value={String(upcoming.length)} icon={CalendarDays} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel title={d.moodChart} action={<Link href={href("/dashboard/mood")} className="text-sm font-medium text-accent hover:underline">{t.common.viewAll}</Link>}>
          <MoodChart entries={mood} days={30} />
        </Panel>
        <div className="grid content-start gap-6">
          <Panel title={d.nextAppointment}>
            {next && nextS ? (
              <div>
                <p className="font-heading font-semibold">{tr(nextS.name)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <CalendarDays className="size-4" aria-hidden /> {formatDate(next.startsAt, lang)}, {fmtTime(new Date(next.startsAt))}
                </p>
                <Link href={href("/dashboard/appointments")} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
                  {t.booking.viewBookings} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            ) : (
              <div className="text-sm text-muted">
                <p>{d.noUpcoming}</p>
                <ButtonLink href={href("/specialists")} size="sm" variant="secondary" className="mt-3">
                  {t.nav.specialists}
                </ButtonLink>
              </div>
            )}
          </Panel>
          <Panel title={d.todaysGoals} action={<Link href={href("/dashboard/goals")} className="text-sm font-medium text-accent hover:underline">{t.common.viewAll}</Link>}>
            {goals.length === 0 ? (
              <p className="text-sm text-muted">{d.goalPlaceholder}</p>
            ) : (
              <ul className="grid gap-2">
                {goals.slice(0, 4).map((g) => (
                  <GoalRow key={g.id} g={g} today={today} compact />
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <Panel title={d.recentTests} action={<Link href={href("/dashboard/tests")} className="text-sm font-medium text-accent hover:underline">{t.common.viewAll}</Link>}>
        <TestResultsList limit={3} />
      </Panel>

      <Panel title={d.quickLinks}>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/services/brain-training", label: t.nav.brainTraining, icon: Brain },
            { href: "/services/mood", label: t.nav.mood, icon: SmilePlus },
            { href: "/services/meditation", label: t.nav.meditation, icon: Wind },
          ].map((q) => (
            <Link key={q.href} href={href(q.href)} className="group flex items-center gap-3 rounded-2xl border border-line p-4 transition-all hover:-translate-y-0.5 hover:border-accent/50">
              <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
                <q.icon className="size-5" aria-hidden />
              </span>
              <span className="font-medium">{q.label}</span>
              <ArrowRight className="ml-auto size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function TestResultsList({ limit }: { limit?: number }) {
  const { t, tr, lang, href } = useI18n();
  const [results, , hydrated] = useTestResults();
  const list = limit ? results.slice(0, limit) : results;
  if (!hydrated) return null;
  if (!results.length)
    return (
      <EmptyState
        icon={<ClipboardCheck className="size-5" aria-hidden />}
        title={t.dashboard.noTests}
        action={
          <ButtonLink href={href("/tests")} size="sm" variant="secondary">
            {t.nav.tests}
          </ButtonLink>
        }
      />
    );
  return (
    <ul className="divide-y divide-line">
      <AnimatePresence initial={false}>
        {list.map((r) => {
          const test = getTest(r.testSlug);
          if (!test) return null;
          const band = test.bands ? bandFor(test, r.score) : undefined;
          return (
            <motion.li key={r.id} layout exit={{ opacity: 0, x: -16 }} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{tr(test.title)}</p>
                <p className="text-xs text-subtle">{formatDate(r.at, lang)}</p>
              </div>
              <span className="text-sm tabular-nums text-muted">
                {r.traits ? "" : `${r.score} / ${r.max}`}
              </span>
              {band && <Badge tone={band.tone}>{tr(band.label)}</Badge>}
              {!limit && (
                <div className="flex gap-1">
                  <Link href={href(`/tests/${test.slug}`)} className={buttonClass("ghost", "sm")} aria-label={t.dashboard.retake}>
                    <RotateCcw className="size-3.5" aria-hidden /> <span className="hidden sm:inline">{t.dashboard.retake}</span>
                  </Link>
                  <Button size="icon" variant="ghost" onClick={() => deleteTestResult(r.id)} aria-label={t.common.delete} className="size-9">
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              )}
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );
}

function GoalRow({ g, today, compact }: { g: Goal; today: string; compact?: boolean }) {
  const { t } = useI18n();
  const now = useNow();
  const done = g.doneOn.includes(today);
  const last7 = Array.from({ length: 7 }, (_, i) => todayKey(new Date(now - (6 - i) * 86400000)));
  return (
    <motion.li layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }} className={cn("flex items-center gap-3 rounded-xl", !compact && "border border-line p-3")}>
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={g.text}
        onClick={() => toggleGoal(g.id, today)}
        className={cn("grid size-6 shrink-0 place-items-center rounded-lg border transition-all", done ? "scale-105 border-accent-2 bg-accent-2 text-on-accent" : "border-line hover:border-accent")}
      >
        {done && <Check className="size-4" strokeWidth={3} aria-hidden />}
      </button>
      <span className={cn("min-w-0 flex-1 truncate text-sm", done && "text-muted line-through")}>{g.text}</span>
      {!compact && (
        <>
          <span className="hidden items-center gap-1 sm:flex" aria-label={t.dashboard.last7}>
            {last7.map((d) => (
              <span key={d} title={d} className={cn("size-2.5 rounded-full", g.doneOn.includes(d) ? "bg-accent-2" : "bg-line")} />
            ))}
          </span>
          <Button size="icon" variant="ghost" className="size-8" onClick={() => removeGoal(g.id)} aria-label={t.dashboard.goalDelete}>
            <X className="size-4" aria-hidden />
          </Button>
        </>
      )}
    </motion.li>
  );
}

function Goals() {
  const { t } = useI18n();
  const [goals, , hydrated] = useGoals();
  const [text, setText] = useState("");
  const today = todayKey();
  const doneCount = goals.filter((g) => g.doneOn.includes(today)).length;
  return (
    <>
      <ModuleHeader title={t.dashboard.goals} text={goals.length ? `${doneCount} / ${goals.length} ${t.dashboard.goalsDoneToday}` : undefined} />
      <Panel>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim().length < 2) return;
            addGoal(text);
            setText("");
          }}
          className="flex gap-2"
        >
          <label htmlFor="goal" className="sr-only">
            {t.dashboard.addGoal}
          </label>
          <Input id="goal" value={text} maxLength={80} onChange={(e) => setText(e.target.value)} placeholder={t.dashboard.goalPlaceholder} />
          <Button type="submit" disabled={text.trim().length < 2}>
            <Plus className="size-4" aria-hidden /> <span className="hidden sm:inline">{t.dashboard.addGoal}</span>
          </Button>
        </form>
        {goals.length > 0 && (
          <div className="mt-5">
            <div className="mb-4 h-2 overflow-hidden rounded-full bg-surface-2">
              <motion.div className="h-full rounded-full bg-accent-2" animate={{ width: `${(doneCount / goals.length) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} />
            </div>
            <ul className="grid gap-2">
              <AnimatePresence initial={false}>
                {goals.map((g) => (
                  <GoalRow key={g.id} g={g} today={today} />
                ))}
              </AnimatePresence>
            </ul>
          </div>
        )}
        {hydrated && goals.length === 0 && <p className="mt-4 text-sm text-muted">{t.dashboard.goalPlaceholder}</p>}
      </Panel>
    </>
  );
}

function Profile() {
  const { t, lang } = useI18n();
  const { user, updateProfile, demo } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name ?? "");
  const [birth, setBirth] = useState(user?.birthYear ? String(user.birthYear) : "");
  const now = useNow();
  if (!user) return null;
  const year = now ? new Date(now).getFullYear() : 2026;
  const nameOk = name.trim().length >= 2;
  const by = Number(birth);
  const birthOk = !birth || (by >= 1900 && by <= year);
  return (
    <>
      <ModuleHeader title={t.dashboard.profile} />
      <Panel>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!nameOk || !birthOk) return;
            updateProfile({ name: name.trim(), birthYear: birth ? by : undefined });
            toast(t.dashboard.profileSaved);
          }}
          className="grid max-w-xl gap-5"
          noValidate
        >
          <Field id="p-name" label={t.auth.name} required error={!nameOk ? t.auth.errors.name : undefined}>
            <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} invalid={!nameOk} autoComplete="name" />
          </Field>
          <Field id="p-email" label={t.auth.email} hint={t.dashboard.emailReadonly}>
            <Input id="p-email" value={user.email} readOnly className="opacity-70" />
          </Field>
          <Field id="p-birth" label={t.auth.birthYear} hint={t.auth.ageNote} error={!birthOk ? t.auth.errors.birthYear : undefined}>
            <Input id="p-birth" type="number" inputMode="numeric" value={birth} onChange={(e) => setBirth(e.target.value)} invalid={!birthOk} className="max-w-40" />
          </Field>
          <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line p-4 text-sm">
            <div>
              <dt className="text-subtle">{t.dashboard.role}</dt>
              <dd className="mt-1 font-medium">{t.auth.roles[user.role]}</dd>
            </div>
            <div>
              <dt className="text-subtle">{t.dashboard.memberSince}</dt>
              <dd className="mt-1 font-medium">{formatDate(user.createdAt, lang)}</dd>
            </div>
          </dl>
          {demo && <Notice>{t.common.localOnly}</Notice>}
          <div>
            <Button type="submit">{t.common.save}</Button>
          </div>
        </form>
      </Panel>
    </>
  );
}

function Saved() {
  const { t, tr, lang, href } = useI18n();
  const [saved, setSaved, hydrated] = useSavedArticles();
  const list = saved.map(getArticle).filter((a): a is NonNullable<typeof a> => !!a);
  return (
    <>
      <ModuleHeader title={t.dashboard.saved} />
      {!hydrated ? null : list.length === 0 ? (
        <EmptyState
          title={t.dashboard.noSaved}
          action={
            <ButtonLink href={href("/knowledge")} size="sm" variant="secondary">
              {t.nav.knowledge}
            </ButtonLink>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          <AnimatePresence initial={false}>
            {list.map((a) => (
              <motion.li key={a.slug} layout exit={{ opacity: 0, scale: 0.96 }} className="card flex overflow-hidden">
                <ArticleCover cover={a.cover} className="w-28 shrink-0" />
                <div className="flex min-w-0 flex-1 flex-col p-4">
                  <Link href={href(`/knowledge/${a.slug}`)} className="line-clamp-2 font-heading font-semibold hover:text-accent">
                    {tr(a.title)}
                  </Link>
                  <p className="mt-1 text-xs text-subtle">
                    {formatDate(a.publishedAt, lang)} · {a.readingMin} {t.common.minRead}
                  </p>
                  <button type="button" onClick={() => setSaved((s) => s.filter((x) => x !== a.slug))} className="mt-auto inline-flex items-center gap-1.5 self-start pt-3 text-xs font-medium text-muted hover:text-danger">
                    <BookmarkMinus className="size-3.5" aria-hidden /> {t.common.delete}
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </>
  );
}

function Training() {
  const { t, href } = useI18n();
  const [sessions] = useTraining();
  const now = useNow();
  const today = todayKey();
  const todayCount = sessions.filter((s) => todayKey(new Date(s.at)) === today).length;
  return (
    <>
      <ModuleHeader title={t.dashboard.training} text={t.training.text} />
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        <StatTile label={t.training.sessions} value={String(sessions.length)} icon={Brain} />
        <StatTile label={t.dashboard.last7} value={String(sessions.filter((s) => now - new Date(s.at).getTime() < 7 * 86400000).length)} icon={CalendarDays} />
        <StatTile label={t.dashboard.today} value={String(todayCount)} icon={Flame} />
      </div>
      <Panel title={t.dashboard.trainingChart} action={<ButtonLink href={href("/services/brain-training")} size="sm">{t.training.play}</ButtonLink>}>
        <TrainingChart sessions={sessions} />
      </Panel>
    </>
  );
}

function Mood() {
  const { t, lang, href } = useI18n();
  const [entries] = useMoodEntries();
  const [range, setRange] = useState<7 | 30>(30);
  const now = useNow();
  const last7 = entries.filter((e) => e.date >= todayKey(new Date(now - 6 * 86400000)));
  const low = last7.filter((e) => e.mood <= 2).length >= 3;
  const avg = avgMood(entries, range, now);
  return (
    <>
      <ModuleHeader title={t.dashboard.mood} text={t.mood.privacy} />
      {low && (
        <Notice tone="warning" className="mb-6">
          {t.mood.lowMoodNote}{" "}
          <Link href={href("/specialists")} className="font-medium text-accent hover:underline">
            {t.nav.specialists}
          </Link>
        </Notice>
      )}
      <Panel
        title={t.dashboard.moodChart}
        action={
          <div role="tablist" className="flex rounded-full border border-line p-0.5 text-sm">
            {([7, 30] as const).map((r) => (
              <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={cn("rounded-full px-3 py-1", range === r ? "bg-accent text-on-accent" : "text-muted hover:text-fg")}>
                {r === 7 ? t.mood.week : t.mood.month}
              </button>
            ))}
          </div>
        }
      >
        <MoodChart entries={entries} days={range} />
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
          <span>
            {t.mood.average}: <strong className="text-fg">{avg ? `${avg.toFixed(1)} (${t.mood.moods[Math.round(avg) - 1]})` : "—"}</strong>
          </span>
          <span>
            {t.mood.entries}: <strong className="text-fg">{entries.length}</strong>
          </span>
          <ButtonLink href={href("/services/mood")} size="sm" variant="secondary" className="ml-auto">
            <SmilePlus className="size-4" aria-hidden /> {t.nav.mood}
          </ButtonLink>
        </div>
      </Panel>
      {entries.length > 0 && (
        <Panel title={t.mood.history} className="mt-6">
          <ul className="divide-y divide-line">
            {[...entries]
              .reverse()
              .slice(0, 14)
              .map((e) => (
                <li key={e.id} className="flex items-start gap-3 py-3 text-sm">
                  <span className="w-44 shrink-0 text-subtle">{formatDate(e.date + "T12:00:00", lang)}</span>
                  <span className="font-medium">{t.mood.moods[e.mood - 1]}</span>
                  {e.factors.length > 0 && <span className="text-muted">· {e.factors.map((f) => t.mood.factorList[f]).join(", ")}</span>}
                </li>
              ))}
          </ul>
        </Panel>
      )}
    </>
  );
}

function Notifications() {
  const { t, lang, href } = useI18n();
  const items = useNotifications();
  return (
    <>
      <ModuleHeader title={t.dashboard.notifications} />
      {items.length === 0 ? (
        <EmptyState icon={<Bell className="size-5" aria-hidden />} title={t.dashboard.noNotifications} />
      ) : (
        <MotionList>
          {items.map((n, i) => (
            <motion.li key={n.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className="card flex items-center gap-4 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                <n.icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{n.text}</p>
                {n.when && <p className="text-xs text-subtle">{formatDate(n.when, lang, { hour: "2-digit" })}</p>}
              </div>
              {n.href && (
                <Link href={href(n.href)} className={buttonClass("ghost", "sm")}>
                  {t.dashboard.openModule}
                </Link>
              )}
            </motion.li>
          ))}
        </MotionList>
      )}
    </>
  );
}

function Toggle({ id, label, hint, checked, disabled, onChange }: { id: string; label: string; hint?: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={cn("flex items-start justify-between gap-6 py-4", disabled && "opacity-60")}>
      <div>
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-xs text-subtle">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-line")}
      >
        <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow", checked ? "right-0.5" : "left-0.5")} />
      </button>
    </div>
  );
}

function SettingsModule() {
  const { t } = useI18n();
  const [s, setS] = useSettings();
  const integrations = useIntegrations();
  const d = t.dashboard;
  return (
    <>
      <ModuleHeader title={d.settings} />
      <Panel>
        <div className="divide-y divide-line">
          <Toggle
            id="set-email"
            label={d.emailNotifications}
            hint={integrations.email ? undefined : d.emailNotificationsHint}
            checked={s.emailNotifications && integrations.email}
            disabled={!integrations.email}
            onChange={(v) => setS({ ...s, emailNotifications: v })}
          />
          <Toggle id="set-reminders" label={d.reminders} checked={s.reminders} onChange={(v) => setS({ ...s, reminders: v })} />
          <Toggle id="set-share" label={d.shareResults} hint={d.shareStatsHint} checked={s.shareAnonymousStats} onChange={(v) => setS({ ...s, shareAnonymousStats: v })} />
        </div>
      </Panel>
      <Panel title={d.appearance} className="mt-6">
        <div className="flex flex-wrap items-center gap-4">
          <LanguageSwitcher />
          <ThemeSwitcher />
        </div>
      </Panel>
    </>
  );
}

function Privacy() {
  const { t } = useI18n();
  const { logout } = useAuth();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const d = t.dashboard;
  function download() {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), data: exportAll() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bealthy-data-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <>
      <ModuleHeader title={d.privacy} text={d.privateNote} />
      <div className="grid gap-6">
        <Panel title={d.retention}>
          <p className="text-sm text-muted">{d.retentionText}</p>
        </Panel>
        <Panel title={d.exportData}>
          <p className="text-sm text-muted">{d.exportHint}</p>
          <Button variant="secondary" className="mt-4" onClick={download}>
            <Download className="size-4" aria-hidden /> {d.exportData}
          </Button>
        </Panel>
        <Panel title={d.deleteData} className="border-danger/30">
          <p className="text-sm text-muted">{d.deleteHint}</p>
          <AnimatePresence mode="wait" initial={false}>
            {confirming ? (
              <motion.div key="c" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-xl border border-danger/30 bg-danger/5 p-4">
                <p className="text-sm font-medium text-danger">{d.deleteConfirm}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    variant="danger"
                    onClick={async () => {
                      clearAll();
                      await logout();
                      toast(d.deleted, "info");
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden /> {d.deleteConfirmButton}
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirming(false)}>
                    {t.common.cancel}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Button variant="danger" className="mt-4" onClick={() => setConfirming(true)}>
                  <Trash2 className="size-4" aria-hidden /> {d.deleteData}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Panel>
      </div>
    </>
  );
}

function Appointments() {
  const { t, href } = useI18n();
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">{t.dashboard.appointments}</h1>
        <ButtonLink href={href("/booking")} size="sm">
          <CalendarDays className="size-4" aria-hidden /> {t.nav.booking}
        </ButtonLink>
      </div>
      <BookingHistory compact />
    </>
  );
}

function Tests() {
  const { t } = useI18n();
  return (
    <>
      <ModuleHeader title={t.dashboard.tests} text={t.tests.disclaimer} />
      <Panel>
        <TestResultsList />
      </Panel>
    </>
  );
}

export function DashboardModule({ section }: { section: DashboardSection }) {
  switch (section) {
    case "profile":
      return <Profile />;
    case "tests":
      return <Tests />;
    case "saved":
      return <Saved />;
    case "appointments":
      return <Appointments />;
    case "goals":
      return <Goals />;
    case "training":
      return <Training />;
    case "mood":
      return <Mood />;
    case "notifications":
      return <Notifications />;
    case "settings":
      return <SettingsModule />;
    case "privacy":
      return <Privacy />;
  }
}
