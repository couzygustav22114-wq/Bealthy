"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight, MousePointerClick, RotateCcw, Rotate3d, Tags, X } from "lucide-react";
import { brainRegions, regionGroups, type RegionGroup } from "@/content/brain-regions";
import type { Reference } from "@/content/references";
import { useI18n } from "@/components/providers/i18n";
import { useMediaQuery } from "@/lib/use-media";
import { Badge } from "@/components/ui/primitives";
import { MeshPanel } from "@/components/ui/mesh";
import { cn } from "@/lib/utils";

export type RegionExtras = Record<string, { topics: { href: string; title: string }[]; refs: Reference[] }>;

const GROUPS: RegionGroup[] = ["cortex", "deep", "hindbrain"];
const POPULAR = ["hippocampus", "amygdala", "prefrontal", "cerebellum"];

function Loading({ text }: { text?: string }) {
  return (
    <div className="absolute inset-0 grid place-items-center" role="status">
      <div className="size-64 animate-pulse-soft rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.35),transparent_65%)]" aria-hidden />
      {text && <span className="absolute bottom-6 text-sm text-white/80">{text}</span>}
    </div>
  );
}

const ExplorerCanvas = dynamic(() => import("@/components/three/brain-explorer-canvas"), { ssr: false, loading: () => <Loading /> });

const noop = () => () => {};
function hasWebgl() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
let webglCache: boolean | null = null;
const webglSnapshot = () => (webglCache ??= hasWebgl());
const regionFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get("region");
  return id && brainRegions.some((r) => r.id === id) ? id : null;
};

