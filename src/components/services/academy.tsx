"use client";
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Brain, CheckCircle2, Circle, Clock, GraduationCap, HeartHandshake, Leaf, Lightbulb, PartyPopper, Play, RotateCcw, Sprout } from "lucide-react";
import { useI18n } from "@/components/providers/i18n";
import { MeshPanel } from "@/components/ui/mesh";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { Button, buttonClass } from "@/components/ui/button";
import { courses, MINUTES_PER_LESSON, type Course } from "@/content/academy";
import type { SectionKey } from "@/content/topics";
import { resetCourse, setLessonDone, useAcademyProgress } from "@/lib/store/user-data";
import { cn } from "@/lib/utils";

const COVERS: Record<SectionKey, { from: string; to: string; icon: typeof Brain }> = {
  "brain-science": { from: "#2f6fe4", to: "#22a9ec", icon: Brain },
  psychology: { from: "#6d5ce8", to: "#3b78e6", icon: HeartHandshake },
  growth: { from: "#0f8f74", to: "#22a9ec", icon: Sprout },
  wellness: { from: "#1f9fd8", to: "#4fc9a4", icon: Leaf },
};

function Cover({ section, className, children }: { section: SectionKey; className?: string; children?: React.ReactNode }) {
  const c = COVERS[section];
  const Icon = c.icon;
  return (
    <div className={cn("grain relative isolate overflow-hidden text-white", className)} style={{ background: `linear-gradient(135deg, ${c.from}, ${c.to})` }}>
      <Icon className="pointer-events-none absolute -bottom-6 -right-6 size-40 opacity-20" strokeWidth={1} aria-hidden />
      {children}
    </div>
  );
}

/* ─────────────── Course list ─────────────── */
export function CourseGrid() {
  const { t, tr, href } = useI18n();
  const a = t.academy;
  const [progress] = useAcademyProgress();
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {courses.map((c, i) => {
        const done = (progress[c.slug] ?? []).filter((l) => c.lessons.includes(l)).length;
        const pct = Math.round((done / c.lessons.length) * 100);
        const Icon = COVERS[c.section].icon;
        return (
          <motion.li key={c.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
            <article className="card group relative flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--glow)]">
              <Cover section={c.section} className="flex h-40 flex-col justify-between p-6">
                <span className="grid size-11 place-items-center rounded-2xl bg-white/20">
                  <Icon className="size-6" aria-hidden />
                </span>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-white/20 px-2.5 py-1">{a.levels[c.level]}</span>
                  <span className="rounded-full bg-white/20 px-2.5 py-1">
                    {c.lessons.length} {a.lessons} · ~{c.lessons.length * MINUTES_PER_LESSON} {a.min}
                  </span>
                </div>
              </Cover>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-heading text-xl font-bold">
                  <Link href={href(`/services/academy/${c.slug}`)} className="after:absolute after:inset-0 focus-visible:outline-none">
                    {tr(c.title)}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">{tr(c.summary)}</p>
                <p className="mt-3 text-xs text-subtle">
                  {a.instructor}: {a.editorial}
                </p>
                <div className="mt-auto pt-5">
                  <div className="mb-1.5 flex justify-between text-xs font-semibold">
                    <span className="text-muted">{done === 0 ? a.notStarted : done === c.lessons.length ? a.completed : a.progress}</span>
                    <span className="tabular-nums text-muted">
                      {done}/{c.lessons.length}
                    </span>
                  </div>
                  <ProgressBar value={pct} label={`${a.progress}: ${pct}%`} />
                  <span className={cn(buttonClass(done ? "secondary" : "primary", "sm"), "relative z-10 mt-4 pointer-events-none")}>
                    {done && done < c.lessons.length ? a.continue : done === c.lessons.length ? a.completed : a.start}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </div>
              </div>
            </article>
          </motion.li>
        );
      })}
    </ul>
  );
}

/* ─────────────── Course player ─────────────── */
export type LessonView = { slug: string; title: string; summary: string; points: string[]; exercise?: string; topicPath: string; refs: { text: string; url?: string }[] };

