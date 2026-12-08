"use client";
/**
 * Dashboard charts (Recharts). Single-series charts: one accent hue, no legend,
 * 2px lines, ~10% area wash, ≥8px dots with a surface ring, 4px rounded bar ends,
 * hairline recessive grid, hover tooltips and a screen-reader table for each chart.
 */
import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MoodEntry, TrainingSession, GameKey } from "@/lib/store/user-data";
import { useI18n } from "@/components/providers/i18n";
import { todayKey } from "@/lib/utils";

const axis = { stroke: "var(--fg-subtle)", fontSize: 11, tickLine: false, axisLine: false } as const;

function TooltipBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-bg px-3 py-2 text-xs shadow-[var(--shadow)]">
      <p className="text-muted">{title}</p>
      <p className="mt-0.5 font-semibold text-fg">{value}</p>
    </div>
  );
}

export function MoodChart({ entries, days = 30 }: { entries: MoodEntry[]; days?: number }) {
  const { t, lang } = useI18n();
  const byDate = new Map(entries.map((e) => [e.date, e.mood]));
  const now = new Date();
  const data = Array.from({ length: days }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - i));
    const key = todayKey(d);
    return { key, label: `${d.getMonth() + 1}/${d.getDate()}`, mood: byDate.get(key) ?? null };
  });
  const logged = data.filter((d) => d.mood != null);
  if (logged.length < 2) return <p className="grid h-56 place-items-center rounded-2xl border border-dashed border-line px-6 text-center text-sm text-muted">{t.dashboard.moodChartEmpty}</p>;
  const moodLabel = (v: number) => t.mood.moods[v - 1];
  return (
    <figure>
      <div className="h-60" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="moodWash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.16} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeWidth={1} />
            <XAxis dataKey="label" {...axis} interval={days > 14 ? 6 : 0} tickMargin={8} />
            <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axis} width={lang === "mn" ? 92 : 78} tickFormatter={moodLabel} />
            <Tooltip
              cursor={{ stroke: "var(--fg-subtle)", strokeWidth: 1 }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !p || p.mood == null) return null;
                return <TooltipBox title={p.key} value={moodLabel(p.mood)} />;
              }}
            />
            <Area
              type="monotone"
              dataKey="mood"
              stroke="var(--accent)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="url(#moodWash)"
              connectNulls
              dot={days <= 14 ? { r: 4, fill: "var(--accent)", stroke: "var(--bg)", strokeWidth: 2 } : false}
              activeDot={{ r: 6, fill: "var(--accent)", stroke: "var(--bg)", strokeWidth: 2 }}
              isAnimationActive
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{t.dashboard.moodChart}</caption>
        <thead>
          <tr>
            <th>{t.dashboard.date}</th>
            <th>{t.mood.title}</th>
          </tr>
        </thead>
        <tbody>
          {logged.map((d) => (
            <tr key={d.key}>
              <td>{d.key}</td>
              <td>{moodLabel(d.mood!)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

const GAMES: GameKey[] = ["memory", "attention", "pattern", "logic", "daily"];

export function TrainingChart({ sessions }: { sessions: TrainingSession[] }) {
  const { t } = useI18n();
  const name: Record<GameKey, string> = {
    memory: t.training.memory,
    attention: t.training.attention,
    pattern: t.training.pattern,
    logic: t.training.logic,
    daily: t.training.daily,
  };
  const data = GAMES.map((g) => {
    const s = sessions.filter((x) => x.game === g);
    return { game: name[g], best: s.length ? Math.max(...s.map((x) => x.score)) : 0, sessions: s.length };
  });
  if (!sessions.length) return <p className="grid h-56 place-items-center rounded-2xl border border-dashed border-line px-6 text-center text-sm text-muted">{t.dashboard.trainingEmpty}</p>;
  return (
    <figure>
      <div className="h-60" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 8, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeWidth={1} />
            <XAxis dataKey="game" {...axis} tickMargin={8} interval={0} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip
              cursor={{ fill: "var(--surface-2)", opacity: 0.6 }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !p) return null;
                return <TooltipBox title={p.game} value={`${t.training.best}: ${p.best} · ${t.training.sessions}: ${p.sessions}`} />;
              }}
            />
            <Bar dataKey="best" fill="var(--accent)" maxBarSize={24} radius={[4, 4, 0, 0]}>
              <LabelList dataKey="best" position="top" fill="var(--fg-muted)" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{t.dashboard.trainingChart}</caption>
        <thead>
          <tr>
            <th>{t.training.title}</th>
            <th>{t.training.best}</th>
            <th>{t.training.sessions}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.game}>
              <td>{d.game}</td>
              <td>{d.best}</td>
              <td>{d.sessions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Score per session for one game (last 20 sessions). Single series: no legend. */
export function ScoreHistoryChart({ sessions, label }: { sessions: TrainingSession[]; label: string }) {
  const { t, lang } = useI18n();
  const recent = sessions.slice(-20);
  const offset = sessions.length - recent.length;
  const data = recent.map((s, i) => ({ n: offset + i + 1, score: s.score, date: s.at.slice(0, 10), level: s.level }));
  if (data.length < 2)
    return <p className="grid h-52 place-items-center rounded-2xl border border-dashed border-line px-6 text-center text-sm text-muted">{t.training.noProgress}</p>;
  return (
    <figure>
      <div className="h-56" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeWidth={1} />
            <XAxis dataKey="n" {...axis} tickMargin={8} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip
              cursor={{ stroke: "var(--fg-subtle)", strokeWidth: 1 }}
              content={({ active, payload }) => {
                const p = payload?.[0]?.payload as (typeof data)[number] | undefined;
                if (!active || !p) return null;
                return <TooltipBox title={`${t.training.session} ${p.n} · ${p.date}`} value={`${t.training.score}: ${p.score}`} />;
              }}
            />
            <Line
              type="monotone"
              dataKey="score"
              stroke="var(--accent)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              dot={data.length <= 14 ? { r: 4, fill: "var(--accent)", stroke: "var(--bg)", strokeWidth: 2 } : false}
              activeDot={{ r: 6, fill: "var(--accent)", stroke: "var(--bg)", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only" lang={lang}>
        <caption>{`${t.training.history}: ${label}`}</caption>
        <thead>
          <tr>
            <th>{t.training.session}</th>
            <th>{t.dashboard.date}</th>
            <th>{t.training.score}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.n}>
              <td>{d.n}</td>
              <td>{d.date}</td>
              <td>{d.score}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
