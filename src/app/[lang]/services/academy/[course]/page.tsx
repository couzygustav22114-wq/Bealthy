import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, GraduationCap, Layers } from "lucide-react";
import { getDictionary } from "@/dictionaries";
import { href as mk, isLocale, tr } from "@/lib/i18n/config";
import { courseLessons, courses, getCourse, MINUTES_PER_LESSON } from "@/content/academy";
import { getRefs } from "@/content/references";
import { Breadcrumb, PageHero } from "@/components/ui/primitives";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { CoursePlayer, type LessonView } from "@/components/services/academy";
import { pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return courses.map((c) => ({ course: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/academy/[course]">) {
  const { lang, course } = await params;
  const c = getCourse(course);
  if (!isLocale(lang) || !c) return {};
  return pageMeta(lang, `/services/academy/${course}`, tr(c.title, lang), tr(c.summary, lang));
}

async function CourseContent({ params }: { params: PageProps<"/[lang]/services/academy/[course]">["params"] }) {
  const { lang, course } = await params;
  const c = getCourse(course);
  if (!isLocale(lang) || !c) notFound();
  const t = getDictionary(lang);
  const lessons: LessonView[] = courseLessons(c).map((topic) => ({
    slug: topic.slug,
    title: tr(topic.title, lang),
    summary: tr(topic.summary, lang),
    points: topic.points[lang],
    exercise: topic.exercise ? tr(topic.exercise, lang) : undefined,
    topicPath: `/${c.section}/${topic.slug}`,
    refs: getRefs(topic.refs).map((r) => ({ text: r.text, url: r.url })),
  }));
  return (
    <>
      <PageHero
        title={tr(c.title, lang)}
        text={tr(c.summary, lang)}
        breadcrumb={
          <Breadcrumb
            label={t.common.breadcrumb}
            items={[
              { label: t.nav.home, href: mk(lang, "/") },
              { label: t.academy.title, href: mk(lang, "/services/academy") },
              { label: tr(c.title, lang) },
            ]}
          />
        }
      >
        <div className="flex flex-wrap gap-2 text-sm font-semibold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <Layers className="size-4" aria-hidden /> {t.academy.levels[c.level]}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <GraduationCap className="size-4" aria-hidden /> {lessons.length} {t.academy.lessons}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5">
            <Clock className="size-4" aria-hidden /> ~{lessons.length * MINUTES_PER_LESSON} {t.academy.min}
          </span>
        </div>
        <ul className="mt-6 grid gap-2 text-sm md:grid-cols-3">
          {c.outcomes.map((o, i) => (
            <li key={i} className="flex gap-2 text-white/90">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden /> {tr(o, lang)}
            </li>
          ))}
        </ul>
      </PageHero>
      <div className="container-x py-10">
        <CoursePlayer
          course={{ slug: c.slug, section: c.section, level: c.level, title: tr(c.title, lang), summary: tr(c.summary, lang), outcomes: c.outcomes.map((o) => tr(o, lang)) }}
          lessons={lessons}
        />
      </div>
    </>
  );
}

export default function CoursePage(props: PageProps<"/[lang]/services/academy/[course]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CourseContent params={props.params} />
    </Suspense>
  );
}
