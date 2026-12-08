"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Brain, CalendarCheck, Check, Eye, Grid3x3, Heart, ListOrdered, Play, Puzzle, RotateCcw, Sparkles, Timer, Trophy, X } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { MeshPanel } from "@/components/ui/mesh";
import { Button } from "@/components/ui/button";
import { ScoreHistoryChart } from "@/components/dashboard/charts";
import {
  INKS,
  INK_KEYS,
  dailySet,
  memoryPattern,
  quizSet,
  stroopItem,
  type GameItem,
  type Ink,
} from "@/content/brain-games";
import { saveTraining, useTraining, type GameKey, type TrainingSession } from "@/lib/store/user-data";
import { cn, todayKey } from "@/lib/utils";

type Finish = (score: number, level?: number) => void;

const ICONS: Record<GameKey, typeof Brain> = { memory: Grid3x3, attention: Eye, pattern: ListOrdered, logic: Puzzle, daily: CalendarCheck };
export const GAME_KEYS: GameKey[] = ["daily", "memory", "attention", "pattern", "logic"];

function useGameText() {
  const { t } = useI18n();
  const g = t.training;
  return {
    name: { memory: g.memory, attention: g.attention, pattern: g.pattern, logic: g.logic, daily: g.daily } as Record<GameKey, string>,
    desc: { memory: g.memoryDesc, attention: g.attentionDesc, pattern: g.patternDesc, logic: g.logicDesc, daily: g.dailyDesc } as Record<GameKey, string>,
    how: { memory: g.memoryHow, attention: g.attentionHow, pattern: g.patternHow, logic: g.logicHow, daily: g.dailyHow } as Record<GameKey, string>,
  };
}

const best = (s: TrainingSession[]) => (s.length ? Math.max(...s.map((x) => x.score)) : null);

