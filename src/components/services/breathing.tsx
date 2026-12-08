"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Clock, FileText, Pause, Play, RotateCcw, Timer, Wind } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { MeshPanel } from "@/components/ui/mesh";
import { Badge, Notice } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { breathingPatterns, guidedPractices, type BreathingPattern, type Phase } from "@/content/meditation";
import { saveMeditation, useMeditation, type BreathingKey } from "@/lib/store/user-data";
import { cn } from "@/lib/utils";

const CYCLE_OPTIONS = [4, 6, 8, 10];
const SMALL = 0.56;

type Status = "idle" | "running" | "done";

function cycleLength(p: BreathingPattern) {
  return p.phases.reduce((s, x) => s + x.seconds, 0);
}

/** Where we are inside a session, derived from whole elapsed seconds. */
function position(p: BreathingPattern, elapsed: number) {
  const len = cycleLength(p);
  const cycle = Math.floor(elapsed / len);
  let t = elapsed % len;
  for (let i = 0; i < p.phases.length; i++) {
    const ph = p.phases[i];
    if (t < ph.seconds) return { cycle, index: i, phase: ph.phase, seconds: ph.seconds, left: ph.seconds - t };
    t -= ph.seconds;
  }
  return { cycle, index: 0, phase: p.phases[0].phase, seconds: p.phases[0].seconds, left: p.phases[0].seconds };
}

/** Circle size for a phase: grow on inhale, shrink on exhale, stay put while holding. */
function targetScale(p: BreathingPattern, index: number): number {
  const ph = p.phases[index].phase;
  if (ph === "inhale") return 1;
  if (ph === "exhale") return SMALL;
  const prev = p.phases[(index - 1 + p.phases.length) % p.phases.length].phase;
  return prev === "inhale" ? 1 : SMALL;
}

