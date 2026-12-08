"use client";
/**
 * Personal data repositories (demo mode: localStorage, namespaced "bealthy:").
 * Each maps 1:1 to a Supabase table protected by RLS (owner-only), see supabase/migrations:
 *   test_results, mood_entries, training_sessions, meditation_sessions, goals, user_settings.
 */
import { readKey, useLocal, writeKey } from "./local";
import { todayKey, uid } from "@/lib/utils";

/* ── Test results ─────────────────────────────────────────── */
export type TestResult = {
  id: string;
  testSlug: string;
  score: number;
  max: number;
  /** Per-trait averages for personality tests. */
  traits?: Record<string, number>;
  /** Extra measurements, e.g. reaction times (ms) for the Stroop exercise. */
  meta?: Record<string, number>;
  at: string;
};
const RESULTS = "test-results";
export const useTestResults = () => useLocal<TestResult[]>(RESULTS, []);
export function saveTestResult(r: Omit<TestResult, "id" | "at">) {
  const item: TestResult = { ...r, id: uid(), at: new Date().toISOString() };
  writeKey(RESULTS, [item, ...readKey<TestResult[]>(RESULTS, [])]);
  return item;
}
export function deleteTestResult(id: string) {
  writeKey(RESULTS, readKey<TestResult[]>(RESULTS, []).filter((r) => r.id !== id));
}

/* ── Mood entries (one per day; saving again replaces that day) ─ */
export type MoodEntry = { id: string; date: string; mood: 1 | 2 | 3 | 4 | 5; factors: number[]; note?: string; at: string };
const MOOD = "mood-entries";
export const useMoodEntries = () => useLocal<MoodEntry[]>(MOOD, []);
export function saveMood(e: Omit<MoodEntry, "id" | "at" | "date"> & { date?: string }) {
  const date = e.date ?? todayKey();
  const rest = readKey<MoodEntry[]>(MOOD, []).filter((x) => x.date !== date);
  const item: MoodEntry = { ...e, date, id: uid(), at: new Date().toISOString() };
  writeKey(MOOD, [...rest, item].sort((a, b) => a.date.localeCompare(b.date)));
  return item;
}
export function deleteMood(id: string) {
  writeKey(MOOD, readKey<MoodEntry[]>(MOOD, []).filter((x) => x.id !== id));
}

/* ── Brain training sessions ─────────────────────────────── */
export type GameKey = "memory" | "attention" | "pattern" | "logic" | "daily";
export type TrainingSession = { id: string; game: GameKey; score: number; level?: number; at: string };
const TRAINING = "training-sessions";
export const useTraining = () => useLocal<TrainingSession[]>(TRAINING, []);
export function saveTraining(s: Omit<TrainingSession, "id" | "at">) {
  const item: TrainingSession = { ...s, id: uid(), at: new Date().toISOString() };
  writeKey(TRAINING, [...readKey<TrainingSession[]>(TRAINING, []), item]);
  return item;
}

/* ── Breathing / meditation sessions ─────────────────────── */
export type BreathingKey = "box" | "relax" | "coherent";
export type MeditationSession = { id: string; technique: BreathingKey | string; cycles: number; seconds: number; at: string };
const MEDITATION = "meditation-sessions";
export const useMeditation = () => useLocal<MeditationSession[]>(MEDITATION, []);
export function saveMeditation(s: Omit<MeditationSession, "id" | "at">) {
  const item: MeditationSession = { ...s, id: uid(), at: new Date().toISOString() };
  writeKey(MEDITATION, [...readKey<MeditationSession[]>(MEDITATION, []), item]);
  return item;
}

/* ── Academy progress: completed lesson slugs per course ─── */
const ACADEMY = "academy-progress";
export type AcademyProgress = Record<string, string[]>;
export const useAcademyProgress = () => useLocal<AcademyProgress>(ACADEMY, {});
export function setLessonDone(course: string, lesson: string, done = true) {
  const all = readKey<AcademyProgress>(ACADEMY, {});
  const cur = new Set(all[course] ?? []);
  if (done) cur.add(lesson);
  else cur.delete(lesson);
  writeKey(ACADEMY, { ...all, [course]: [...cur] });
}
export function resetCourse(course: string) {
  const all = readKey<AcademyProgress>(ACADEMY, {});
  delete all[course];
  writeKey(ACADEMY, all);
}

/* ── Daily goals ─────────────────────────────────────────── */
export type Goal = { id: string; text: string; doneOn: string[]; createdAt: string };
const GOALS = "goals";
export const useGoals = () => useLocal<Goal[]>(GOALS, []);
export function addGoal(text: string) {
  writeKey(GOALS, [...readKey<Goal[]>(GOALS, []), { id: uid(), text: text.trim().slice(0, 80), doneOn: [], createdAt: new Date().toISOString() }]);
}
export function toggleGoal(id: string, day = todayKey()) {
  writeKey(
    GOALS,
    readKey<Goal[]>(GOALS, []).map((g) => (g.id === id ? { ...g, doneOn: g.doneOn.includes(day) ? g.doneOn.filter((d) => d !== day) : [...g.doneOn, day] } : g)),
  );
}
export function removeGoal(id: string) {
  writeKey(GOALS, readKey<Goal[]>(GOALS, []).filter((g) => g.id !== id));
}

/* ── Settings ────────────────────────────────────────────── */
export type UserSettings = { emailNotifications: boolean; shareAnonymousStats: boolean; reminders: boolean };
export const defaultSettings: UserSettings = { emailNotifications: false, shareAnonymousStats: false, reminders: true };
export const useSettings = () => useLocal<UserSettings>("settings", defaultSettings);

/* ── Activity streak: consecutive days (ending today or yesterday) with any activity ─ */
export function activityStreak(days: Set<string>, now = new Date()) {
  let streak = 0;
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(todayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(todayKey(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}
