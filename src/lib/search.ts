import type { L, Locale } from "@/lib/i18n/config";
import { sectionList } from "@/content/topics";
import { articles } from "@/content/articles";
import { tests } from "@/content/tests";
import { demoSpecialists, specialties } from "@/content/specialists";

/**
 * Site search over BEALTHY's own content (both languages are searched, results are localized).
 * Used by the search page and, as retrieval, by the AI assistant.
 */
export type SearchKind = "topics" | "articles" | "tests" | "specialists" | "pages";

type Doc = { kind: SearchKind; title: L; snippet: L; body: L; path: string; keywords?: string };

export type SearchHit = { kind: SearchKind; title: string; snippet: string; path: string; body: string; score: number };

const join = (xs: L[], lang: Locale) => xs.map((x) => x[lang]).join(" ");
const both = (l: L) => `${l.en} ${l.mn}`;

/** Static pages with extra keywords in both languages, so intent-style queries find them. */
const PAGES: Doc[] = [
  {
    kind: "pages",
    path: "/specialists",
    title: { en: "Specialists directory", mn: "Мэргэжилтнүүдийн жагсаалт" },
    snippet: { en: "Browse psychologists, psychiatrists, counselors and coaches, then book a session.", mn: "Сэтгэл зүйч, сэтгэцийн эмч, зөвлөх, коучуудаас сонгоод цаг захиална." },
    body: { en: "Find a specialist. All profiles are demo data until real specialists are verified.", mn: "Мэргэжилтэн хайх. Жинхэнэ мэргэжилтнүүд баталгаажих хүртэл бүх профайл туршилтын өгөгдөл." },
    keywords: "find psychologist psychiatrist therapist therapy counselor counselling doctor specialist book appointment сэтгэл зүйч сэтгэл судлаач эмч зөвлөх мэргэжилтэн олох хайх цаг захиалах эмчилгээ",
  },
  {
    kind: "pages",
    path: "/booking",
    title: { en: "Book an appointment", mn: "Цаг захиалах" },
    snippet: { en: "Choose a specialist, a consultation type and a time.", mn: "Мэргэжилтэн, зөвлөгөөний төрөл, цагаа сонгоно." },
    body: { en: "", mn: "" },
    keywords: "booking appointment schedule session time захиалга цаг уулзалт",
  },
  {
    kind: "pages",
    path: "/tests",
    title: { en: "Tests & assessments", mn: "Тест ба үнэлгээ" },
    snippet: { en: "Educational self-checks and cognitive exercises. Not a diagnosis.", mn: "Боловсролын зорилготой өөрийгөө шалгах тест, танин мэдэхүйн дасгал. Онош биш." },
    body: { en: "", mn: "" },
    keywords: "test quiz assessment self-check тест сорил үнэлгээ",
  },
  {
    kind: "pages",
    path: "/services/meditation",
    title: { en: "Meditation & breathing", mn: "Бясалгал ба амьсгал" },
    snippet: { en: "Box breathing, 4-7-8, slow breathing and guided practices.", mn: "Дөрвөлжин амьсгал, 4-7-8, удаан амьсгал болон чиглүүлсэн дасгалууд." },
    body: { en: "", mn: "" },
    keywords: "meditation breathing relax calm mindfulness anxiety stress бясалгал амьсгал тайвшрах анхааралтай стресс түгшүүр",
  },
  {
    kind: "pages",
    path: "/services/mood",
    title: { en: "Mood tracker", mn: "Сэтгэл санааны тэмдэглэл" },
    snippet: { en: "A private daily mood journal with history charts.", mn: "Өдөр тутмын хувийн сэтгэл санааны тэмдэглэл, түүхийн графиктай." },
    body: { en: "", mn: "" },
    keywords: "mood journal diary feelings emotions track сэтгэл санаа тэмдэглэл өдрийн тэмдэглэл мэдрэмж сэтгэл хөдлөл",
  },
  {
    kind: "pages",
    path: "/services/brain-training",
    title: { en: "Brain training", mn: "Тархины дасгал" },
    snippet: { en: "Memory, focus, pattern and logic games.", mn: "Санах ой, анхаарал, зүй тогтол, логикийн тоглоомууд." },
    body: { en: "", mn: "" },
    keywords: "brain training games memory focus attention puzzle тархи дасгал тоглоом санах ой анхаарал бодлого",
  },
  {
    kind: "pages",
    path: "/become-specialist",
    title: { en: "Become a specialist", mn: "Мэргэжилтэн болох" },
    snippet: { en: "Apply to join BEALTHY as a verified specialist.", mn: "BEALTHY-д баталгаажсан мэргэжилтнээр нэгдэх хүсэлт гаргах." },
    body: { en: "", mn: "" },
    keywords: "apply join specialist license хүсэлт нэгдэх лиценз",
  },
];

