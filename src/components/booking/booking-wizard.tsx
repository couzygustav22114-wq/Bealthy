"use client";
/**
 * Seven-step booking wizard: specialist → type → date → time → details → review → confirm.
 * Demo mode stores appointments in localStorage (see lib/store/bookings.ts).
 * No payment is taken and no email is sent unless those integrations are configured.
 */
import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import {
  Building2,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FlaskConical,
  Mail,
  Phone,
  RotateCcw,
  Siren,
  Video,
  X,
} from "lucide-react";
import { demoSpecialists, getSpecialist, specialties, consultTypeLabel, type ConsultType, type Specialist } from "@/content/specialists";
import { Calendar, fmtTime, sameDay } from "@/components/booking/calendar";
import { SpecialistAvatar } from "@/components/cards/cards";
import { Badge, EmptyState, Notice } from "@/components/ui/primitives";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import { bookingContactSchema } from "@/lib/validation/schemas";
import {
  availableSlots,
  BOOKING_WINDOW_DAYS,
  cancelBooking,
  createBooking,
  dayHasSchedule,
  useBookings,
  type Booking,
} from "@/lib/store/bookings";
import { formatDate, formatMNT } from "@/lib/i18n/config";
import { cn, todayKey } from "@/lib/utils";
import { useNow } from "@/lib/use-now";

type Contact = z.output<typeof bookingContactSchema>;
type Draft = { specialistId?: string; type?: ConsultType; date?: Date; hour?: number; details?: Contact };

const SESSION_MINUTES = 50;
export const typeIcon: Record<ConsultType, typeof Video> = { online: Video, "in-person": Building2, phone: Phone };

function firstIncomplete(d: Draft) {
  if (!d.specialistId) return 0;
  if (!d.type) return 1;
  if (!d.date) return 2;
  if (d.hour == null) return 3;
  if (!d.details) return 4;
  return 5;
}

function startOf(d: Draft) {
  if (!d.date || d.hour == null) return null;
  return new Date(d.date.getFullYear(), d.date.getMonth(), d.date.getDate(), d.hour, 0, 0);
}

/** Parses ?specialist=&type=&date=YYYY-MM-DD&time=H, dropping anything that does not fit the schedule. */
function draftFromParams(sp: URLSearchParams): Draft {
  const s = getSpecialist(sp.get("specialist") ?? "");
  if (!s) return {};
  const d: Draft = { specialistId: s.id };
  const type = sp.get("type") as ConsultType | null;
  if (type && s.types.includes(type)) d.type = type;
  else if (s.types.length === 1) d.type = s.types[0];
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(sp.get("date") ?? "");
  if (m) {
    const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const last = new Date(today.getTime() + BOOKING_WINDOW_DAYS * 86400000);
    if (date >= today && date <= last && dayHasSchedule(s, date)) {
      d.date = date;
      const h = Number(sp.get("time"));
      if (sp.get("time") && (s.schedule[date.getDay()] ?? []).includes(h)) d.hour = h;
    }
  }
  return d;
}

/** Client entry for /booking: remounts the wizard whenever the query changes (e.g. "Reschedule"). */
export function BookingPageClient() {
  const sp = useSearchParams();
  const key = sp.toString();
  return (
    <>
      <BookingWizard key={key} initial={draftFromParams(new URLSearchParams(key))} rescheduleId={sp.get("reschedule")} />
      <section id="history" className="mt-16 scroll-mt-28">
        <BookingHistory />
      </section>
    </>
  );
}

