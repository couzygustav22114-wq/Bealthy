"use client";
/**
 * Runs every test kind: likert questionnaires, Big Five traits, quiz, digit span and Stroop.
 * Answers stay in memory until the user chooses to save. Nothing is a diagnosis.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Info, RotateCcw, Save, ShieldAlert, X } from "lucide-react";
import { bandFor, getTest, type Test } from "@/content/tests";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import { CrisisBox } from "@/components/content/crisis-box";
import { Notice } from "@/components/ui/primitives";
import { Button, ButtonLink } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/form";
import { saveTestResult } from "@/lib/store/user-data";
import { cn } from "@/lib/utils";

export type Recommendation = { href: string; title: string };
type Result = { score: number; max: number; traits?: Record<string, number>; meta?: Record<string, number>; safety?: boolean };

const fade = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -12 }, transition: { duration: 0.25 } };

export function TestRunner({ slug, recommendations }: { slug: string; recommendations: Recommendation[] }) {
  const test = getTest(slug)!;
  const [stage, setStage] = useState<"intro" | "run" | "result">("intro");
  const [result, setResult] = useState<Result | null>(null);
  const [run, setRun] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  const finish = useCallback((r: Result) => {
    setResult(r);
    setStage("result");
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div ref={top} className="scroll-mt-28">
      <AnimatePresence mode="wait" initial={false}>
        {stage === "intro" && (
          <motion.div key="intro" {...fade}>
            <Intro test={test} onBegin={() => setStage("run")} />
          </motion.div>
        )}
        {stage === "run" && (
          <motion.div key={`run-${run}`} {...fade}>
            {test.kind === "digit-span" ? (
              <DigitSpan onDone={finish} />
            ) : test.kind === "stroop" ? (
              <Stroop onDone={finish} />
            ) : (
              <Questionnaire test={test} onDone={finish} onExit={() => setStage("intro")} />
            )}
          </motion.div>
        )}
        {stage === "result" && result && (
          <motion.div key="result" {...fade}>
            <Results
              test={test}
              result={result}
              recommendations={recommendations}
              onRetake={() => {
                setResult(null);
                setRun((n) => n + 1);
                setStage("run");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────── intro & safety gate ───────── */

function Intro({ test, onBegin }: { test: Test; onBegin: () => void }) {
  const { t, tr } = useI18n();
  const [age, setAge] = useState<"adult" | "minor" | null>(null);
  const [guardian, setGuardian] = useState(false);
  const ready = !test.sensitive || age === "adult" || (age === "minor" && guardian);
  return (
    <div className="card p-6 sm:p-8">
      <h2 className="font-heading text-xl font-bold">{t.tests.instructions}</h2>
      <p className="mt-3 leading-relaxed text-muted">{tr(test.instructions)}</p>
      {test.sensitive && (
        <div className="mt-6 grid gap-4">
          <Notice tone="warning" icon={<Info className="size-4 text-warning" aria-hidden />}>
            <p className="font-semibold text-fg">{t.tests.sensitiveTitle}</p>
            <p className="mt-1">{t.tests.sensitiveBody}</p>
          </Notice>
          <fieldset className="rounded-xl border border-line p-4">
            <legend className="px-1 text-sm font-medium">{t.tests.ageGate}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["adult", "minor"] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  aria-pressed={age === a}
                  onClick={() => setAge(a)}
                  className={cn("rounded-full border px-4 py-2 text-sm font-medium transition-colors", age === a ? "border-accent bg-accent text-on-accent" : "border-line hover:border-accent")}
                >
                  {a === "adult" ? t.tests.adult : t.tests.minor}
                </button>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {age === "minor" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <p className="mt-4 text-sm text-muted">{t.tests.under16}</p>
                  <Checkbox id="t-guardian" className="mt-3" label={t.tests.guardianConsent} checked={guardian} onChange={(e) => setGuardian(e.target.checked)} />
                </motion.div>
              )}
            </AnimatePresence>
          </fieldset>
          <CrisisBox t={t} />
        </div>
      )}
      <Button size="lg" className="mt-7" disabled={!ready} onClick={onBegin}>
        {t.tests.begin} <ArrowRight className="size-4" aria-hidden />
      </Button>
    </div>
  );
}

