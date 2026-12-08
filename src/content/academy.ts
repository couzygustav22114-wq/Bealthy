import type { L } from "@/lib/i18n/config";
import { getTopic, type SectionKey, type Topic } from "./topics";

/**
 * Academy courses. Every lesson is an existing BEALTHY topic, so courses add structure and
 * progress tracking without new health claims. Video lessons have not been produced yet.
 */
export type Course = {
  slug: string;
  section: SectionKey;
  level: "beginner" | "intermediate";
  title: L;
  summary: L;
  outcomes: L[];
  lessons: string[]; // topic slugs within `section`
};

export const courses: Course[] = [
  {
    slug: "brain-basics",
    section: "brain-science",
    level: "beginner",
    title: { en: "Brain basics", mn: "Тархины үндэс" },
    summary: {
      en: "How the brain is built, how neurons talk to each other, and how memory and attention work.",
      mn: "Тархи хэрхэн бүтэцлэгдсэн, мэдрэлийн эсүүд хоорондоо хэрхэн харилцдаг, санах ой болон анхаарал хэрхэн ажилладаг тухай.",
    },
    outcomes: [
      { en: "Name the main parts of the brain and what they do", mn: "Тархины үндсэн хэсгүүд болон тэдгээрийн үүргийг нэрлэх" },
      { en: "Explain how neurons and neurotransmitters carry signals", mn: "Мэдрэлийн эс, нейротрансмиттер дохиог хэрхэн дамжуулдгийг тайлбарлах" },
      { en: "Use simple habits that support memory and focus", mn: "Санах ой, төвлөрлийг дэмжих энгийн дадлыг хэрэгжүүлэх" },
    ],
    lessons: ["brain-anatomy", "neurons-synapses", "neurotransmitters", "memory", "attention", "brain-health"],
  },
  {
    slug: "emotions-and-stress",
    section: "psychology",
    level: "intermediate",
    title: { en: "Understanding emotions and stress", mn: "Сэтгэл хөдлөл ба стрессийг ойлгох" },
    summary: {
      en: "What emotions are for, how stress and anxiety work, and the ideas behind CBT and mindfulness.",
      mn: "Сэтгэл хөдлөл юунд хэрэгтэй, стресс ба түгшүүр хэрхэн үүсдэг, CBT болон анхааралтай байдлын үндсэн санаанууд.",
    },
    outcomes: [
      { en: "Recognise how emotions and stress show up in the body", mn: "Сэтгэл хөдлөл, стресс биед хэрхэн илэрдгийг таних" },
      { en: "Understand when anxiety is helpful and when to seek support", mn: "Түгшүүр хэзээ ашигтай, хэзээ тусламж хайх хэрэгтэйг ойлгох" },
      { en: "Know the core ideas of CBT and mindfulness", mn: "CBT болон анхааралтай байдлын гол санааг мэдэх" },
    ],
    lessons: ["emotions", "stress", "anxiety", "emotional-intelligence", "mindfulness", "cbt"],
  },
  {
    slug: "habits-and-growth",
    section: "growth",
    level: "beginner",
    title: { en: "Habits and personal growth", mn: "Дадал ба хувь хүний хөгжил" },
    summary: {
      en: "Build a growth mindset, set goals you can keep, and turn intentions into habits.",
      mn: "Өсөлтийн сэтгэлгээ төлөвшүүлж, хэрэгжүүлэх боломжтой зорилго тавьж, хүслээ дадал болгох.",
    },
    outcomes: [
      { en: "Set clear, realistic goals", mn: "Тодорхой, бодитой зорилго тавих" },
      { en: "Understand how habits form and how to change them", mn: "Дадал хэрхэн тогтдог, хэрхэн өөрчлөхийг ойлгох" },
      { en: "Plan your time and keep motivation going", mn: "Цагаа төлөвлөж, урам зоригоо хадгалах" },
    ],
    lessons: ["mindset", "motivation", "goal-setting", "habits", "time-management", "discipline"],
  },
  {
    slug: "everyday-wellbeing",
    section: "wellness",
    level: "beginner",
    title: { en: "Everyday wellbeing", mn: "Өдөр тутмын эрүүл мэнд" },
    summary: {
      en: "Sleep, movement, food and screen habits — the everyday basics that support a healthy mind.",
      mn: "Нойр, хөдөлгөөн, хоол хүнс, дэлгэцийн дадал — эрүүл оюун ухааныг дэмждэг өдөр тутмын үндэс.",
    },
    outcomes: [
      { en: "Improve sleep with practical routines", mn: "Практик дэглэмээр нойроо сайжруулах" },
      { en: "Understand how exercise and nutrition affect mood", mn: "Дасгал, хоол тэжээл сэтгэл санаанд хэрхэн нөлөөлдгийг ойлгох" },
      { en: "Find a healthier balance with screens and work", mn: "Дэлгэц, ажлын хооронд илүү эрүүл тэнцвэр олох" },
    ],
    lessons: ["sleep", "exercise", "nutrition", "stress-management", "digital-wellness", "work-life-balance"],
  },
];

export const MINUTES_PER_LESSON = 6;

export function getCourse(slug: string) {
  return courses.find((c) => c.slug === slug);
}

export function courseLessons(c: Course): Topic[] {
  return c.lessons.map((slug) => getTopic(c.section, slug)).filter((t): t is Topic => Boolean(t));
}
