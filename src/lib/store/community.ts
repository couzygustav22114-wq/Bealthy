"use client";
/**
 * Community discussions (demo mode: localStorage "bealthy:community-posts"; Supabase table community_posts + RLS).
 * The admin moderation module reads the same store. Text may be a bilingual object for seeded posts.
 */
import type { L } from "@/lib/i18n/config";
import { readKey, useLocal, writeKey } from "./local";
import { uid } from "@/lib/utils";

export type CategoryKey = "general" | "study" | "stress" | "sleep" | "neuro" | "habits";
export type Text = string | L;
export type CommunityReply = { id: string; body: Text; author: Text | null; userId?: string; createdAt: string; reports: number; hidden: boolean; flagged?: "crisis"; demo?: boolean };
export type CommunityPost = {
  id: string;
  title: Text;
  body: Text;
  category: CategoryKey;
  /** null = posted anonymously */
  author: Text | null;
  userId?: string;
  createdAt: string;
  reports: number;
  hidden: boolean;
  /** Set when automatic safety checks held the post back. */
  flagged?: "crisis";
  demo?: boolean;
  pinned?: boolean;
  replies: CommunityReply[];
};

const KEY = "community-posts";
const REPORTED = "community-reported";
export const AUTO_HIDE_REPORTS = 3;

export const useCommunityPosts = () => useLocal<CommunityPost[]>(KEY, []);
export const useReportedIds = () => useLocal<string[]>(REPORTED, []);

const day = (n: number) => new Date(Date.UTC(2026, 11, 8 - n, 9)).toISOString();
const SEED: CommunityPost[] = [
  {
    id: "welcome",
    pinned: true,
    category: "general",
    author: { en: "BEALTHY team", mn: "BEALTHY баг" },
    title: { en: "Welcome — please read the guidelines", mn: "Тавтай морил — дүрмээ уншаарай" },
    body: {
      en: "This is a space to share experiences and learn together. Please don't diagnose others or give medication advice, and never post anyone's personal details. If you are in danger or thinking about harming yourself, contact emergency services right away — the crisis contacts are shown on every page.",
      mn: "Энд туршлагаа хуваалцаж, хамтдаа суралцана. Бусдад онош тавих, эмийн зөвлөгөө өгөхгүй байх, хэний ч хувийн мэдээллийг нийтлэхгүй байхыг хүсье. Хэрэв та аюулд байгаа эсвэл өөртөө хор хүргэх бодол төрж байвал яаралтай тусламжид даруй хандаарай — хямралын үеийн утаснууд хуудас бүр дээр байгаа.",
    },
    createdAt: day(14),
    reports: 0,
    hidden: false,
    replies: [],
  },
  {
    id: "demo-focus",
    demo: true,
    category: "study",
    author: { en: "Demo user", mn: "Туршилтын хэрэглэгч" },
    title: { en: "How do you keep focus while studying for exams?", mn: "Шалгалтад бэлдэхдээ төвлөрлөө яаж хадгалдаг вэ?" },
    body: {
      en: "I lose focus after about 20 minutes and end up on my phone. What has worked for you?",
      mn: "20 орчим минутын дараа төвлөрөл алдаад утсаа барьчихдаг. Танд юу тус болсон бэ?",
    },
    createdAt: day(3),
    reports: 0,
    hidden: false,
    replies: [
      {
        id: "demo-focus-r1",
        demo: true,
        author: { en: "Demo user", mn: "Туршилтын хэрэглэгч" },
        body: {
          en: "Putting my phone in another room and working in 25-minute blocks with short breaks helped me. The Knowledge Hub article on spaced practice was useful too.",
          mn: "Утсаа өөр өрөөнд тавиад 25 минутын блокоор, богино завсарлагатай хичээллэх нь надад тусалсан. Мэдлэгийн сан дахь давтлагын тухай нийтлэл бас хэрэгтэй байсан.",
        },
        createdAt: day(2),
        reports: 0,
        hidden: false,
      },
    ],
  },
  {
    id: "demo-sleep",
    demo: true,
    category: "sleep",
    author: { en: "Demo user", mn: "Туршилтын хэрэглэгч" },
    title: { en: "Phone before bed — does it really matter?", mn: "Унтахын өмнө утас ашиглах нь үнэхээр нөлөөлдөг үү?" },
    body: {
      en: "I scroll for an hour before sleeping. Has anyone tried a screen-free wind-down routine?",
      mn: "Унтахынхаа өмнө нэг цаг утсаа гүйлгэдэг. Дэлгэцгүй тайвшрах дэглэм туршиж үзсэн хүн байна уу?",
    },
    createdAt: day(1),
    reports: 0,
    hidden: false,
    replies: [],
  },
];

/** Write the seed posts once, on the first visit. */
export function ensureSeeded() {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem("bealthy:" + KEY) == null) writeKey(KEY, SEED);
}

const all = () => readKey<CommunityPost[]>(KEY, []);
const save = (posts: CommunityPost[]) => writeKey(KEY, posts);

export function addPost(p: Pick<CommunityPost, "title" | "body" | "category" | "author" | "userId" | "flagged">) {
  const post: CommunityPost = { ...p, id: uid(), createdAt: new Date().toISOString(), reports: 0, hidden: Boolean(p.flagged), replies: [] };
  save([post, ...all()]);
  return post;
}

export function addReply(postId: string, r: Pick<CommunityReply, "body" | "author" | "userId">, flagged = false) {
  const reply: CommunityReply = { ...r, id: uid(), createdAt: new Date().toISOString(), reports: 0, hidden: flagged, flagged: flagged ? "crisis" : undefined };
  save(all().map((p) => (p.id === postId ? { ...p, replies: [...p.replies, reply] } : p)));
  return reply;
}

/** Returns false if this browser already reported the item. */
export function report(postId: string, replyId?: string) {
  const id = replyId ?? postId;
  const done = readKey<string[]>(REPORTED, []);
  if (done.includes(id)) return false;
  writeKey(REPORTED, [...done, id]);
  save(
    all().map((p) => {
      if (p.id !== postId) return p;
      if (!replyId) {
        const reports = p.reports + 1;
        return { ...p, reports, hidden: p.hidden || reports >= AUTO_HIDE_REPORTS };
      }
      return {
        ...p,
        replies: p.replies.map((r) => (r.id === replyId ? { ...r, reports: r.reports + 1, hidden: r.hidden || r.reports + 1 >= AUTO_HIDE_REPORTS } : r)),
      };
    }),
  );
  return true;
}

/** Moderator decisions (admin module). */
export function moderate(postId: string, replyId: string | undefined, action: "keep" | "remove") {
  save(
    all().map((p) => {
      if (p.id !== postId) return p;
      if (!replyId) return action === "keep" ? { ...p, reports: 0, hidden: false, flagged: undefined } : { ...p, hidden: true };
      return {
        ...p,
        replies: p.replies.map((r) => (r.id === replyId ? (action === "keep" ? { ...r, reports: 0, hidden: false, flagged: undefined } : { ...r, hidden: true }) : r)),
      };
    }),
  );
}

const PII = [/[\w.+-]+@[\w-]+\.[\w.]+/, /(?:\+?976[\s-]?)?\b\d{4}-?\d{4}\b/];
export const containsPersonalInfo = (s: string) => PII.some((re) => re.test(s));
