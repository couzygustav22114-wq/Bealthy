import type { L } from "@/lib/i18n/config";
import { seeded } from "@/lib/utils";

/**
 * Item generators for the brain-training games. Everything is generated and checked in code,
 * so every puzzle has exactly one correct answer. Pass a seeded RNG for the daily challenge.
 */
export type Rng = () => number;

export const INKS = { red: "#d63c3c", blue: "#2f6fe4", green: "#16955f", yellow: "#c99a06" } as const;
export type Ink = keyof typeof INKS;
export const INK_KEYS = Object.keys(INKS) as Ink[];

export type ChoiceItem = { kind: "choice"; game: "pattern" | "logic"; question: L; lines: L[]; options: L[]; answer: number; big?: boolean };
export type StroopItem = { kind: "stroop"; word: Ink; ink: Ink; answer: number };
export type RecallItem = { kind: "recall"; digits: number[]; options: number[]; answer: number };
export type GameItem = ChoiceItem | StroopItem | RecallItem;

const same = (s: string | number): L => ({ en: String(s), mn: String(s) });
const int = (rng: Rng, lo: number, hi: number) => lo + Math.floor(rng() * (hi - lo + 1));
const pick = <T,>(rng: Rng, xs: readonly T[]) => xs[Math.floor(rng() * xs.length)];
function shuffle<T>(rng: Rng, xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Four options with the answer placed at a random index. */
function withDistractors(rng: Rng, answer: number, spread: number[]): { options: L[]; answer: number } {
  const set = new Set<number>([answer]);
  for (const d of shuffle(rng, spread)) {
    if (set.size >= 4) break;
    const v = answer + d;
    if (v >= 0) set.add(v);
  }
  let k = 1;
  while (set.size < 4) set.add(answer + spread.length + k++);
  const opts = shuffle(rng, [...set]);
  return { options: opts.map(same), answer: opts.indexOf(answer) };
}

/* ── Pattern: number sequences ─────────────────────────────── */
export function patternItem(rng: Rng, level = 0): ChoiceItem {
  const kinds = level < 2 ? ["add", "add", "geo"] : level < 4 ? ["add", "geo", "alt", "square", "steps"] : ["alt", "square", "steps", "fib", "sub", "geo"];
  const kind = pick(rng, kinds);
  let seq: number[] = [];
  if (kind === "add") {
    const a = int(rng, 1, 20), s = int(rng, 2, level < 2 ? 6 : 12);
    seq = Array.from({ length: 6 }, (_, i) => a + i * s);
  } else if (kind === "sub") {
    const s = int(rng, 3, 9), a = s * 6 + int(rng, 2, 30);
    seq = Array.from({ length: 6 }, (_, i) => a - i * s);
  } else if (kind === "geo") {
    const a = int(rng, 1, 4), r = level < 3 ? 2 : pick(rng, [2, 3]);
    seq = Array.from({ length: 6 }, (_, i) => a * r ** i);
  } else if (kind === "alt") {
    const a = int(rng, 1, 15), x = int(rng, 2, 7);
    let y = int(rng, 1, 9);
    if (y === x) y += 2;
    seq = [a];
    for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? x : y));
  } else if (kind === "square") {
    const k = int(rng, 1, 6);
    seq = Array.from({ length: 6 }, (_, i) => (k + i) ** 2);
  } else if (kind === "steps") {
    const a = int(rng, 1, 10), s = int(rng, 1, 3);
    seq = [a];
    for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + s * i);
  } else {
    const a = int(rng, 1, 4), b = int(rng, a, a + 4);
    seq = [a, b];
    while (seq.length < 6) seq.push(seq[seq.length - 1] + seq[seq.length - 2]);
  }
  const answer = seq[5];
  const spread = answer > 40 ? [-6, 6, -4, 4, 10, -10, 2] : [-2, 2, -1, 1, 3, -3, 4];
  const d = withDistractors(rng, answer, spread);
  return {
    kind: "choice",
    game: "pattern",
    big: true,
    question: { en: "What comes next?", mn: "Дараагийн тоо аль вэ?" },
    lines: [same(`${seq.slice(0, 5).join(",  ")},  ?`)],
    ...d,
  };
}