/* ───────── questionnaires (likert / traits / quiz) ───────── */

function score(test: Test, answers: Record<string, number>): Result {
  if (test.kind === "quiz") {
    const correct = test.questions.filter((q) => answers[q.id] === q.correct).length;
    return { score: correct, max: test.questions.length };
  }
  const scale = test.scale ?? [];
  const lo = Math.min(...scale.map((o) => o.value));
  const hi = Math.max(...scale.map((o) => o.value));
  const val = (id: string, reverse?: boolean) => (reverse ? lo + hi - answers[id] : answers[id]);
  if (test.kind === "traits" && test.traits) {
    const traits: Record<string, number> = {};
    for (const key of Object.keys(test.traits)) {
      const qs = test.questions.filter((q) => q.trait === key);
      traits[key] = qs.reduce((s, q) => s + val(q.id, q.reverse), 0) / qs.length;
    }
    return { score: 0, max: hi, traits };
  }
  const total = test.questions.reduce((s, q) => s + val(q.id, q.reverse), 0);
  const safety = test.safetyItem ? (answers[test.safetyItem] ?? 0) > 0 : false;
  return { score: total, max: test.questions.length * hi, safety };
}

function Questionnaire({ test, onDone, onExit }: { test: Test; onDone: (r: Result) => void; onExit: () => void }) {
  const { t, tr } = useI18n();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const q = test.questions[i];
  const options = useMemo(() => q.options ?? test.scale ?? [], [q, test.scale]);
  const total = test.questions.length;
  const safetyFlag = test.safetyItem && (answers[test.safetyItem] ?? 0) > 0;

  const go = useCallback(
    (n: number) => {
      setDir(n > i ? 1 : -1);
      setI(n);
    },
    [i],
  );

  const choose = useCallback(
    (value: number) => {
      const next = { ...answers, [q.id]: value };
      setAnswers(next);
      if (timer.current) clearTimeout(timer.current);
      // The safety item never auto-advances so the guidance is seen.
      if (test.safetyItem === q.id && value > 0) return;
      timer.current = setTimeout(() => {
        if (i < total - 1) go(i + 1);
      }, 280);
    },
    [answers, q.id, i, total, go, test.safetyItem],
  );

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) choose(options[n - 1].value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options, choose]);

  const answered = Object.keys(answers).length;
  const allDone = answered === total;
  const current = answers[q.id];

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-6 py-4 sm:px-8">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">
            {t.tests.question} {t.tests.progressLabel.replace("{n}", String(i + 1)).replace("{total}", String(total))}
          </span>
          <button type="button" onClick={onExit} className="inline-flex items-center gap-1 text-muted hover:text-fg" aria-label={t.common.close}>
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label={`${answered} / ${total}`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
          <motion.div className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2" animate={{ width: `${(answered / total) * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 22 }} />
        </div>
      </div>
      <div className="relative min-h-[380px] px-6 py-8 sm:px-8">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={q.id}
            custom={dir}
            initial={{ opacity: 0, x: reduce ? 0 : dir * 36 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduce ? 0 : dir * -36 }}
            transition={{ duration: 0.22 }}
          >
            {test.prompt && <p className="text-sm text-subtle">{tr(test.prompt)}</p>}
            <h2 className="mt-2 font-heading text-xl font-semibold leading-snug sm:text-2xl" id={`q-${q.id}`}>
              {tr(q.text)}
            </h2>
            <div role="radiogroup" aria-labelledby={`q-${q.id}`} className={cn("mt-7 grid gap-2.5", options.length > 4 && "sm:grid-cols-1")}>
              {options.map((o, k) => {
                const on = current === o.value;
                return (
                  <button
                    key={`${o.value}-${k}`}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => choose(o.value)}
                    className={cn(
                      "group flex items-center gap-4 rounded-2xl border px-4 py-3.5 text-left transition-all",
                      on ? "border-accent bg-accent/8 shadow-[0_8px_24px_-14px_var(--accent)]" : "border-line hover:-translate-y-0.5 hover:border-accent/50",
                    )}
                  >
                    <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-xs font-bold", on ? "bg-accent text-on-accent" : "bg-surface-2 text-muted")}>{k + 1}</span>
                    <span className="font-medium">{tr(o.label)}</span>
                    {on && <Check className="ml-auto size-4 text-accent" aria-hidden />}
                  </button>
                );
              })}
            </div>
            {test.safetyItem === q.id && safetyFlag && (
              <div className="mt-6 grid gap-3" role="alert">
                <p className="text-sm font-semibold text-danger">{t.tests.itemSafety}</p>
                <CrisisBox t={t} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-6 py-4 sm:px-8">
        <Button variant="ghost" size="sm" disabled={i === 0} onClick={() => go(i - 1)}>
          <ArrowLeft className="size-4" aria-hidden /> {t.common.previous}
        </Button>
        <span className="hidden text-xs text-subtle sm:block">{t.tests.keyboardHint}</span>
        {i < total - 1 ? (
          <Button size="sm" variant="secondary" disabled={current == null} onClick={() => go(i + 1)}>
            {t.common.next} <ArrowRight className="size-4" aria-hidden />
          </Button>
        ) : (
          <Button size="sm" disabled={!allDone} onClick={() => onDone(score(test, answers))}>
            {t.tests.seeResults} <ChevronRight className="size-4" aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}

/* ───────── digit span ───────── */

function randomDigits(n: number) {
  const out: number[] = [];
  while (out.length < n) {
    const d = Math.floor(Math.random() * 10);
    if (d !== out[out.length - 1]) out.push(d);
  }
  return out;
}

function DigitSpan({ onDone }: { onDone: (r: Result) => void }) {
  const { t } = useI18n();
  const [len, setLen] = useState(3);
  const [seq, setSeq] = useState<number[]>(() => randomDigits(3));
  const [shown, setShown] = useState(-1);
  const [phase, setPhase] = useState<"show" | "input" | "feedback">("show");
  const [input, setInput] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const [best, setBest] = useState(0);
  const [misses, setMisses] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (phase !== "show") return;
    let k = -1;
    const id = setInterval(() => {
      k++;
      if (k < seq.length) setShown(k);
      else {
        clearInterval(id);
        setShown(-1);
        setPhase("input");
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    }, 900);
    return () => clearInterval(id);
  }, [phase, seq]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const right = input.replace(/\D/g, "") === seq.join("");
    setOk(right);
    setPhase("feedback");
    const nextBest = right ? Math.max(best, len) : best;
    const nextMisses = right ? 0 : misses + 1;
    setBest(nextBest);
    setMisses(nextMisses);
    setTimeout(() => {
      if (nextMisses >= 2 || len >= 12) return onDone({ score: nextBest, max: 12 });
      const nextLen = right ? len + 1 : len;
      setLen(nextLen);
      setSeq(randomDigits(nextLen));
      setInput("");
      setOk(null);
      setShown(-1);
      setPhase("show");
    }, 1100);
  }

  return (
    <div className="card p-6 text-center sm:p-10">
      <p className="text-sm text-muted">
        {t.tests.round} {len - 2} · {len} {t.tests.digits}
      </p>
      <div className="mx-auto mt-8 grid h-40 place-items-center" aria-live="polite">
        {phase === "show" ? (
          <AnimatePresence mode="wait">
            {shown >= 0 ? (
              <motion.span key={`${shown}-${seq[shown]}`} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="font-heading text-8xl font-bold text-accent tabular-nums">
                {seq[shown]}
              </motion.span>
            ) : (
              <motion.span key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-muted">
                {t.tests.watchDigits}
              </motion.span>
            )}
          </AnimatePresence>
        ) : phase === "input" ? (
          <form onSubmit={submit} className="w-full max-w-sm">
            <label htmlFor="ds" className="text-sm font-medium">
              {t.tests.typeDigits}
            </label>
            <input
              ref={inputRef}
              id="ds"
              inputMode="numeric"
              autoComplete="off"
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/[^\d]/g, "").slice(0, len))}
              className="mt-3 h-16 w-full rounded-2xl border border-line bg-bg text-center font-heading text-3xl tracking-[0.4em] outline-none focus:border-accent"
            />
            <Button type="submit" className="mt-4" disabled={input.length !== len}>
              {t.tests.check}
            </Button>
          </form>
        ) : (
          <motion.p initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("font-heading text-2xl font-bold", ok ? "text-accent-2" : "text-danger")}>
            {ok ? t.tests.correct : `${t.tests.wrong} · ${seq.join(" ")}`}
          </motion.p>
        )}
      </div>
      <p className="mt-6 text-xs text-subtle">
        {t.tests.longestSpan}: {best}
      </p>
    </div>
  );
}