export function BrainExplorer({ extras, modelUrl }: { extras: RegionExtras; modelUrl?: string }) {
  const { t, tr, lang } = useI18n();
  const b = t.brain;
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const webgl = useSyncExternalStore(noop, webglSnapshot, () => true);
  const urlRegion = useSyncExternalStore(noop, regionFromUrl, () => null);
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [hovered, setHovered] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetKey, setResetKey] = useState(0);
  const selected = picked === undefined ? urlRegion : picked;
  const region = brainRegions.find((r) => r.id === selected) ?? null;
  const index = region ? brainRegions.indexOf(region) : -1;

  const select = useCallback((id: string | null) => {
    setPicked(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("region", id);
    else url.searchParams.delete("region");
    window.history.replaceState(window.history.state, "", url);
  }, []);
  const step = (d: number) => select(brainRegions[(index + d + brainRegions.length) % brainRegions.length].id);

  const labels = Object.fromEntries(brainRegions.map((r) => [r.id, tr(r.name)]));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <MeshPanel className="h-[clamp(380px,60vh,660px)] rounded-3xl lg:h-[clamp(460px,68vh,660px)]">
          {webgl ? (
            <div className="absolute inset-0">
              <ExplorerCanvas
                regions={brainRegions}
                labels={labels}
                selected={selected}
                hovered={hovered}
                showLabels={showLabels}
                autoRotate={autoRotate}
                resetKey={resetKey}
                reduced={reduced}
                modelUrl={modelUrl}
                onSelect={select}
                onHover={setHovered}
                ariaLabel={b.canvasLabel}
              />
            </div>
          ) : (
            <div className="absolute inset-0 grid place-items-center p-8 text-center text-white/90">{b.noWebgl}</div>
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 md:p-5">
            <span className="whitespace-nowrap rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
              {modelUrl ? b.modelConnected : b.schematic}
              <span className="hidden sm:inline"> · {b.regionCount.replace("{n}", String(brainRegions.length))}</span>
            </span>
            {webgl && (
              <div className="pointer-events-auto flex gap-1.5 rounded-full border border-white/30 bg-white/15 p-1 backdrop-blur-sm">
                <ToolButton label={b.showLabels} pressed={showLabels} onClick={() => setShowLabels((v) => !v)}>
                  <Tags className="size-4" aria-hidden />
                </ToolButton>
                {!reduced && (
                  <ToolButton label={b.autoRotate} pressed={autoRotate} onClick={() => setAutoRotate((v) => !v)}>
                    <Rotate3d className="size-4" aria-hidden />
                  </ToolButton>
                )}
                <ToolButton
                  label={b.resetView}
                  onClick={() => {
                    select(null);
                    setResetKey((k) => k + 1);
                  }}
                >
                  <RotateCcw className="size-4" aria-hidden />
                </ToolButton>
              </div>
            )}
          </div>
          {webgl && (
            <p className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-2 p-4 text-xs text-white/80 md:p-5">
              <MousePointerClick className="size-4 shrink-0" aria-hidden /> {b.hint}
            </p>
          )}
        </MeshPanel>


      <aside className="lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {region ? (
            <motion.article
              key={region.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="card overflow-hidden"
            >
              <div className="h-1.5" style={{ background: `linear-gradient(90deg, ${region.color}, transparent)` }} aria-hidden />
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-subtle">
                      <span className="size-2 rounded-full" style={{ background: region.color }} aria-hidden />
                      {tr(regionGroups[region.group])}
                    </p>
                    <h2 className="mt-2 font-heading text-2xl font-bold">{tr(region.name)}</h2>
                    <p className="text-sm italic text-subtle">{region.latin}</p>
                  </div>
                  <button type="button" onClick={() => select(null)} aria-label={b.close} className="grid size-9 shrink-0 place-items-center rounded-full text-subtle hover:bg-surface-2 hover:text-fg">
                    <X className="size-4" aria-hidden />
                  </button>
                </div>

                <h3 className="mt-6 text-sm font-semibold">{b.functions}</h3>
                <ul className="mt-2 space-y-2">
                  {region.functions[lang].map((f) => (
                    <li key={f} className="flex gap-2.5 text-sm leading-relaxed text-muted">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <h3 className="mt-6 text-sm font-semibold">{b.behavior}</h3>
                <p className="mt-2 rounded-2xl bg-surface-2 p-4 text-sm leading-relaxed text-muted">{tr(region.behavior)}</p>

                {extras[region.id]?.topics.length > 0 && (
                  <>
                    <h3 className="mt-6 text-sm font-semibold">{b.relatedArticles}</h3>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {extras[region.id].topics.map((x) => (
                        <li key={x.href}>
                          <Link href={x.href} className="group flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-medium transition-colors hover:border-accent/40 hover:bg-accent/5">
                            <BookOpen className="size-4 text-accent" aria-hidden />
                            <span className="flex-1">{x.title}</span>
                            <ArrowRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {extras[region.id]?.refs.length > 0 && (
                  <details className="group mt-6 text-sm">
                    <summary className="cursor-pointer list-none font-semibold text-muted hover:text-fg">
                      {t.common.references} ({extras[region.id].refs.length})
                    </summary>
                    <ol className="mt-2 space-y-2 text-xs leading-relaxed text-subtle">
                      {extras[region.id].refs.map((r) => (
                        <li key={r.id}>
                          {r.text}{" "}
                          {r.url && (
                            <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 text-accent hover:underline">
                              DOI <ArrowUpRight className="size-3" aria-hidden />
                            </a>
                          )}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}

                <p className="mt-6 text-xs text-subtle">{b.sideNote}</p>
              </div>
              <footer className="flex items-center justify-between gap-2 border-t border-line px-4 py-3">
                <button type="button" onClick={() => step(-1)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-fg">
                  <ChevronLeft className="size-4" aria-hidden /> {b.prevRegion}
                </button>
                <span className="text-xs text-subtle">
                  {index + 1} / {brainRegions.length}
                </span>
                <button type="button" onClick={() => step(1)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted hover:bg-surface-2 hover:text-fg">
                  {b.nextRegion} <ChevronRight className="size-4" aria-hidden />
                </button>
              </footer>
            </motion.article>
          ) : (
            <motion.div
              key="empty"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="card p-6"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent">
                <MousePointerClick className="size-6" aria-hidden />
              </span>
              <h2 className="mt-4 font-heading text-xl font-bold">{b.emptyTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{b.emptyText}</p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-subtle">{b.popular}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {POPULAR.map((id) => {
                  const r = brainRegions.find((x) => x.id === id)!;
                  return (
                    <button key={id} type="button" onClick={() => select(id)} className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm font-medium transition-colors hover:border-accent/40 hover:bg-accent/5">
                      <span className="size-2 rounded-full" style={{ background: r.color }} aria-hidden />
                      {tr(r.name)}
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 border-t border-line pt-4">
                <Badge tone={modelUrl ? "accent" : "warning"}>{modelUrl ? b.modelConnected : b.schematic}</Badge>
                <p className="mt-2 text-xs leading-relaxed text-subtle">{modelUrl ? b.glbNote : b.placeholderNote}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </aside>
        <section aria-labelledby="regions-h" className="card p-5 md:p-6 lg:col-start-1 lg:row-start-2">
          <h2 id="regions-h" className="mb-4 font-heading text-lg font-bold">
            {b.regions}
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {GROUPS.map((g) => (
              <div key={g}>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-subtle">{tr(regionGroups[g])}</p>
                <ul className="flex flex-wrap gap-1.5 md:flex-col md:flex-nowrap">
                  {brainRegions
                    .filter((r) => r.group === g)
                    .map((r) => {
                      const active = r.id === selected;
                      return (
                        <li key={r.id}>
                          <button
                            type="button"
                            aria-pressed={active}
                            onClick={() => select(active ? null : r.id)}
                            onMouseEnter={() => setHovered(r.id)}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={() => setHovered(r.id)}
                            onBlur={() => setHovered(null)}
                            className={cn(
                              "relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors",
                              active ? "font-semibold text-fg" : "text-muted hover:bg-surface-2 hover:text-fg",
                            )}
                          >
                            {active && <motion.span layoutId="region-pill" className="absolute inset-0 rounded-xl bg-accent/10 ring-1 ring-accent/30" transition={{ type: "spring", stiffness: 420, damping: 34 }} aria-hidden />}
                            <span className="relative size-2.5 shrink-0 rounded-full" style={{ background: r.color }} aria-hidden />
                            <span className="relative">{tr(r.name)}</span>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}
          </div>
        </section>
    </div>
  );
}

function ToolButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className={cn("grid size-9 place-items-center rounded-full transition-colors", pressed ? "bg-white text-[#1d4ed8]" : "text-white hover:bg-white/20")}
    >
      {children}
    </button>
  );
}