let index: Doc[] | null = null;
function getIndex(): Doc[] {
  if (index) return index;
  const docs: Doc[] = [];
  for (const sec of sectionList) {
    for (const tp of sec.topics) {
      docs.push({
        kind: "topics",
        path: `/${sec.key}/${tp.slug}`,
        title: tp.title,
        snippet: tp.summary,
        body: { en: tp.points.en.join(" "), mn: tp.points.mn.join(" ") },
      });
    }
  }
  for (const a of articles) {
    // Headings are searchable as keywords but left out of the body so excerpts read as prose.
    const text = (lang: Locale) =>
      a.body
        .filter((b) => b.type !== "h2")
        .map((b) => (b.type === "ul" ? join(b.items, lang) : b.text[lang]))
        .join(" ");
    const headings = a.body.flatMap((b) => (b.type === "h2" ? [both(b.text)] : [])).join(" ");
    docs.push({ kind: "articles", path: `/knowledge/${a.slug}`, title: a.title, snippet: a.excerpt, body: { en: text("en"), mn: text("mn") }, keywords: headings });
  }
  for (const x of tests) {
    docs.push({ kind: "tests", path: `/tests/${x.slug}`, title: x.title, snippet: x.summary, body: x.intro });
  }
  for (const sp of demoSpecialists) {
    docs.push({
      kind: "specialists",
      path: `/specialists/${sp.id}`,
      title: sp.name,
      snippet: specialties[sp.specialty],
      body: { en: [sp.bio.en, ...sp.focus.map((f) => f.en)].join(" "), mn: [sp.bio.mn, ...sp.focus.map((f) => f.mn)].join(" ") },
    });
  }
  docs.push(...PAGES);
  index = docs;
  return docs;
}

const STOP = new Set(
  "the a an and or of to in on for is are be with how what why does do can i my me you your it this that about from at as by тэр энэ ба болон нь юу вэ бэ уу үү яаж яагаад хэрхэн гэж гэх би миний чи таны ямар вэ? юм байна".split(" "),
);

export function tokenize(s: string) {
  return s
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length >= 2 && !STOP.has(w));
}
/** Crude stem: drop a short suffix so "memories"/"memory" and "нойрны"/"нойр" meet. */
const stem = (w: string) => (w.length > 5 ? w.slice(0, w.length - 2) : w);

function hits(tokens: string[], text: string) {
  const words = tokenize(text);
  let n = 0;
  for (const q of tokens) if (words.some((w) => w.startsWith(q))) n++;
  return n;
}

export function searchSite(query: string, lang: Locale, opts: { limit?: number; kinds?: SearchKind[] } = {}): SearchHit[] {
  const tokens = [...new Set(tokenize(query).map(stem))];
  if (!tokens.length) return [];
  const out: SearchHit[] = [];
  for (const d of getIndex()) {
    if (opts.kinds && !opts.kinds.includes(d.kind)) continue;
    const t = hits(tokens, both(d.title));
    const s = hits(tokens, both(d.snippet) + " " + (d.keywords ?? ""));
    const b = hits(tokens, both(d.body));
    const matched = hits(tokens, `${both(d.title)} ${both(d.snippet)} ${both(d.body)} ${d.keywords ?? ""}`);
    if (!matched) continue;
    const score = t * 4 + s * 2 + b + (matched === tokens.length ? 3 : 0);
    out.push({ kind: d.kind, title: d.title[lang], snippet: d.snippet[lang], path: d.path, body: d.body[lang], score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, opts.limit ?? 20);
}