/* ─────────────────────────── Hub ─────────────────────────── */
export function BrainTraining() {
  const { t } = useI18n();
  const [game, setGame] = useState<GameKey | null>(null);
  const [sessions] = useTraining();
  const text = useGameText();
  const topRef = useRef<HTMLDivElement>(null);

  const open = (g: GameKey | null) => {
    setGame(g);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div ref={topRef} className="scroll-mt-24">
      <AnimatePresence mode="wait" initial={false}>
        {game ? (
          <motion.div key={game} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
            <GameStage game={game} onExit={() => open(null)} />
          </motion.div>
        ) : (
          <motion.div key="hub" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {GAME_KEYS.map((g, i) => {
                const mine = sessions.filter((s) => s.game === g);
                const Icon = ICONS[g];
                const b = best(mine);
                const daily = g === "daily";
                const doneToday = daily && mine.some((s) => todayKey(new Date(s.at)) === todayKey());
                const card = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <span className={cn("grid size-12 place-items-center rounded-2xl", daily ? "bg-white/20" : "bg-accent/10 text-accent")}>
                        <Icon className="size-6" aria-hidden />
                      </span>
                      {doneToday && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold">
                          <Check className="size-3.5" aria-hidden /> {t.training.todayScore}: {mine[mine.length - 1].score}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-4 font-heading text-xl font-bold">{text.name[g]}</h3>
                    <p className="mt-1 text-sm text-muted">{text.desc[g]}</p>
                    {daily && (
                      <ul className="mt-5 hidden flex-wrap gap-2 lg:flex" aria-hidden>
                        {(["memory", "attention", "pattern", "logic"] as GameKey[]).map((k) => {
                          const I = ICONS[k];
                          return (
                            <li key={k} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                              <I className="size-3.5" /> {text.name[k]}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <div className="mt-auto flex items-end justify-between gap-3 pt-5">
                      <dl className="flex gap-5 text-sm">
                        <div>
                          <dt className="text-xs text-subtle">{t.training.best}</dt>
                          <dd className="font-heading text-lg font-bold">{b ?? "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-xs text-subtle">{t.training.sessions}</dt>
                          <dd className="font-heading text-lg font-bold">{mine.length}</dd>
                        </div>
                      </dl>
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-transform group-hover:translate-x-0.5", daily ? "bg-white text-[#1d4fc4]" : "bg-accent text-on-accent")}>
                        <Play className="size-3.5" aria-hidden />
                        {t.training.play}
                      </span>
                    </div>
                  </>
                );
                return (
                  <motion.button
                    key={g}
                    type="button"
                    onClick={() => open(g)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ y: -4 }}
                    className={cn("group text-left", daily && "sm:col-span-2 lg:col-span-1 lg:row-span-2")}
                  >
                    {daily ? (
                      <MeshPanel className="flex h-full flex-col rounded-3xl p-6 shadow-[0_24px_60px_-28px_rgb(47_111_228/0.7)] lg:p-8">{card}</MeshPanel>
                    ) : (
                      <div className="card flex h-full flex-col p-6 transition-shadow group-hover:shadow-lg">{card}</div>
                    )}
                  </motion.button>
                );
              })}
            </div>
            <Progress sessions={sessions} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Progress({ sessions }: { sessions: TrainingSession[] }) {
  const { t, href } = useI18n();
  const { user } = useAuth();
  const text = useGameText();
  const played = GAME_KEYS.filter((g) => sessions.some((s) => s.game === g));
  const [sel, setSel] = useState<GameKey>("memory");
  const current = played.includes(sel) ? sel : (played[0] ?? "memory");
  const mine = sessions.filter((s) => s.game === current);
  return (
    <section aria-labelledby="progress-h" className="card mt-10 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="progress-h" className="font-heading text-2xl font-bold">
          {t.training.progress}
        </h2>
        {played.length > 0 && (
          <div role="tablist" className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
            {played.map((g) => (
              <button
                key={g}
                role="tab"
                type="button"
                aria-selected={current === g}
                onClick={() => setSel(g)}
                className={cn("relative rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors", current === g ? "text-on-accent" : "text-muted hover:text-fg")}
              >
                {current === g && <motion.span layoutId="progress-tab" className="absolute inset-0 rounded-full bg-accent" />}
                <span className="relative">{text.name[g]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="mt-6">
        {played.length ? (
          <>
            <dl className="mb-6 grid grid-cols-3 gap-3 sm:max-w-md">
              <Stat label={t.training.best} value={best(mine) ?? "—"} />
              <Stat label={t.training.sessions} value={mine.length} />
              <Stat label={t.training.last} value={mine.length ? mine[mine.length - 1].score : "—"} />
            </dl>
            <ScoreHistoryChart sessions={mine} label={text.name[current]} />
          </>
        ) : (
          <p className="grid h-40 place-items-center rounded-2xl border border-dashed border-line px-6 text-center text-sm text-muted">{t.training.noProgress}</p>
        )}
      </div>
      {!user && (
        <p className="mt-4 text-sm text-muted">
          <Link href={href("/login?next=" + encodeURIComponent(href("/services/brain-training")))} className="font-semibold text-accent hover:underline">
            {t.nav.login}
          </Link>{" "}
          · {t.training.loginHint}
        </p>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface-2 px-4 py-3">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 font-heading text-xl font-bold">{value}</dd>
    </div>
  );
}

/* ─────────────────────────── Stage ─────────────────────────── */
type Result = { score: number; level?: number; newBest: boolean };

function GameStage({ game, onExit }: { game: GameKey; onExit: () => void }) {
  const { t } = useI18n();
  const text = useGameText();
  const [sessions] = useTraining();
  const [stage, setStage] = useState<"intro" | "play" | "result">("intro");
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const Icon = ICONS[game];
  const mine = sessions.filter((s) => s.game === game);
  const today = todayKey();
  const todays = game === "daily" ? mine.filter((s) => todayKey(new Date(s.at)) === today) : [];

  const finish: Finish = (score, level) => {
    const prev = best(mine);
    saveTraining({ game, score, level });
    setResult({ score, level, newBest: prev !== null && score > prev });
    setStage("result");
  };
  const start = () => {
    setRun((r) => r + 1);
    setStage("play");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <MeshPanel className="min-h-[32rem] rounded-[1.75rem] p-5 md:p-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold hover:bg-white/25">
            <ArrowLeft className="size-4" aria-hidden /> {t.training.allGames}
          </button>
          <span className="inline-flex items-center gap-2 font-heading font-bold">
            <Icon className="size-5" aria-hidden /> {text.name[game]}
          </span>
        </div>
        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} className="mx-auto flex max-w-md flex-col items-center py-10 text-center">
              <span className="grid size-20 place-items-center rounded-3xl bg-white/20 shadow-[0_0_60px_rgb(255_255_255/0.3)_inset]">
                <Icon className="size-10" aria-hidden />
              </span>
              <h2 className="mt-6 font-heading text-3xl font-bold">{text.name[game]}</h2>
              <p className="mt-3 leading-relaxed text-muted">{text.how[game]}</p>
              {todays.length > 0 && (
                <p className="mt-4 rounded-2xl bg-white/15 px-4 py-3 text-sm">
                  {t.training.dailyDone} {t.training.todayScore}: <strong>{todays[0].score}</strong>
                </p>
              )}
              <Button size="lg" className="mt-8" onClick={start}>
                <Play className="size-4" aria-hidden /> {todays.length ? t.training.playAgain : t.training.start}
              </Button>
            </motion.div>
          )}
          {stage === "play" && (
            <motion.div key={`play-${run}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {game === "memory" && <MemoryGrid onFinish={finish} />}
              {game === "attention" && <FocusGame onFinish={finish} />}
              {(game === "pattern" || game === "logic") && <Quiz makeItems={() => quizSet(game)} onFinish={finish} />}
              {game === "daily" && <Quiz makeItems={() => dailySet(today)} onFinish={finish} />}
            </motion.div>
          )}
          {stage === "result" && result && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="mx-auto flex max-w-md flex-col items-center py-8 text-center">
              <motion.span initial={{ rotate: -12, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }} className="grid size-20 place-items-center rounded-full bg-white/20">
                <Trophy className="size-10" aria-hidden />
              </motion.span>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-muted">{t.training.gameOver}</p>
              <p className="mt-2 font-heading text-6xl font-bold tabular-nums">{result.score}</p>
              <p className="text-muted">
                {game === "memory" ? t.training.score : t.training.correctAnswers}
                {result.level != null && ` · ${t.training.levelReached}: ${result.level}`}
              </p>
              {result.newBest && (
                <motion.p initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }} className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#1d4fc4]">
                  <Sparkles className="size-4" aria-hidden /> {t.training.newBest}
                </motion.p>
              )}
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted">
                <Check className="size-4" aria-hidden /> {t.training.saved}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button size="lg" onClick={start}>
                  <RotateCcw className="size-4" aria-hidden /> {t.training.playAgain}
                </Button>
                <button type="button" onClick={onExit} className="rounded-full px-5 font-semibold underline-offset-4 hover:underline">
                  {t.training.allGames}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </MeshPanel>
      <aside className="card h-fit p-6">
        <h3 className="font-heading text-lg font-bold">{t.training.howTo}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{text.how[game]}</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          <Stat label={t.training.best} value={best(mine) ?? "—"} />
          <Stat label={t.training.sessions} value={mine.length} />
        </dl>
      </aside>
    </div>
  );
}

/* ─────────────────────────── Memory grid ─────────────────────────── */
type Round = { level: number; size: number; cells: number[] };

function MemoryGrid({ onFinish }: { onFinish: Finish }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [round, setRound] = useState<Round>(() => ({ level: 0, ...memoryPattern(Math.random, 0) }));
  const [phase, setPhase] = useState<"show" | "input" | "good" | "bad">("show");
  const [picked, setPicked] = useState<number[]>([]);
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);

  // memorise phase → input phase
  useEffect(() => {
    if (phase !== "show") return;
    const id = window.setTimeout(() => setPhase("input"), 900 + round.cells.length * 280);
    return () => window.clearTimeout(id);
  }, [phase, round]);

  const next = (level: number) => {
    setRound({ level, ...memoryPattern(Math.random, level) });
    setPicked([]);
    setWrong(null);
    setPhase("show");
  };

  const tap = (cell: number) => {
    if (phase !== "input" || picked.includes(cell)) return;
    if (!round.cells.includes(cell)) {
      setWrong(cell);
      setPhase("bad");
      const left = lives - 1;
      setLives(left);
      window.setTimeout(() => (left <= 0 ? onFinish(score, round.level + 1) : next(round.level)), 1100);
      return;
    }
    const nextPicked = [...picked, cell];
    setPicked(nextPicked);
    if (nextPicked.length === round.cells.length) {
      setPhase("good");
      const s = score + round.cells.length;
      setScore(s);
      window.setTimeout(() => next(round.level + 1), 650);
    }
  };

  const lit = (c: number) => phase === "show" || phase === "bad" ? round.cells.includes(c) : picked.includes(c);
  const label = phase === "show" ? t.training.watch : phase === "good" ? t.training.correct : phase === "bad" ? t.training.wrong : t.training.yourTurn;

  return (
    <div className="flex flex-col items-center">
      <div className="mb-5 flex w-full max-w-sm items-center justify-between text-sm font-semibold">
        <span>
          {t.training.level} {round.level + 1}
        </span>
        <span className="inline-flex items-center gap-1" aria-label={`${t.training.lives}: ${lives}`}>
          {[0, 1, 2].map((i) => (
            <Heart key={i} className={cn("size-4", i < lives ? "fill-white" : "opacity-30")} aria-hidden />
          ))}
        </span>
        <span>
          {t.training.score} {score}
        </span>
      </div>
      <p className="mb-4 h-7 font-heading text-xl font-bold" aria-live="polite">
        {label}
      </p>
      <div className="grid w-full max-w-sm gap-2.5" style={{ gridTemplateColumns: `repeat(${round.size}, minmax(0, 1fr))` }}>
        {Array.from({ length: round.size * round.size }, (_, c) => {
          const on = lit(c);
          const isWrong = wrong === c;
          return (
            <motion.button
              key={`${round.level}-${round.cells.join()}-${c}`}
              type="button"
              aria-label={`${c + 1}`}
              aria-pressed={picked.includes(c)}
              disabled={phase !== "input"}
              onClick={() => tap(c)}
              initial={reduce ? false : { scale: 0.85, opacity: 0 }}
              animate={{ scale: on && !reduce ? 1.04 : 1, opacity: 1 }}
              transition={{ duration: 0.18, delay: reduce ? 0 : (c % round.size) * 0.02 }}
              className={cn(
                "aspect-square rounded-2xl border transition-colors duration-200",
                isWrong
                  ? "border-white bg-[#c2413b]"
                  : on
                    ? "border-white bg-white shadow-[0_0_30px_rgb(255_255_255/0.6)]"
                    : "border-white/25 bg-white/10 enabled:hover:bg-white/20",
              )}
            >
              {isWrong && <X className="mx-auto size-6 text-white" aria-hidden />}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────── Focus (Stroop) ─────────────────────────── */
const FOCUS_SECONDS = 45;

function InkButtons({ onPick, disabled, highlight }: { onPick: (i: number) => void; disabled?: boolean; highlight?: { index: number; ok: boolean } | null }) {
  const { t } = useI18n();
  return (
    <div className="grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
      {INK_KEYS.map((k, i) => (
        <button
          key={k}
          type="button"
          disabled={disabled}
          onClick={() => onPick(i)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/90 px-3 py-3 font-semibold text-[#14213a] transition-transform hover:scale-[1.03] active:scale-95",
            highlight?.index === i && (highlight.ok ? "ring-4 ring-[#7af0c5]" : "ring-4 ring-[#ff9a9a]"),
          )}
        >
          <span className="size-4 rounded-full" style={{ background: INKS[k] }} aria-hidden />
          {t.tests.colors[k]}
          <kbd className="ml-auto hidden text-xs text-[#5b6b85] sm:inline">{i + 1}</kbd>
        </button>
      ))}
    </div>
  );
}

function StroopWord({ word, ink, id }: { word: Ink; ink: Ink; id: string | number }) {
  const { t } = useI18n();
  return (
    <div className="grid h-36 w-full max-w-xl place-items-center rounded-3xl bg-white shadow-[0_20px_50px_-20px_rgb(10_30_90/0.5)]">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.14 }}
          className="font-heading text-5xl font-extrabold tracking-tight"
          style={{ color: INKS[ink] }}
        >
          {t.tests.colors[word]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function useNumberKeys(handler: (i: number) => void, enabled: boolean) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) ref.current(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}

function FocusGame({ onFinish }: { onFinish: Finish }) {
  const { t } = useI18n();
  const [item, setItem] = useState(() => ({ n: 0, ...stroopItem(Math.random) }));
  const [left, setLeft] = useState(FOCUS_SECONDS);
  const [flash, setFlash] = useState<{ index: number; ok: boolean } | null>(null);
  const stats = useRef({ correct: 0, wrong: 0 });
  const [correct, setCorrect] = useState(0);
  const startRef = useRef(0);
  const finished = useRef(false);
  const finishRef = useRef(onFinish);
  useEffect(() => {
    finishRef.current = onFinish;
  });

  useEffect(() => {
    startRef.current = performance.now();
    const id = window.setInterval(() => {
      const l = Math.max(0, FOCUS_SECONDS - Math.floor((performance.now() - startRef.current) / 1000));
      setLeft(l);
      if (l <= 0 && !finished.current) {
        finished.current = true;
        window.clearInterval(id);
        finishRef.current(stats.current.correct);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, []);

  const pick = useCallback(
    (i: number) => {
      if (finished.current) return;
      const ok = i === item.answer;
      if (ok) stats.current.correct++;
      else stats.current.wrong++;
      setCorrect(stats.current.correct);
      setFlash({ index: i, ok });
      setItem((prev) => ({ n: prev.n + 1, ...stroopItem(Math.random) }));
    },
    [item.answer],
  );
  useNumberKeys(pick, true);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex w-full max-w-xl items-center justify-between text-sm font-semibold">
        <span className="inline-flex items-center gap-1.5">
          <Timer className="size-4" aria-hidden /> {t.training.timeLeft}: <span className="tabular-nums">{left}</span>
        </span>
        <span>
          {t.training.correctAnswers}: <span className="tabular-nums">{correct}</span>
        </span>
      </div>
      <div className="h-1.5 w-full max-w-xl overflow-hidden rounded-full bg-white/20">
        <div className="h-full rounded-full bg-white transition-[width] duration-200 ease-linear" style={{ width: `${(left / FOCUS_SECONDS) * 100}%` }} />
      </div>
      <p className="font-semibold">{t.training.tapInk}</p>
      <StroopWord word={item.word} ink={item.ink} id={item.n} />
      <InkButtons onPick={pick} highlight={flash} />
      <p className="hidden text-xs text-muted sm:block">{t.training.keysHint}</p>
    </div>
  );
}

/* ─────────────────────────── Quiz (pattern, logic, daily) ─────────────────────────── */
const RECALL_MS = 3000;

function Quiz({ makeItems, onFinish }: { makeItems: () => GameItem[]; onFinish: Finish }) {
  const { t, tr } = useI18n();
  const [items] = useState(makeItems);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showing, setShowing] = useState(items[0].kind === "recall");
  const item = items[i];

  useEffect(() => {
    if (!showing) return;
    const id = window.setTimeout(() => setShowing(false), RECALL_MS);
    return () => window.clearTimeout(id);
  }, [showing, i]);

  const choose = (k: number) => {
    if (picked !== null || showing) return;
    const ok = k === item.answer;
    const s = score + (ok ? 1 : 0);
    setPicked(k);
    setScore(s);
    window.setTimeout(() => {
      if (i + 1 >= items.length) return onFinish(s);
      setI(i + 1);
      setPicked(null);
      setShowing(items[i + 1].kind === "recall");
    }, ok ? 600 : 1100);
  };
  useNumberKeys(choose, true);

  const optionLabels: string[] =
    item.kind === "choice" ? item.options.map((o) => tr(o)) : item.kind === "recall" ? item.options.map(String) : INK_KEYS.map((k) => t.tests.colors[k]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-6">
      <div className="w-full">
        <div className="mb-2 flex justify-between text-sm font-semibold">
          <span>
            {t.training.question} {i + 1} / {items.length}
          </span>
          <span>
            {t.training.correctAnswers}: {score}
          </span>
        </div>
        <div className="flex gap-1">
          {items.map((_, k) => (
            <span key={k} className={cn("h-1.5 flex-1 rounded-full transition-colors", k < i ? "bg-white" : k === i ? "bg-white/70" : "bg-white/20")} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="flex w-full flex-col items-center gap-5">
          {item.kind === "choice" && (
            <>
              <p className="text-center font-heading text-2xl font-bold">{tr(item.question)}</p>
              {item.lines.length > 0 && (
                <div className="w-full rounded-3xl bg-white px-6 py-5 text-center text-[#14213a] shadow-[0_20px_50px_-20px_rgb(10_30_90/0.5)]">
                  {item.lines.map((l, k) => (
                    <p key={k} className={cn("leading-relaxed", item.big ? "font-heading text-3xl font-bold tracking-wide" : "text-lg font-medium")}>
                      {tr(l)}
                    </p>
                  ))}
                </div>
              )}
            </>
          )}
          {item.kind === "stroop" && (
            <>
              <p className="font-heading text-2xl font-bold">{t.training.tapInk}</p>
              <StroopWord word={item.word} ink={item.ink} id={i} />
            </>
          )}
          {item.kind === "recall" && (
            <>
              <p className="font-heading text-2xl font-bold">{showing ? t.training.memorize : t.training.notShown}</p>
              <div className="grid h-36 w-full place-items-center rounded-3xl bg-white text-[#14213a] shadow-[0_20px_50px_-20px_rgb(10_30_90/0.5)]">
                {showing ? (
                  <div className="flex flex-col items-center gap-4">
                    <p className="font-heading text-5xl font-extrabold tracking-[0.3em] tabular-nums">{item.digits.join("")}</p>
                    <motion.span className="block h-1 w-48 origin-left rounded-full bg-[#2f6fe4]" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: RECALL_MS / 1000, ease: "linear" }} />
                  </div>
                ) : (
                  <p className="font-heading text-5xl font-extrabold tracking-[0.3em] text-[#c5cfdf]">{"•".repeat(item.digits.length)}</p>
                )}
              </div>
            </>
          )}

          {item.kind === "stroop" ? (
            <InkButtons onPick={choose} disabled={picked !== null} highlight={picked !== null ? { index: picked, ok: picked === item.answer } : null} />
          ) : (
            <div className={cn("grid w-full gap-3", optionLabels.length === 3 ? "grid-cols-3" : "grid-cols-2", showing && "invisible")} aria-hidden={showing || undefined}>
              {optionLabels.map((label, k) => {
                const state = picked === null ? null : k === item.answer ? "right" : k === picked ? "wrong" : "dim";
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={picked !== null || showing}
                    onClick={() => choose(k)}
                    className={cn(
                      "relative rounded-2xl border px-4 py-4 font-heading text-xl font-bold transition-all",
                      state === "right" && "border-white bg-[#12977a] text-white",
                      state === "wrong" && "border-white bg-[#c2413b] text-white",
                      state === "dim" && "border-white/20 bg-white/10 opacity-60",
                      state === null && "border-white/30 bg-white/90 text-[#14213a] hover:scale-[1.02] active:scale-95 disabled:opacity-40",
                    )}
                  >
                    {label}
                    <kbd className={cn("absolute right-3 top-2 hidden text-xs font-normal sm:block", state ? "text-white/80" : "text-[#5b6b85]")}>{k + 1}</kbd>
                    {state === "right" && <Check className="absolute bottom-2 right-2.5 size-4" aria-hidden />}
                  </button>
                );
              })}
            </div>
          )}
          <p className="h-6 font-semibold" aria-live="polite">
            {picked !== null && (picked === item.answer ? t.training.correct : t.training.wrong)}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
