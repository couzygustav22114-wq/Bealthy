"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { cn } from "@/lib/utils";

export type FaqView = { id: string; group: string; q: string; a: string; links: { href: string; label: string }[] };

export function FaqList({ items, groups }: { items: FaqView[]; groups: { key: string; label: string }[] }) {
  const { t } = useI18n();
  const f = t.faq;
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string>("all");
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();

  const q = query.trim().toLowerCase();
  const visible = items.filter((x) => (group === "all" || x.group === group) && (!q || `${x.q} ${x.a}`.toLowerCase().includes(q)));
  const tabs = [{ key: "all", label: f.all }, ...groups];

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div role="tablist" aria-label={f.title} className="flex flex-wrap gap-1.5">
          {tabs.map((g) => {
            const active = g.key === group;
            return (
              <button
                key={g.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setGroup(g.key);
                  setOpen(items.find((x) => g.key === "all" || x.group === g.key)?.id ?? null);
                }}
                className={cn("relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors", active ? "text-on-accent" : "text-muted hover:bg-surface-2 hover:text-fg")}
              >
                {active && <motion.span layoutId="faq-tab" className="absolute inset-0 rounded-full bg-accent" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden />}
                <span className="relative">{g.label}</span>
              </button>
            );
          })}
        </div>
        <label className="relative block shrink-0 lg:w-72">
          <span className="sr-only">{f.searchPlaceholder}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={f.searchPlaceholder}
            className="h-11 w-full rounded-full border border-line bg-bg pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-subtle focus:border-accent"
          />
        </label>
      </div>

      <ul className="mt-6 flex flex-col gap-3">
        {visible.map((x) => {
          const isOpen = open === x.id;
          const panel = `${base}-${x.id}`;
          return (
            <li key={x.id} id={x.id} className={cn("card overflow-hidden transition-shadow", isOpen && "ring-1 ring-accent/25")}>
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setOpen(isOpen ? null : x.id)}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left md:px-6 md:py-5"
                >
                  <span className="flex-1 font-semibold md:text-lg">{x.q}</span>
                  <ChevronDown className={cn("size-5 shrink-0 text-subtle transition-transform duration-300", isOpen && "rotate-180 text-accent")} aria-hidden />
                </button>
              </h2>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panel}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 md:px-6 md:pb-6">
                      <p className="leading-relaxed text-muted">{x.a}</p>
                      {x.links.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {x.links.map((l) => (
                            <Link key={l.href} href={l.href} className="group inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-accent/50 hover:bg-accent/5">
                              {l.label} <ArrowRight className="size-3.5 text-accent transition-transform group-hover:translate-x-0.5" aria-hidden />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      {visible.length === 0 && <p className="card mt-6 p-8 text-center text-muted">{f.noResults}</p>}
    </div>
  );
}