export function CoursePlayer({ course, lessons }: { course: Pick<Course, "slug" | "section" | "level"> & { title: string; summary: string; outcomes: string[] }; lessons: LessonView[] }) {
  const { t, href } = useI18n();
  const a = t.academy;
  const [progress, , hydrated] = useAcademyProgress();
  const done = new Set(progress[course.slug] ?? []);
  const doneCount = lessons.filter((l) => done.has(l.slug)).length;
  const firstOpen = lessons.findIndex((l) => !done.has(l.slug));
  const [selected, setSelected] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const index = selected ?? (firstOpen === -1 ? 0 : firstOpen);
  const lesson = lessons[index];
  const isDone = done.has(lesson.slug);
  const allDone = doneCount === lessons.length;

  const go = (i: number) => {
    setSelected(i);
    setCelebrate(false);
    document.getElementById("lesson")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const complete = () => {
    setLessonDone(course.slug, lesson.slug, !isDone);
    if (!isDone) {
      if (doneCount + 1 === lessons.length) setCelebrate(true);
      else if (index < lessons.length - 1) go(index + 1);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="card p-5">
          <div className="mb-1.5 flex justify-between text-sm font-semibold">
            <span>{a.progress}</span>
            <span className="tabular-nums text-muted">
              {hydrated ? doneCount : 0}/{lessons.length}
            </span>
          </div>
          <ProgressBar value={hydrated ? Math.round((doneCount / lessons.length) * 100) : 0} label={a.progress} />
          <ol className="mt-5 flex flex-col gap-1">
            {lessons.map((l, i) => {
              const d = done.has(l.slug);
              const active = i === index && !celebrate;
              return (
                <li key={l.slug}>
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={active ? "step" : undefined}
                    className={cn("relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors", active ? "font-semibold" : "text-muted hover:bg-surface-2 hover:text-fg")}
                  >
                    {active && <motion.span layoutId="lesson-active" className="absolute inset-0 rounded-xl bg-accent/10 ring-1 ring-accent/30" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="relative">
                      {d ? <CheckCircle2 className="size-5 text-[#12977a]" aria-hidden /> : <Circle className="size-5 text-subtle" aria-hidden />}
                    </span>
                    <span className="relative flex-1">
                      <span className="block text-xs text-subtle">
                        {a.lesson} {i + 1}
                      </span>
                      {l.title}
                    </span>
                    <span className="sr-only">{d ? a.completed : ""}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {allDone && (
            <button type="button" onClick={() => resetCourse(course.slug)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-fg">
              <RotateCcw className="size-4" aria-hidden /> {a.restart}
            </button>
          )}
        </div>
        <p className="px-1 text-xs text-subtle">{a.progressLocal}</p>
      </aside>

      <div id="lesson" className="scroll-mt-24">
        <AnimatePresence mode="wait">
          {celebrate ? (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <MeshPanel className="flex min-h-[26rem] flex-col items-center justify-center rounded-[1.75rem] p-10 text-center">
                <motion.span initial={{ scale: 0.5, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 12 }} className="grid size-20 place-items-center rounded-full bg-white/20">
                  <PartyPopper className="size-10" aria-hidden />
                </motion.span>
                <h2 className="mt-6 font-heading text-3xl font-bold">{a.courseDone}</h2>
                <p className="mt-2 max-w-md text-muted">{a.courseDoneText}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link href={href("/services/academy")} className={buttonClass("primary", "lg")}>
                    <GraduationCap className="size-4" aria-hidden /> {a.backToCourses}
                  </Link>
                </div>
              </MeshPanel>
            </motion.div>
          ) : (
            <motion.article key={lesson.slug} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.28 }} className="card overflow-hidden p-0">
              <Cover section={course.section} className="grid aspect-[16/6] place-items-center p-6">
                <div className="flex flex-col items-center text-center">
                  <span className="grid size-16 place-items-center rounded-full bg-white/25 ring-1 ring-white/40 backdrop-blur-sm">
                    <Play className="ml-1 size-7 opacity-70" aria-hidden />
                  </span>
                  <p className="mt-4 max-w-sm text-sm font-medium text-white/90">{a.videoPlaceholder}</p>
                </div>
              </Cover>
              <div className="p-6 md:p-10">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="accent">
                    {a.lesson} {index + 1} {a.of} {lessons.length}
                  </Badge>
                  <Badge>
                    <Clock className="size-3.5" aria-hidden /> ~{MINUTES_PER_LESSON} {a.min}
                  </Badge>
                  <Badge tone="warning">{t.sections.reviewPending}</Badge>
                </div>
                <h2 className="mt-4 font-heading text-3xl font-bold md:text-4xl">{lesson.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-muted">{lesson.summary}</p>

                <h3 className="mt-8 font-heading text-lg font-bold">{a.keyPoints}</h3>
                <ul className="mt-3 flex flex-col gap-3">
                  {lesson.points.map((p, i) => (
                    <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }} className="flex gap-3 leading-relaxed">
                      <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent/10 text-xs font-bold text-accent">{i + 1}</span>
                      <span>{p}</span>
                    </motion.li>
                  ))}
                </ul>

                {lesson.exercise && (
                  <div className="mt-8 rounded-2xl border border-accent/25 bg-accent/5 p-5">
                    <p className="flex items-center gap-2 font-heading font-bold">
                      <Lightbulb className="size-5 text-accent" aria-hidden /> {a.tryIt}
                    </p>
                    <p className="mt-2 leading-relaxed text-muted">{lesson.exercise}</p>
                  </div>
                )}

                <Link href={href(lesson.topicPath)} className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
                  {a.readTopic} <ArrowUpRight className="size-4" aria-hidden />
                </Link>

                {lesson.refs.length > 0 && (
                  <section className="mt-8 border-t border-line pt-5">
                    <h3 className="text-sm font-bold">{t.common.references}</h3>
                    <ol className="mt-2 space-y-1.5 text-xs text-muted">
                      {lesson.refs.map((r, i) => (
                        <li key={i}>
                          [{i + 1}] {r.text}{" "}
                          {r.url && (
                            <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                              DOI
                            </a>
                          )}
                        </li>
                      ))}
                    </ol>
                  </section>
                )}

                <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
                  <Button variant="ghost" onClick={() => go(index - 1)} disabled={index === 0}>
                    <ArrowLeft className="size-4" aria-hidden /> {a.prevLesson}
                  </Button>
                  <div className="flex flex-wrap gap-3">
                    <Button variant={isDone ? "secondary" : "primary"} onClick={complete} aria-pressed={isDone}>
                      <CheckCircle2 className="size-4" aria-hidden /> {isDone ? a.completed : a.markComplete}
                    </Button>
                    {index < lessons.length - 1 && (
                      <Button variant="outline" onClick={() => go(index + 1)}>
                        {a.nextLesson} <ArrowRight className="size-4" aria-hidden />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
