"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { cn } from "@/lib/utils";

const WEEK = {
  en: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
  mn: ["Да", "Мя", "Лх", "Пү", "Ба", "Бя", "Ня"],
};
const MONTHS = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  mn: Array.from({ length: 12 }, (_, i) => `${i + 1}-р сар`),
};

export function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** Accessible month calendar. `isEnabled` decides which days are selectable. */
export function Calendar({
  value,
  onChange,
  isEnabled,
  maxDays = 60,
}: {
  value: Date | null;
  onChange: (d: Date) => void;
  isEnabled: (d: Date) => boolean;
  maxDays?: number;
}) {
  const { lang, t } = useI18n();
  const today = useMemo(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate());
  }, []);
  const last = useMemo(() => new Date(today.getTime() + maxDays * 86400000), [today, maxDays]);
  const [cursor, setCursor] = useState(() => new Date((value ?? today).getFullYear(), (value ?? today).getMonth(), 1));

  const days = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // Monday-first
    const total = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells: (Date | null)[] = Array(offset).fill(null);
    for (let d = 1; d <= total; d++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
    return cells;
  }, [cursor]);

  const canPrev = cursor > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1) <= last;

  return (
    <div className="w-full min-w-[16.5rem] max-w-sm">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="grid size-9 place-items-center rounded-full hover:bg-surface-2 disabled:opacity-30"
          aria-label={t.common.previous}
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <p className="font-heading font-semibold" aria-live="polite">
          {lang === "mn" ? `${cursor.getFullYear()} оны ${MONTHS.mn[cursor.getMonth()]}` : `${MONTHS.en[cursor.getMonth()]} ${cursor.getFullYear()}`}
        </p>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="grid size-9 place-items-center rounded-full hover:bg-surface-2 disabled:opacity-30"
          aria-label={t.common.next}
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
      <div role="grid" className="grid grid-cols-7 gap-1 text-center text-sm">
        {WEEK[lang].map((w) => (
          <div key={w} role="columnheader" className="py-1 text-xs font-medium text-subtle">
            {w}
          </div>
        ))}
        {days.map((d, i) => {
          if (!d) return <div key={`e${i}`} />;
          const enabled = d >= today && d <= last && isEnabled(d);
          const selected = value && sameDay(value, d);
          return (
            <button
              key={d.toISOString()}
              type="button"
              role="gridcell"
              disabled={!enabled}
              aria-selected={!!selected}
              onClick={() => onChange(d)}
              className={cn(
                "relative grid aspect-square place-items-center rounded-xl text-sm transition-colors",
                selected
                  ? "bg-gradient-to-br from-cyan to-mint font-bold text-navy"
                  : enabled
                    ? "font-medium hover:bg-accent/10 hover:text-accent"
                    : "text-subtle/40",
                sameDay(d, today) && !selected && "ring-1 ring-accent/40",
              )}
            >
              {d.getDate()}
              {enabled && !selected && <span className="absolute bottom-1 size-1 rounded-full bg-accent-2" aria-hidden />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function fmtTime(d: Date) {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
