"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Annoyed, Frown, Laugh, Lock, Meh, Save, Smile, Trash2 } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { useAuth } from "@/components/providers/auth";
import { useToast } from "@/components/providers/toast";
import { CrisisBox } from "@/components/content/crisis-box";
import { MoodChart } from "@/components/dashboard/charts";
import { Notice } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/form";
import { deleteMood, saveMood, useMoodEntries, type MoodEntry } from "@/lib/store/user-data";
import { isCrisisText } from "@/config/crisis";
import { formatDate } from "@/lib/i18n/config";
import { useNow } from "@/lib/use-now";
import { cn, todayKey } from "@/lib/utils";

const FACES = [Frown, Annoyed, Meh, Smile, Laugh];
const HUES = ["#c2413b", "#d4802a", "#8a97ab", "#2f9be4", "#12977a"];

export function MoodTracker() {
  const { t, lang, href } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const now = useNow();
  const [entries, , hydrated] = useMoodEntries();
  const today = todayKey();
  const existing = entries.find((e) => e.date === today);
  const [mood, setMood] = useState<MoodEntry["mood"] | null>(null);
  const [factors, setFactors] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [range, setRange] = useState<7 | 30>(7);
  const crisis = isCrisisText(note);
  const m = t.mood;

  const last7 = entries.filter((e) => e.date >= todayKey(new Date(now - 6 * 86400000)));
  const low = last7.filter((e) => e.mood <= 2).length >= 3;
  const since = todayKey(new Date(now - (range - 1) * 86400000));
  const inRange = entries.filter((e) => e.date >= since);
  const avg = inRange.length ? inRange.reduce((s, e) => s + e.mood, 0) / inRange.length : null;

  // When today already has an entry, show it in the form so saving again edits it.
  const [loadedId, setLoadedId] = useState<string | null>(null);
  if (existing && loadedId !== existing.id) {
    setLoadedId(existing.id);
    setMood(existing.mood);
    setFactors(existing.factors);
    setNote(existing.note ?? "");
  }

  function save() {
    if (!mood) return;
    saveMood({ mood, factors, note: note.trim() || undefined });
    toast(m.saved);
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="card p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold">{m.howFeel}</h2>
        <p className="mt-1 text-sm text-muted">{formatDate(new Date().toISOString(), lang)}</p>
        {hydrated && existing && <Notice className="mt-4">{m.todayLogged}</Notice>}
        <div role="radiogroup" aria-label={m.howFeel} className="mt-6 grid grid-cols-5 gap-2">
          {FACES.map((Face, i) => {
            const v = (i + 1) as MoodEntry["mood"];
            const on = mood === v;
            return (
              <motion.button
                key={v}
                type="button"
                role="radio"
                aria-checked={on}
                aria-label={m.moods[i]}
                onClick={() => setMood(v)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.94 }}
                animate={{ scale: on ? 1.06 : 1 }}
                className={cn("flex flex-col items-center gap-2 rounded-2xl border p-3 transition-colors sm:p-4", on ? "border-transparent shadow-[0_10px_30px_-12px_var(--accent)]" : "border-line hover:border-accent/40")}
                style={on ? { background: `color-mix(in oklab, ${HUES[i]} 14%, transparent)`, borderColor: HUES[i] } : undefined}
              >
                <Face className="size-8 sm:size-9" style={{ color: HUES[i] }} strokeWidth={1.75} aria-hidden />
                <span className="text-center text-[0.7rem] font-medium leading-tight sm:text-xs">{m.moods[i]}</span>
              </motion.button>
            );
          })}
        </div>

        <fieldset className="mt-7">
          <legend className="text-sm font-medium">{m.factors}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {m.factorList.map((f, i) => {
              const on = factors.includes(i);
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFactors((xs) => (on ? xs.filter((x) => x !== i) : [...xs, i]))}
                  className={cn("rounded-full border px-3.5 py-1.5 text-sm transition-colors", on ? "border-accent bg-accent text-on-accent" : "border-line text-muted hover:border-accent/50 hover:text-fg")}
                >
                  {f}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-7">
          <label htmlFor="journal" className="flex items-center gap-1.5 text-sm font-medium">
            <Lock className="size-3.5 text-subtle" aria-hidden /> {m.journal}
          </label>
          <Textarea id="journal" className="mt-2" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} placeholder={m.journalPlaceholder} />
        </div>
        <AnimatePresence>
          {crisis && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 overflow-hidden" role="alert">
              <CrisisBox t={t} />
            </motion.div>
          )}
        </AnimatePresence>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button onClick={save} disabled={!mood}>
            <Save className="size-4" aria-hidden /> {existing ? m.updateEntry : m.saveEntry}
          </Button>
          {!mood && <span className="text-xs text-subtle">{m.pickMood}</span>}
        </div>
        <p className="mt-5 text-xs text-subtle">
          {m.privacy} {t.common.localOnly}
        </p>
      </section>

      <div className="grid content-start gap-6">
        {low && (
          <Notice tone="warning">
            {m.lowMoodNote}{" "}
            <Link href={href("/specialists")} className="font-medium text-accent hover:underline">
              {t.nav.specialists}
            </Link>
          </Notice>
        )}
        <section className="card p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-semibold">{m.history}</h2>
            <div role="tablist" className="flex rounded-full border border-line p-0.5 text-sm">
              {([7, 30] as const).map((r) => (
                <button key={r} role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={cn("rounded-full px-3 py-1", range === r ? "bg-accent text-on-accent" : "text-muted hover:text-fg")}>
                  {r === 7 ? m.week : m.month}
                </button>
              ))}
            </div>
          </div>
          {hydrated && entries.length === 0 ? <p className="py-10 text-center text-sm text-muted">{m.noEntries}</p> : <MoodChart entries={entries} days={range} />}
          <div className="mt-4 flex gap-6 text-sm text-muted">
            <span>
              {m.average}: <strong className="text-fg">{avg ? `${avg.toFixed(1)} · ${m.moods[Math.round(avg) - 1]}` : "—"}</strong>
            </span>
            <span>
              {m.entries}: <strong className="text-fg">{inRange.length}</strong>
            </span>
          </div>
        </section>
        {entries.length > 0 && (
          <section className="card p-6">
            <ul className="divide-y divide-line">
              <AnimatePresence initial={false}>
                {[...entries]
                  .reverse()
                  .slice(0, 7)
                  .map((e) => {
                    const Face = FACES[e.mood - 1];
                    return (
                      <motion.li key={e.id} layout exit={{ opacity: 0, x: -12 }} className="flex items-start gap-3 py-3 text-sm">
                        <Face className="mt-0.5 size-5 shrink-0" style={{ color: HUES[e.mood - 1] }} aria-hidden />
                        <div className="min-w-0 flex-1">
                          <p>
                            <span className="font-medium">{m.moods[e.mood - 1]}</span>
                            <span className="text-subtle"> · {formatDate(`${e.date}T12:00:00`, lang)}</span>
                          </p>
                          {e.factors.length > 0 && <p className="text-xs text-muted">{e.factors.map((f) => m.factorList[f]).join(", ")}</p>}
                          {e.note && <p className="mt-1 line-clamp-2 text-xs text-muted">{e.note}</p>}
                        </div>
                        <button type="button" onClick={() => deleteMood(e.id)} aria-label={m.deleteEntry} className="grid size-8 place-items-center rounded-lg text-subtle hover:bg-surface-2 hover:text-danger">
                          <Trash2 className="size-4" aria-hidden />
                        </button>
                      </motion.li>
                    );
                  })}
              </AnimatePresence>
            </ul>
            {!user && <p className="mt-3 text-xs text-subtle">{m.loginHint}</p>}
          </section>
        )}
      </div>
    </div>
  );
}