/* ── Logic ─────────────────────────────────────────────────── */
// Mongolian names with their ablative (comparison) forms, checked for vowel harmony.
const PEOPLE = [
  { en: "Bat", mn: "Бат", abl: "Батаас" },
  { en: "Dorj", mn: "Дорж", abl: "Доржоос" },
  { en: "Saraa", mn: "Сараа", abl: "Сараагаас" },
  { en: "Naraa", mn: "Нараа", abl: "Нараагаас" },
  { en: "Bold", mn: "Болд", abl: "Болдоос" },
  { en: "Enkh", mn: "Энх", abl: "Энхээс" },
  { en: "Ganaa", mn: "Ганаа", abl: "Ганаагаас" },
];
const TRAITS = [
  {
    en: (a: string, b: string) => `${a} is taller than ${b}.`,
    mn: (a: string, bAbl: string) => `${a} ${bAbl} өндөр.`,
    most: { en: "Who is the tallest?", mn: "Хамгийн өндөр нь хэн бэ?" },
    least: { en: "Who is the shortest?", mn: "Хамгийн намхан нь хэн бэ?" },
  },
  {
    en: (a: string, b: string) => `${a} is older than ${b}.`,
    mn: (a: string, bAbl: string) => `${a} ${bAbl} ахмад.`,
    most: { en: "Who is the oldest?", mn: "Хамгийн ахмад нь хэн бэ?" },
    least: { en: "Who is the youngest?", mn: "Хамгийн залуу нь хэн бэ?" },
  },
  {
    en: (a: string, b: string) => `${a} runs faster than ${b}.`,
    mn: (a: string, bAbl: string) => `${a} ${bAbl} хурдан гүйдэг.`,
    most: { en: "Who is the fastest?", mn: "Хамгийн хурдан нь хэн бэ?" },
    least: { en: "Who is the slowest?", mn: "Хамгийн удаан нь хэн бэ?" },
  },
];

function orderingItem(rng: Rng, level: number): ChoiceItem {
  const n = level < 3 ? 3 : 4;
  const ranked = shuffle(rng, PEOPLE).slice(0, n); // ranked[0] has the most of the trait
  const trait = pick(rng, TRAITS);
  const facts = shuffle(
    rng,
    ranked.slice(0, -1).map((p, i) => ({ en: trait.en(p.en, ranked[i + 1].en), mn: trait.mn(p.mn, ranked[i + 1].abl) })),
  );
  const most = rng() < 0.5;
  const target = most ? ranked[0] : ranked[n - 1];
  const opts = shuffle(rng, ranked);
  return {
    kind: "choice",
    game: "logic",
    question: most ? trait.most : trait.least,
    lines: facts,
    options: opts.map((p) => ({ en: p.en, mn: p.mn })),
    answer: opts.indexOf(target),
  };
}

function balanceItem(rng: Rng, level: number): ChoiceItem {
  const a = int(rng, 2, level < 3 ? 3 : 4);
  const b = int(rng, 2, level < 3 ? 3 : 5);
  const lines = [same(`1 ▲ = ${a} ■`), same(`1 ■ = ${b} ●`)];
  let answer = a * b;
  if (level >= 4 && rng() < 0.5) {
    const c = int(rng, 2, 3);
    lines.unshift(same(`1 ◆ = ${c} ▲`));
    answer *= c;
    const d = withDistractors(rng, answer, [-a, a, -b, b, 1, -1, c]);
    return { kind: "choice", game: "logic", big: true, question: { en: "How many ● equal one ◆?", mn: "Нэг ◆ хэдэн ●-тэй тэнцэх вэ?" }, lines, ...d };
  }
  const d = withDistractors(rng, answer, [-a, a, -b, b, 1, -1, a + b - answer]);
  return { kind: "choice", game: "logic", big: true, question: { en: "How many ● equal one ▲?", mn: "Нэг ▲ хэдэн ●-тэй тэнцэх вэ?" }, lines, ...d };
}