export function BookingWizard({ initial, rescheduleId }: { initial: Draft; rescheduleId: string | null }) {
  const { t, tr, lang, href } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const reduce = useReducedMotion();
  const [bookings, , hydrated] = useBookings();
  const [draft, setDraft] = useState<Draft>(initial);
  const [step, setStep] = useState(() => firstIncomplete(initial));
  const [dir, setDir] = useState(1);
  const [slotError, setSlotError] = useState(false);
  const [done, setDone] = useState<Booking | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const s = draft.specialistId ? getSpecialist(draft.specialistId) : undefined;
  const reschedule = hydrated && rescheduleId ? bookings.find((b) => b.id === rescheduleId && b.status === "confirmed") : undefined;
  const reachable = firstIncomplete(draft);

  function go(next: number) {
    setDir(next >= step ? 1 : -1);
    setStep(next);
  }
  function update(patch: Partial<Draft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    go(firstIncomplete(next));
  }

  async function confirm() {
    if (!s || !draft.type || !draft.details) return;
    const start = startOf(draft);
    if (!start) return;
    setSubmitting(true);
    const res = createBooking(s, {
      type: draft.type,
      startsAt: start.toISOString(),
      name: draft.details.name,
      email: draft.details.email,
      phone: draft.details.phone,
      note: draft.details.note || undefined,
      userId: user?.id,
    });
    setSubmitting(false);
    if (!res.ok) {
      if (res.error === "taken") {
        setSlotError(true);
        setDraft((d) => ({ ...d, hour: undefined }));
        go(3);
        toast(t.booking.slotTaken, "error");
      } else {
        go(firstIncomplete({ ...draft, hour: undefined }));
      }
      return;
    }
    if (reschedule) cancelBooking(reschedule.id);
    setDone(res.booking);
    go(6);
  }

  function restart() {
    setDraft({ details: draft.details });
    setDone(null);
    go(0);
    router.replace(href("/booking"), { scroll: false });
  }

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 40, filter: reduce ? "none" : "blur(4px)" }),
    center: { opacity: 1, x: 0, filter: "blur(0px)" },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -40, filter: reduce ? "none" : "blur(4px)" }),
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="card overflow-hidden">
        <Stepper step={step} reachable={done ? -1 : reachable} onGo={go} />
        {reschedule && step < 6 && (
          <div className="px-5 pt-5 sm:px-8">
            <Notice icon={<RotateCcw className="size-4 text-accent" aria-hidden />}>{t.booking.rescheduling}</Notice>
          </div>
        )}
        <div className="relative px-5 py-7 sm:px-8 sm:py-8">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduce ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {step === 0 && (
                <StepShell title={t.booking.chooseSpecialist}>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {demoSpecialists.map((x) => (
                      <SpecialistOption key={x.id} s={x} selected={x.id === draft.specialistId} onPick={() => update({ specialistId: x.id, type: x.types.length === 1 ? x.types[0] : undefined, date: undefined, hour: undefined })} />
                    ))}
                  </div>
                </StepShell>
              )}

              {step === 1 && s && (
                <StepShell title={t.booking.chooseType} onBack={() => go(0)}>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {s.types.map((ty) => {
                      const I = typeIcon[ty];
                      const on = draft.type === ty;
                      return (
                        <button
                          key={ty}
                          type="button"
                          aria-pressed={on}
                          onClick={() => update({ type: ty })}
                          className={cn(
                            "group grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 sm:flex sm:flex-col sm:items-start sm:gap-3 sm:p-5",
                            on ? "border-accent bg-accent/8 shadow-[0_8px_30px_-12px_var(--accent)]" : "border-line hover:border-accent/50",
                          )}
                        >
                          <span className={cn("row-span-2 grid size-11 place-items-center rounded-xl", on ? "bg-accent text-on-accent" : "bg-surface-2 text-accent")}>
                            <I className="size-5" aria-hidden />
                          </span>
                          <span className="font-heading font-semibold">{tr(consultTypeLabel[ty])}</span>
                          <span className="text-xs text-muted">
                            {SESSION_MINUTES} {t.common.minutes} · {formatMNT(s.price, lang)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </StepShell>
              )}

              {step === 2 && s && (
                <StepShell title={t.booking.chooseDate} onBack={() => go(1)}>
                  <Calendar
                    value={draft.date ?? null}
                    onChange={(d) => update({ date: d, hour: draft.date && sameDay(draft.date, d) ? draft.hour : undefined })}
                    isEnabled={(d) => dayHasSchedule(s, d)}
                    maxDays={BOOKING_WINDOW_DAYS}
                  />
                </StepShell>
              )}

              {step === 3 && s && draft.date && (
                <StepShell title={t.booking.chooseTime} subtitle={formatDate(draft.date.toISOString(), lang)} onBack={() => go(2)}>
                  {slotError && (
                    <Notice tone="danger" className="mb-5">
                      {t.booking.slotTaken}
                    </Notice>
                  )}
                  <TimeSlots
                    s={s}
                    date={draft.date}
                    bookings={bookings}
                    hydrated={hydrated}
                    selected={draft.hour}
                    onPick={(h) => {
                      setSlotError(false);
                      update({ hour: h });
                    }}
                  />
                </StepShell>
              )}

              {step === 4 && (
                <StepShell title={t.booking.yourDetails} onBack={() => go(3)}>
                  <DetailsForm
                    initial={draft.details ?? (reschedule ? { name: reschedule.name, email: reschedule.email, phone: reschedule.phone } : user ? { name: user.name, email: user.email } : undefined)}
                    onSubmit={(details) => update({ details })}
                  />
                </StepShell>
              )}

              {step === 5 && s && draft.type && draft.details && (
                <StepShell title={t.booking.review} onBack={() => go(4)}>
                  <ReviewList s={s} draft={draft} onEdit={go} />
                  <div className="mt-6 grid gap-3">
                    <Notice icon={<CreditCard className="size-4 text-accent" aria-hidden />}>{t.booking.paymentNote}</Notice>
                    <Notice icon={<Mail className="size-4 text-accent" aria-hidden />}>{t.booking.emailIntegration}</Notice>
                  </div>
                  <div className="mt-7 flex flex-wrap justify-end gap-3">
                    <Button variant="ghost" onClick={() => go(4)}>
                      <ChevronLeft className="size-4" aria-hidden /> {t.common.back}
                    </Button>
                    <Button onClick={confirm} loading={submitting} size="lg">
                      <CalendarCheck className="size-4" aria-hidden /> {t.booking.confirm}
                    </Button>
                  </div>
                </StepShell>
              )}

              {step === 6 && done && s && (
                <Confirmation booking={done} s={s} onRestart={restart} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <Summary s={s} draft={draft} onEdit={done ? undefined : go} />
      </aside>
    </div>
  );
}

/* ───────────────────────── pieces ───────────────────────── */

function Stepper({ step, reachable, onGo }: { step: number; reachable: number; onGo: (n: number) => void }) {
  const { t } = useI18n();
  const steps = t.booking.steps;
  return (
    <nav aria-label={t.booking.title} className="border-b border-line bg-surface-2/40 px-5 py-4 sm:px-8">
      <p className="mb-3 text-xs font-medium text-subtle sm:hidden">
        {t.booking.stepOf} {step + 1} / {steps.length} · <span className="text-fg">{steps[step]}</span>
      </p>
      <ol className="flex items-center">
        {steps.map((label, i) => {
          const state = i < step ? "done" : i === step ? "current" : "todo";
          const clickable = reachable >= 0 && i !== step && i <= reachable && i < 6;
          return (
            <Fragment key={label}>
              <li className="shrink-0">
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => onGo(i)}
                  aria-current={state === "current" ? "step" : undefined}
                  aria-label={`${i + 1}. ${label}`}
                  className="group flex items-center gap-2 disabled:cursor-default"
                >
                  <span
                    className={cn(
                      "relative grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors",
                      state === "done" && "bg-accent text-on-accent",
                      state === "current" && "btn-primary",
                      state === "todo" && "border border-line text-subtle",
                      clickable && "group-hover:ring-2 group-hover:ring-accent/30",
                    )}
                  >
                    {state === "done" ? <Check className="size-3.5" aria-hidden /> : i + 1}
                    {state === "current" && <motion.span layoutId="step-ring" className="absolute -inset-1 rounded-full ring-2 ring-accent/30" />}
                  </span>
                  <span
                    className={cn(
                      "whitespace-nowrap text-xs font-medium",
                      state === "current" ? "hidden text-fg sm:inline" : "hidden xl:inline",
                      state === "todo" ? "text-subtle" : "text-fg",
                    )}
                  >
                    {label}
                  </span>
                </button>
              </li>
              {i < steps.length - 1 && (
                <li aria-hidden className="relative mx-1.5 h-0.5 min-w-2 flex-1 overflow-hidden rounded-full bg-line sm:mx-2">
                  <motion.span
                    className="absolute inset-y-0 left-0 rounded-full bg-accent"
                    initial={false}
                    animate={{ width: i < step ? "100%" : "0%" }}
                    transition={{ duration: 0.35 }}
                  />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}

function StepShell({ title, subtitle, onBack, children }: { title: string; subtitle?: string; onBack?: () => void; children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold sm:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
        {onBack && (
          <button type="button" onClick={onBack} className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-fg">
            <ChevronLeft className="size-4" aria-hidden /> {t.common.back}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

function SpecialistOption({ s, selected, onPick }: { s: Specialist; selected: boolean; onPick: () => void }) {
  const { t, tr, lang } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onPick}
      className={cn(
        "flex items-center gap-4 rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5",
        selected ? "border-accent bg-accent/8" : "border-line hover:border-accent/50",
      )}
    >
      <SpecialistAvatar s={s} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate font-heading font-semibold">{tr(s.name)}</span>
        </span>
        <span className="block truncate text-xs text-muted">{tr(specialties[s.specialty])}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge tone="warning">
            <FlaskConical className="size-3" aria-hidden /> {t.common.demo}
          </Badge>
          <span className="text-xs font-semibold">{formatMNT(s.price, lang)}</span>
        </span>
      </span>
      <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border", selected ? "border-accent bg-accent text-on-accent" : "border-line")}>
        {selected && <Check className="size-3.5" aria-hidden />}
      </span>
    </button>
  );
}

function TimeSlots({
  s,
  date,
  bookings,
  hydrated,
  selected,
  onPick,
}: {
  s: Specialist;
  date: Date;
  bookings: Booking[];
  hydrated: boolean;
  selected?: number;
  onPick: (h: number) => void;
}) {
  const { t } = useI18n();
  const all = s.schedule[date.getDay()] ?? [];
  const free = new Set(hydrated ? availableSlots(s, date, bookings).map((d) => d.getHours()) : []);
  if (hydrated && free.size === 0) return <EmptyState title={t.booking.noSlots} icon={<Clock className="size-5" aria-hidden />} />;
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {all.map((h) => {
        const ok = free.has(h);
        const on = selected === h && ok;
        return (
          <button
            key={h}
            type="button"
            disabled={!ok}
            aria-pressed={on}
            onClick={() => onPick(h)}
            className={cn(
              "flex h-12 items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition-all",
              on ? "border-accent bg-accent text-on-accent" : ok ? "border-line hover:-translate-y-0.5 hover:border-accent hover:text-accent" : "border-line/60 text-subtle/50 line-through",
            )}
          >
            <Clock className="size-3.5" aria-hidden /> {fmtTime(new Date(2000, 0, 1, h))}
          </button>
        );
      })}
    </div>
  );
}

function DetailsForm({ initial, onSubmit }: { initial?: Partial<Contact>; onSubmit: (c: Contact) => void }) {
  const { t, href } = useI18n();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof bookingContactSchema>, unknown, Contact>({
    resolver: zodResolver(bookingContactSchema),
    defaultValues: { name: initial?.name ?? "", email: initial?.email ?? "", phone: initial?.phone ?? "", note: initial?.note ?? "" },
  });
  const e = t.booking.errors;
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="b-name" label={t.booking.fullName} required error={errors.name && e.name}>
          <Input id="b-name" autoComplete="name" invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="b-phone" label={t.booking.phone} required error={errors.phone && e.phone}>
          <Input id="b-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+976 …" invalid={!!errors.phone} {...register("phone")} />
        </Field>
      </div>
      <Field id="b-email" label={t.booking.email} required error={errors.email && e.email}>
        <Input id="b-email" type="email" autoComplete="email" invalid={!!errors.email} {...register("email")} />
      </Field>
      <Field id="b-note" label={t.booking.note} hint={t.common.optional}>
        <Textarea id="b-note" placeholder={t.booking.notePlaceholder} maxLength={1000} {...register("note")} />
      </Field>
      <div className="grid gap-3 rounded-xl border border-line p-4">
        <Checkbox id="b-age" label={t.booking.ageConfirm} error={errors.ageConfirm && e.consent} {...register("ageConfirm")} />
        <Checkbox
          id="b-consent"
          label={
            <>
              {t.booking.consent}{" "}
              <Link href={href("/legal/privacy")} className="text-accent underline-offset-2 hover:underline">
                {t.nav.privacy}
              </Link>
            </>
          }
          error={errors.consent && e.consent}
          {...register("consent")}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting}>
          {t.common.next} <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </form>
  );
}

function ReviewList({ s, draft, onEdit }: { s: Specialist; draft: Draft; onEdit: (n: number) => void }) {
  const { t, tr, lang } = useI18n();
  const start = startOf(draft)!;
  const d = draft.details!;
  const rows: { label: string; value: React.ReactNode; step: number }[] = [
    { label: t.booking.steps[0], value: `${tr(s.name)} · ${tr(specialties[s.specialty])}`, step: 0 },
    { label: t.booking.steps[1], value: tr(consultTypeLabel[draft.type!]), step: 1 },
    { label: t.booking.when, value: `${formatDate(start.toISOString(), lang)}, ${fmtTime(start)} (${SESSION_MINUTES} ${t.common.minutes})`, step: 2 },
    { label: t.booking.fee, value: formatMNT(s.price, lang), step: 0 },
    { label: t.booking.fullName, value: d.name, step: 4 },
    { label: t.booking.email, value: d.email, step: 4 },
    { label: t.booking.phone, value: d.phone, step: 4 },
  ];
  if (d.note) rows.push({ label: t.booking.note, value: d.note, step: 4 });
  return (
    <dl className="divide-y divide-line rounded-2xl border border-line">
      {rows.map((r) => (
        <div key={r.label} className="flex items-start gap-4 px-4 py-3 text-sm">
          <dt className="w-36 shrink-0 text-muted">{r.label}</dt>
          <dd className="min-w-0 flex-1 break-words font-medium">{r.value}</dd>
          <button type="button" onClick={() => onEdit(r.step)} className="shrink-0 text-xs font-medium text-accent hover:underline">
            {t.booking.change}
          </button>
        </div>
      ))}
    </dl>
  );
}

function icsFor(b: Booking, s: Specialist, title: string) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(b.startsAt);
  const end = new Date(start.getTime() + b.minutes * 60000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BEALTHY//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${b.id}@bealthy`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${title.replace(/[,;]/g, " ")}`,
    `DESCRIPTION:Demo booking with ${s.name.en.replace(/[,;]/g, " ")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function Confirmation({ booking, s, onRestart }: { booking: Booking; s: Specialist; onRestart: () => void }) {
  const { t, tr, lang } = useI18n();
  const start = new Date(booking.startsAt);
  function download() {
    const blob = new Blob([icsFor(booking, s, `BEALTHY — ${tr(s.name)}`)], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bealthy-appointment.ics";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="flex flex-col items-center py-4 text-center">
      <motion.div
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="relative grid size-20 place-items-center rounded-full bg-gradient-to-br from-cyan to-mint text-navy shadow-[0_12px_40px_-10px_var(--accent-2)]"
      >
        <Check className="size-9" strokeWidth={3} aria-hidden />
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-accent-2"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 1.6, opacity: 0 }}
          transition={{ duration: 1.2, repeat: 2 }}
          aria-hidden
        />
      </motion.div>
      <h2 className="mt-6 font-heading text-2xl font-bold" role="status">
        {t.booking.confirmed}
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted">{t.booking.confirmedText}</p>
      <div className="mt-6 w-full max-w-md rounded-2xl border border-line p-5 text-left text-sm">
        <div className="flex items-center gap-3">
          <SpecialistAvatar s={s} />
          <div>
            <p className="font-heading font-semibold">{tr(s.name)}</p>
            <p className="text-xs text-muted">{tr(consultTypeLabel[booking.type])}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 font-medium">
          <CalendarDays className="size-4 text-accent" aria-hidden /> {formatDate(booking.startsAt, lang)}, {fmtTime(start)}
        </div>
        <p className="mt-2 text-xs text-subtle">
          {t.booking.reference}: <span className="font-mono">{booking.id.slice(0, 8).toUpperCase()}</span>
        </p>
      </div>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button variant="secondary" onClick={download}>
          <CalendarPlus className="size-4" aria-hidden /> {t.booking.addToCalendar}
        </Button>
        <a href="#history" className={buttonClass("secondary")}>
          {t.booking.viewBookings}
        </a>
        <Button onClick={onRestart}>{t.booking.bookAnother}</Button>
      </div>
    </div>
  );
}

function Summary({ s, draft, onEdit }: { s?: Specialist; draft: Draft; onEdit?: (n: number) => void }) {
  const { t, tr, lang } = useI18n();
  const start = startOf(draft);
  const TypeIcon = draft.type ? typeIcon[draft.type] : Video;
  const rows = [
    { icon: TypeIcon, label: t.booking.steps[1], value: draft.type ? tr(consultTypeLabel[draft.type]) : null, step: 1 },
    { icon: CalendarDays, label: t.booking.when, value: draft.date ? `${formatDate(draft.date.toISOString(), lang)}${start ? `, ${fmtTime(start)}` : ""}` : null, step: 2 },
    { icon: Clock, label: t.booking.duration, value: s ? `${SESSION_MINUTES} ${t.common.minutes}` : null, step: -1 },
  ];
  return (
    <div className="grid gap-4">
      <div className="card p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-subtle">{t.booking.summary}</p>
        {s ? (
          <div className="mt-4 flex items-center gap-3">
            <SpecialistAvatar s={s} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-heading font-semibold">{tr(s.name)}</p>
              <p className="truncate text-xs text-muted">{tr(specialties[s.specialty])}</p>
            </div>
            {onEdit && (
              <button type="button" onClick={() => onEdit(0)} className="text-xs font-medium text-accent hover:underline">
                {t.booking.change}
              </button>
            )}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">{t.booking.chooseSpecialist}</p>
        )}
        <ul className="mt-5 grid gap-3 text-sm">
          {rows.map((r) => (
            <li key={r.label} className="flex items-center gap-3">
              <r.icon className="size-4 shrink-0 text-accent" aria-hidden />
              <span className="text-muted">{r.label}</span>
              <span className={cn("ml-auto text-right font-medium", !r.value && "text-subtle")}>{r.value ?? "—"}</span>
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm text-muted">{t.booking.fee}</span>
          <span className="font-heading text-lg font-bold">{s ? formatMNT(s.price, lang) : "—"}</span>
        </div>
        {s && (
          <p className="mt-3 flex items-start gap-2 text-xs text-subtle">
            <FlaskConical className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden /> {t.specialists.demoProfileNote}
          </p>
        )}
      </div>
      <Notice icon={<CreditCard className="size-4 text-accent" aria-hidden />}>{t.booking.paymentNote}</Notice>
      <Notice tone="danger" icon={<Siren className="size-4 text-danger" aria-hidden />}>
        {t.booking.emergency}{" "}
        <a href="tel:103" className="font-semibold text-danger underline-offset-2 hover:underline">
          103
        </a>
      </Notice>
    </div>
  );
}

/* ───────────────────────── history ───────────────────────── */

type Tab = "upcoming" | "past" | "cancelled";

/** Booking history with cancel/reschedule. Reused by the user dashboard. */
export function BookingHistory({ compact = false }: { compact?: boolean }) {
  const { t, tr, lang, href } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const [bookings, , hydrated] = useBookings();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const now = useNow();
  const groups = useMemo(() => {
    const time = (b: Booking) => new Date(b.startsAt).getTime();
    return {
      upcoming: bookings.filter((b) => b.status === "confirmed" && time(b) > now).sort((a, b) => time(a) - time(b)),
      past: bookings.filter((b) => b.status === "confirmed" && time(b) <= now).sort((a, b) => time(b) - time(a)),
      cancelled: bookings.filter((b) => b.status === "cancelled").sort((a, b) => time(b) - time(a)),
    } satisfies Record<Tab, Booking[]>;
  }, [bookings, now]);

  const tabs: { key: Tab; label: string }[] = [
    { key: "upcoming", label: t.booking.upcoming },
    { key: "past", label: t.booking.past },
    { key: "cancelled", label: t.booking.cancelled },
  ];
  const list = groups[tab];

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        {!compact && <h2 className="font-heading text-2xl font-bold">{t.booking.history}</h2>}
        <div role="tablist" className="flex rounded-full border border-line bg-surface p-1">
          {tabs.map((x) => (
            <button
              key={x.key}
              role="tab"
              aria-selected={tab === x.key}
              onClick={() => setTab(x.key)}
              className={cn("relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors", tab === x.key ? "text-on-accent" : "text-muted hover:text-fg")}
            >
              {tab === x.key && <motion.span layoutId={compact ? "bh-tab-c" : "bh-tab"} className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">
                {x.label} {hydrated && <span>({groups[x.key].length})</span>}
              </span>
            </button>
          ))}
        </div>
      </div>

      {!hydrated ? (
        <div className="grid gap-3" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          title={t.booking.noBookings}
          icon={<CalendarDays className="size-5" aria-hidden />}
          action={
            tab === "upcoming" ? (
              <ButtonLink href={href("/specialists")} size="sm" variant="secondary">
                {t.nav.specialists}
              </ButtonLink>
            ) : undefined
          }
        />
      ) : (
        <ul className="grid gap-3">
          <AnimatePresence initial={false}>
            {list.map((b) => {
              const s = getSpecialist(b.specialistId);
              if (!s) return null;
              const start = new Date(b.startsAt);
              const I = typeIcon[b.type];
              return (
                <motion.li
                  key={b.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="card flex flex-wrap items-center gap-4 p-4"
                >
                  <SpecialistAvatar s={s} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading font-semibold">{tr(s.name)}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="size-3.5" aria-hidden /> {formatDate(b.startsAt, lang)}, {fmtTime(start)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <I className="size-3.5" aria-hidden /> {tr(consultTypeLabel[b.type])}
                      </span>
                    </p>
                  </div>
                  {b.status === "cancelled" ? (
                    <Badge tone="danger">{t.booking.cancelled}</Badge>
                  ) : tab === "past" ? (
                    <Badge>{t.booking.past}</Badge>
                  ) : confirmId === b.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">{t.booking.cancelConfirm}</span>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          cancelBooking(b.id);
                          setConfirmId(null);
                          toast(t.booking.bookingCancelled, "info");
                        }}
                      >
                        {t.common.yes}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmId(null)}>
                        {t.booking.keep}
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={`${href("/booking")}?specialist=${s.id}&type=${b.type}&date=${todayKey(start)}&reschedule=${b.id}`}
                        className={buttonClass("secondary", "sm")}
                      >
                        <RotateCcw className="size-3.5" aria-hidden /> {t.booking.reschedule}
                      </Link>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmId(b.id)}>
                        <X className="size-3.5" aria-hidden /> {t.booking.cancelBooking}
                      </Button>
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
      <p className="mt-4 text-xs text-subtle">
        {t.common.localOnly} {!user && t.booking.loginHint}
      </p>
    </div>
  );
}