export function BreathingExercise() {
  const { t } = useI18n();
  const m = t.meditation;
  const reduce = useReducedMotion();
  const [key, setKey] = useState<BreathingKey>("box");
  const pattern = breathingPatterns.find((p) => p.key === key)!;
  const [cycles, setCycles] = useState(pattern.defaultCycles);
  const [status, setStatus] = useState<Status>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [sessions] = useMeditation();
  const startRef = useRef(0);

  const len = cycleLength(pattern);
  const total = len * cycles;

  useEffect(() => {
    if (status !== "running") return;
    const id = window.setInterval(() => {
      const secs = Math.floor((performance.now() - startRef.current) / 1000);
      if (secs >= total) {
        window.clearInterval(id);
        setElapsed(total);
        setStatus("done");
        saveMeditation({ technique: key, cycles, seconds: total });
        return;
      }
      setElapsed(secs);
    }, 200);
    return () => window.clearInterval(id);
  }, [status, total, key, cycles]);

  const start = () => {
    startRef.current = performance.now();
    setElapsed(0);
    setStatus("running");
  };
  const stop = () => {
    setStatus("idle");
    setElapsed(0);
  };
  const choose = (k: BreathingKey) => {
    if (status === "running") return;
    setKey(k);
    setCycles(breathingPatterns.find((p) => p.key === k)!.defaultCycles);
    setStatus("idle");
    setElapsed(0);
  };

  const pos = position(pattern, Math.min(elapsed, total - 1));
  const running = status === "running";
  const scale = running ? targetScale(pattern, pos.index) : status === "done" ? 1 : SMALL;
  const phaseLabel: Record<Phase, string> = { inhale: m.inhale, hold: m.hold, exhale: m.exhale };
  const names: Record<BreathingKey, { title: string; desc: string }> = {
    box: { title: m.box, desc: m.boxDesc },
    relax: { title: m.relax, desc: m.relaxDesc },
    coherent: { title: m.coherent, desc: m.coherentDesc },
  };
  const minutes = (s: number) => (s < 60 ? `${s} ${m.sec}` : `${Math.round((s / 60) * 10) / 10} ${m.min}`);
  const totalSeconds = sessions.reduce((s, x) => s + x.seconds, 0);

  return (
    <section aria-labelledby="breathing-title" className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="card flex flex-col gap-6 p-6 md:p-8">
        <div>
          <h2 id="breathing-title" className="flex items-center gap-2 font-heading text-2xl font-bold">
            <Wind className="size-5 text-accent" aria-hidden />
            {m.breathing}
          </h2>
          <p className="mt-2 text-sm text-muted">{m.breathingHint}</p>
        </div>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">{m.chooseTechnique}</legend>
          <div role="radiogroup" className="grid gap-2">
            {breathingPatterns.map((p) => {
              const active = p.key === key;
              return (
                <button
                  key={p.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={running && !active}
                  onClick={() => choose(p.key)}
                  className={cn(
                    "relative flex items-center justify-between gap-4 rounded-2xl border px-4 py-3 text-left transition-colors disabled:opacity-50",
                    active ? "border-transparent" : "border-line hover:border-accent/50 hover:bg-surface-2",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="breath-active"
                      className="absolute inset-0 rounded-2xl bg-accent/10 ring-2 ring-accent"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">
                    <span className="block font-semibold">{names[p.key].title}</span>
                    <span className="block text-sm text-muted">{names[p.key].desc}</span>
                  </span>
                  <span className="relative shrink-0 text-xs font-medium text-subtle">
                    {cycleLength(p)} {m.sec}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold">{m.cycles}</legend>
          <div role="radiogroup" className="inline-flex rounded-full border border-line bg-surface p-1">
            {CYCLE_OPTIONS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={cycles === c}
                disabled={running}
                onClick={() => {
                  setCycles(c);
                  setStatus("idle");
                  setElapsed(0);
                }}
                className={cn(
                  "relative min-w-12 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:opacity-60",
                  cycles === c ? "text-on-accent" : "text-muted hover:text-fg",
                )}
              >
                {cycles === c && <motion.span layoutId="cycle-pill" className="absolute inset-0 rounded-full bg-accent" />}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
            <Timer className="size-4" aria-hidden />
            {minutes(total)}
          </p>
          {key === "relax" && <p className="mt-2 text-sm text-muted">{m.relaxNote}</p>}
        </fieldset>

        <Notice>{m.safety}</Notice>

        {sessions.length > 0 && (
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-surface-2 p-4">
              <dt className="text-xs text-muted">{m.sessionsDone}</dt>
              <dd className="mt-1 font-heading text-2xl font-bold">{sessions.length}</dd>
            </div>
            <div className="rounded-2xl bg-surface-2 p-4">
              <dt className="text-xs text-muted">{m.totalTime}</dt>
              <dd className="mt-1 font-heading text-2xl font-bold">{minutes(totalSeconds)}</dd>
            </div>
          </dl>
        )}
      </div>

      <MeshPanel className="flex min-h-[30rem] flex-col items-center justify-center gap-8 rounded-[1.75rem] p-6 md:p-10">
        <div className="relative grid size-72 place-items-center md:size-80">
          {/* phase progress ring */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="50" cy="50" r="48" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="1.2" />
            {running && (
              <motion.circle
                key={`${pos.cycle}-${pos.index}`}
                cx="50"
                cy="50"
                r="48"
                fill="none"
                stroke="white"
                strokeWidth="1.6"
                strokeLinecap="round"
                initial={{ pathLength: reduce ? (pos.seconds - pos.left) / pos.seconds : 0 }}
                animate={{ pathLength: reduce ? (pos.seconds - pos.left + 1) / pos.seconds : 1 }}
                transition={{ duration: reduce ? 0 : pos.seconds, ease: "linear" }}
              />
            )}
          </svg>
          <motion.div
            aria-hidden
            className="absolute inset-4 rounded-full border border-white/40 bg-white/15 shadow-[0_0_80px_rgb(255_255_255/0.35)_inset,0_20px_60px_-20px_rgb(10_40_120/0.6)] backdrop-blur-md"
            initial={false}
            animate={{ scale }}
            transition={{ duration: reduce || !running ? 0.4 : pos.seconds, ease: "easeInOut" }}
          />
          <div className="relative text-center" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.p
                key={running ? `${pos.cycle}-${pos.index}` : status}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={cn("mx-auto font-heading font-bold", running ? "text-3xl" : "max-w-[11rem] text-lg leading-snug")}
              >
                {running ? phaseLabel[pos.phase] : status === "done" ? m.done : m.ready}
              </motion.p>
            </AnimatePresence>
            {running && (
              <p className="mt-1 font-heading text-5xl font-bold tabular-nums" aria-hidden>
                {pos.left}
              </p>
            )}
          </div>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-2 flex justify-between text-sm text-muted">
            <span>
              {m.cycle} {Math.min(pos.cycle + 1, cycles)} / {cycles}
            </span>
            <span className="tabular-nums">
              {minutes(elapsed)} / {minutes(total)}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-label={`${minutes(elapsed)} / ${minutes(total)}`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={elapsed}>
            <motion.div className="h-full rounded-full bg-white" animate={{ width: `${(elapsed / total) * 100}%` }} transition={{ duration: 0.3 }} />
          </div>
        </div>

        <div className="flex gap-3">
          {running ? (
            <Button size="lg" onClick={stop}>
              <Pause className="size-4" aria-hidden />
              {m.stop}
            </Button>
          ) : (
            <Button size="lg" onClick={start}>
              {status === "done" ? <RotateCcw className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
              {status === "done" ? m.again : m.start}
            </Button>
          )}
        </div>
      </MeshPanel>
    </section>
  );
}

export function GuidedPractices() {
  const { t, tr, lang } = useI18n();
  const m = t.meditation;
  const [open, setOpen] = useState<string | null>(guidedPractices[0].id);
  return (
    <section aria-labelledby="guided-title">
      <h2 id="guided-title" className="font-heading text-2xl font-bold">
        {m.guided}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">{m.audioNote}</p>
      <div className="mt-6 grid items-start gap-4 md:grid-cols-2">
        {guidedPractices.map((g) => {
          const isOpen = open === g.id;
          const steps = g.steps[lang];
          return (
            <article key={g.id} className={cn("card p-6 transition-shadow", isOpen && "shadow-lg")}>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="accent">
                  <Clock className="size-3.5" aria-hidden />
                  {g.minutes} {m.min}
                </Badge>
                <Badge tone="neutral">
                  <FileText className="size-3.5" aria-hidden />
                  {m.textScript}
                </Badge>
              </div>
              <h3 className="mt-3 font-heading text-xl font-bold">{tr(g.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{tr(g.intro)}</p>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`script-${g.id}`}
                onClick={() => setOpen(isOpen ? null : g.id)}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                {isOpen ? m.hideScript : m.showScript}
                <ChevronDown className={cn("size-4 transition-transform", isOpen && "rotate-180")} aria-hidden />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.ol
                    id={`script-${g.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    {steps.map((s, i) => (
                      <li key={i} className="flex gap-3 border-t border-line py-3 text-sm leading-relaxed first:mt-4">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-xs font-bold text-accent">{i + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </motion.ol>
                )}
              </AnimatePresence>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function MeditationLoginHint() {
  const { t, href } = useI18n();
  const { user } = useAuth();
  if (user) return null;
  return (
    <p className="text-sm text-muted">
      <Link href={href("/login?next=" + encodeURIComponent(href("/services/meditation")))} className="font-semibold text-accent hover:underline">
        {t.nav.login}
      </Link>{" "}
      · {t.meditation.loginHint}
    </p>
  );
}