/* ───────── Stroop ───────── */

const INKS = { red: "#d63c3c", blue: "#2f6fe4", green: "#16955f", yellow: "#c99a06" } as const;
type Ink = keyof typeof INKS;
const INK_KEYS = Object.keys(INKS) as Ink[];
const TRIALS = 20;

function makeTrials() {
  return Array.from({ length: TRIALS }, (_, i) => {
    const word = INK_KEYS[Math.floor(Math.random() * 4)];
    const congruent = i % 2 === 0;
    const ink = congruent ? word : INK_KEYS.filter((k) => k !== word)[Math.floor(Math.random() * 3)];
    return { word, ink, congruent };
  }).sort(() => Math.random() - 0.5);
}

function Stroop({ onDone }: { onDone: (r: Result) => void }) {
  const { t } = useI18n();
  const trials = useMemo(() => makeTrials(), []);
  const [i, setI] = useState(0);
  const [flash, setFlash] = useState<boolean | null>(null);
  const log = useRef<{ ok: boolean; rt: number; congruent: boolean }[]>([]);
  const start = useRef(0);

  useEffect(() => {
    start.current = performance.now();
  }, [i]);

  const answer = useCallback(
    (ink: Ink) => {
      if (flash !== null) return;
      const tr_ = trials[i];
      const ok = ink === tr_.ink;
      log.current.push({ ok, rt: performance.now() - start.current, congruent: tr_.congruent });
      setFlash(ok);
      setTimeout(() => {
        setFlash(null);
        if (i + 1 < TRIALS) setI(i + 1);
        else {
          const l = log.current;
          const correct = l.filter((x) => x.ok);
          const mean = (xs: typeof l) => (xs.length ? Math.round(xs.reduce((s, x) => s + x.rt, 0) / xs.length) : 0);
          const c = mean(correct.filter((x) => x.congruent));
          const inc = mean(correct.filter((x) => !x.congruent));
          onDone({ score: correct.length, max: TRIALS, meta: { rt: mean(correct), congruent: c, incongruent: inc, effect: inc && c ? inc - c : 0 } });
        }
      }, 350);
    },
    [flash, i, trials, onDone],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answer(INK_KEYS[n - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer]);

  const tr_ = trials[i];
  return (
    <div className="card p-6 text-center sm:p-10">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          {t.tests.trial} {i + 1} / {TRIALS}
        </span>
        <span>{t.tests.chooseInk}</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
        <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(i / TRIALS) * 100}%` }} />
      </div>
      <div className="grid h-48 place-items-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={i}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="select-none font-heading text-6xl font-extrabold uppercase tracking-wide sm:text-7xl"
            style={{ color: INKS[tr_.ink] }}
          >
            {t.tests.colors[tr_.word]}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {INK_KEYS.map((k, n) => (
          <button
            key={k}
            type="button"
            onClick={() => answer(k)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border border-line py-4 font-semibold transition-all hover:-translate-y-0.5 hover:border-accent",
              flash !== null && tr_.ink === k && (flash ? "border-accent-2 bg-accent-2/10" : "border-danger bg-danger/10"),
            )}
          >
            <span className="size-4 rounded-full" style={{ background: INKS[k] }} aria-hidden />
            {t.tests.colors[k]}
            <span className="hidden text-xs font-normal text-subtle sm:inline">({n + 1})</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ───────── results ───────── */

function Results({ test, result, recommendations, onRetake }: { test: Test; result: Result; recommendations: Recommendation[]; onRetake: () => void }) {
  const { t, tr, href } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const [saved, setSaved] = useState(false);
  const band = test.bands && !result.traits && test.kind !== "digit-span" && test.kind !== "stroop" ? bandFor(test, result.score) : undefined;
  const concerning = test.sensitive && (band?.tone === "danger" || band?.tone === "warning");

  function save() {
    saveTestResult({ testSlug: test.slug, score: result.score, max: result.max, traits: result.traits, meta: result.meta });
    setSaved(true);
    toast(t.tests.resultSaved);
  }

  return (
    <div className="grid gap-6">
      {result.safety && (
        <div className="grid gap-3" role="alert">
          <p className="font-semibold text-danger">{t.tests.itemSafety}</p>
          <CrisisBox t={t} />
        </div>
      )}
      <div className="card overflow-hidden">
        <div className="mesh-panel grain relative p-6 sm:p-8">
          <p className="relative text-sm opacity-85">{t.tests.results}</p>
          <h2 className="relative mt-1 font-heading text-2xl font-bold sm:text-3xl">{tr(test.title)}</h2>
          {!result.traits && (
            <div className="relative mt-5 flex flex-wrap items-end gap-x-4 gap-y-2">
              <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="font-heading text-6xl font-bold tabular-nums">
                {result.score}
              </motion.span>
              <span className="pb-2 text-lg opacity-80">/ {result.max}</span>
              {test.kind === "digit-span" && <span className="pb-2 text-sm opacity-85">{t.tests.longestSpan}</span>}
              {(test.kind === "quiz" || test.kind === "stroop") && <span className="pb-2 text-sm opacity-85">{t.tests.correctAnswers}</span>}
              {band && (
                <span className="mb-2 rounded-full border border-white/40 bg-white/15 px-3 py-1 text-sm font-semibold backdrop-blur-sm">{tr(band.label)}</span>
              )}
            </div>
          )}
        </div>
        <div className="p-6 sm:p-8">
          {result.traits && test.traits ? (
            <TraitBars traits={result.traits} labels={test.traits} />
          ) : (
            <ScoreBar value={result.score} max={result.max} bands={test.bands} />
          )}
          {band && (
            <div className="mt-6">
              <h3 className="font-heading font-semibold">{t.tests.interpretation}</h3>
              <p className="mt-1.5 text-muted">{tr(band.text)}</p>
            </div>
          )}
          {test.kind === "stroop" && result.meta && (
            <dl className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { label: t.tests.accuracy, value: `${Math.round((result.score / result.max) * 100)}%` },
                { label: t.tests.avgRt, value: `${result.meta.rt} ${t.tests.ms}` },
                { label: t.tests.stroopEffect, value: `${result.meta.effect > 0 ? "+" : ""}${result.meta.effect} ${t.tests.ms}` },
              ].map((m) => (
                <div key={m.label} className="rounded-2xl border border-line p-4">
                  <dt className="text-xs text-muted">{m.label}</dt>
                  <dd className="mt-1 font-heading text-2xl font-semibold tabular-nums">{m.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <Notice className="mt-6" icon={<Info className="size-4 text-accent" aria-hidden />}>
            {test.category === "cognitive" ? t.tests.cognitiveNote : t.tests.disclaimer}
          </Notice>
          <div className="mt-6 flex flex-wrap gap-3">
            {user ? (
              <Button onClick={save} disabled={saved}>
                {saved ? <Check className="size-4" aria-hidden /> : <Save className="size-4" aria-hidden />} {saved ? t.common.saved : t.tests.saveResult}
              </Button>
            ) : (
              <ButtonLink href={`${href("/login")}?next=${encodeURIComponent(href(`/tests/${test.slug}`))}`} variant="secondary">
                {t.tests.loginToSave}
              </ButtonLink>
            )}
            <Button variant="secondary" onClick={onRetake}>
              <RotateCcw className="size-4" aria-hidden /> {t.tests.retake}
            </Button>
            {saved && (
              <ButtonLink href={href("/dashboard/tests")} variant="ghost">
                {t.dashboard.tests} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            )}
          </div>
        </div>
      </div>

      {(test.sensitive || concerning) && (
        <Notice tone={concerning ? "warning" : "info"} icon={<ShieldAlert className={cn("size-4", concerning ? "text-warning" : "text-accent")} aria-hidden />}>
          {t.tests.talkToProfessional}{" "}
          <Link href={href("/specialists")} className="font-semibold text-accent hover:underline">
            {t.home.ctaSpecialist}
          </Link>
        </Notice>
      )}

      {recommendations.length > 0 && (
        <div className="card p-6">
          <h3 className="font-heading font-semibold">{t.tests.recommendations}</h3>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {recommendations.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="group flex items-center gap-3 rounded-xl border border-line p-3 text-sm font-medium transition-colors hover:border-accent/50">
                  <BookOpen className="size-4 text-accent" aria-hidden /> {r.title}
                  <ArrowRight className="ml-auto size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function ScoreBar({ value, max, bands }: { value: number; max: number; bands?: Test["bands"] }) {
  const { tr } = useI18n();
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div>
      <div className="relative h-3 overflow-hidden rounded-full bg-surface-2">
        {bands?.map((b, i) => {
          const from = i === 0 ? 0 : bands[i - 1].max;
          return <span key={i} className="absolute inset-y-0 border-r-2 border-[var(--bg)]" style={{ left: `${(from / max) * 100}%`, width: `${((b.max - from) / max) * 100}%` }} aria-hidden />;
        })}
        <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      {bands && (
        <div className="relative mt-2 h-4 text-[0.7rem] text-subtle">
          {bands.map((b, i) => {
            const from = i === 0 ? 0 : bands[i - 1].max;
            return (
              <span key={i} className="absolute truncate px-0.5" style={{ left: `${(from / max) * 100}%`, width: `${((b.max - from) / max) * 100}%` }}>
                {tr(b.label)}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TraitBars({ traits, labels }: { traits: Record<string, number>; labels: Record<string, { en: string; mn: string }> }) {
  const { t, tr } = useI18n();
  return (
    <div>
      <ul className="grid gap-5">
        {Object.entries(labels).map(([k, label], i) => {
          const v = traits[k] ?? 0;
          const pct = ((v - 1) / 4) * 100;
          return (
            <li key={k}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium">{tr(label)}</span>
                <span className="tabular-nums text-muted">{v.toFixed(1)} / 5</span>
              </div>
              <div className="relative mt-2 h-2.5 rounded-full bg-surface-2">
                <span className="absolute inset-y-0 left-1/2 w-px bg-line" aria-hidden />
                <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} animate={{ width: `${Math.max(4, pct)}%` }} transition={{ duration: 0.7, delay: i * 0.08 }} />
              </div>
              <div className="mt-1 flex justify-between text-[0.7rem] text-subtle">
                <span>{t.tests.lower}</span>
                <span>{t.tests.higher}</span>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-xs text-subtle">{t.tests.traitsNote}</p>
    </div>
  );
}