const RULES: ((n: number) => boolean)[] = [
  (n) => n % 2 === 0,
  (n) => n % 3 === 0,
  (n) => n % 4 === 0,
  (n) => n % 5 === 0,
  (n) => n % 10 === 0,
  (n) => Number.isInteger(Math.sqrt(n)),
];
/** Indexes that a simple rule singles out (only one item breaks or only one item follows it). */
function singledOut(nums: number[]) {
  const out = new Set<number>();
  for (const r of RULES) {
    const yes = nums.map(r);
    const count = yes.filter(Boolean).length;
    if (count === 1) out.add(yes.indexOf(true));
    if (count === nums.length - 1) out.add(yes.indexOf(false));
  }
  return out;
}

function oddOneOutItem(rng: Rng): ChoiceItem {
  for (let tries = 0; tries < 200; tries++) {
    const k = pick(rng, [3, 4, 5, 6, 7, 9]);
    const set = new Set<number>();
    while (set.size < 3) set.add(k * int(rng, 2, 12));
    let odd = int(rng, 6, k * 12);
    while (odd % k === 0 || set.has(odd)) odd++;
    const nums = shuffle(rng, [...set, odd]);
    const s = singledOut(nums);
    if (s.size === 1 && s.has(nums.indexOf(odd))) {
      return {
        kind: "choice",
        game: "logic",
        question: { en: "Which number doesn't belong?", mn: "Аль тоо бусдаасаа ялгаатай вэ?" },
        lines: [],
        options: nums.map(same),
        answer: nums.indexOf(odd),
      };
    }
  }
  return orderingItem(rng, 0);
}

export function logicItem(rng: Rng, level = 0): ChoiceItem {
  const r = rng();
  if (r < 0.45) return orderingItem(rng, level);
  if (r < 0.75) return balanceItem(rng, level);
  return oddOneOutItem(rng);
}

/* ── Focus (Stroop) ────────────────────────────────────────── */
export function stroopItem(rng: Rng, congruentShare = 0.35): StroopItem {
  const word = pick(rng, INK_KEYS);
  const ink = rng() < congruentShare ? word : pick(rng, INK_KEYS.filter((k) => k !== word));
  return { kind: "stroop", word, ink, answer: INK_KEYS.indexOf(ink) };
}

/* ── Recall: which digit was not shown ─────────────────────── */
export function recallItem(rng: Rng, length = 5): RecallItem {
  const pool = shuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const digits = pool.slice(0, length);
  const missing = pool[length];
  const opts = shuffle(rng, [missing, ...shuffle(rng, digits).slice(0, 3)]);
  return { kind: "recall", digits, options: opts, answer: opts.indexOf(missing) };
}

/* ── Sets ──────────────────────────────────────────────────── */
export const QUIZ_LENGTH = 8;

export function quizSet(game: "pattern" | "logic", rng: Rng = Math.random): ChoiceItem[] {
  return Array.from({ length: QUIZ_LENGTH }, (_, i) => (game === "pattern" ? patternItem(rng, i) : logicItem(rng, i)));
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Daily challenge: the same 10 items for everyone on a given date. */
export function dailySet(dateKey: string): GameItem[] {
  const rng = seeded(hash(`bealthy-daily-${dateKey}`));
  return [
    recallItem(rng, 5),
    stroopItem(rng),
    patternItem(rng, 1),
    logicItem(rng, 1),
    stroopItem(rng),
    recallItem(rng, 6),
    patternItem(rng, 3),
    logicItem(rng, 3),
    stroopItem(rng),
    patternItem(rng, 5),
  ];
}

/* ── Memory grid levels ────────────────────────────────────── */
export function gridFor(level: number) {
  const size = level < 3 ? 3 : level < 7 ? 4 : 5;
  const tiles = Math.min(3 + level, size * size - 3);
  return { size, tiles };
}
export function memoryPattern(rng: Rng, level: number) {
  const { size, tiles } = gridFor(level);
  return { size, cells: shuffle(rng, Array.from({ length: size * size }, (_, i) => i)).slice(0, tiles) };
}
