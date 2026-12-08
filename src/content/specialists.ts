import type { L } from "@/lib/i18n/config";

/**
 * DEMO SPECIALISTS — fictional people for layout and booking-flow demonstration only.
 * None of these names, credentials, prices or reviews are real. `demo: true` is shown in the UI.
 * Real specialists are created through the "Become a Specialist" flow and admin verification.
 */
export type SpecialtyKey =
  | "clinical-psychologist"
  | "psychologist"
  | "psychiatrist"
  | "child-psychologist"
  | "family-therapist"
  | "psychotherapist"
  | "neurologist"
  | "neuro-researcher"
  | "nutrition-wellness";

export const specialties: Record<SpecialtyKey, L> = {
  "clinical-psychologist": { en: "Clinical Psychologist", mn: "Эмнэлзүйн сэтгэл зүйч" },
  psychologist: { en: "Psychologist", mn: "Сэтгэл зүйч" },
  psychiatrist: { en: "Psychiatrist", mn: "Сэтгэцийн эмч" },
  "child-psychologist": { en: "Child Psychologist", mn: "Хүүхдийн сэтгэл зүйч" },
  "family-therapist": { en: "Family & Relationship Therapist", mn: "Гэр бүл, харилцааны зөвлөх" },
  psychotherapist: { en: "Psychotherapist", mn: "Сэтгэл засалч" },
  neurologist: { en: "Neurologist", mn: "Мэдрэлийн эмч" },
  "neuro-researcher": { en: "Neuroscience Researcher", mn: "Мэдрэл судлаач" },
  "nutrition-wellness": { en: "Nutrition & Wellness Professional", mn: "Хоол зүй, эрүүл амьдралын мэргэжилтэн" },
};

export type ConsultType = "in-person" | "online" | "phone";

export type Specialist = {
  id: string;
  demo: true;
  name: L;
  specialty: SpecialtyKey;
  title: L;
  years: number;
  verified: false;
  price: number; // MNT per session (demo)
  location: L;
  city: "ulaanbaatar" | "darkhan" | "erdenet" | "online";
  types: ConsultType[];
  languages: ("mn" | "en")[];
  focus: L[];
  bio: L;
  education: L[];
  services: { name: L; minutes: number; price: number }[];
  /** Weekly availability: weekday (0=Sun) -> hour slots */
  schedule: Record<number, number[]>;
  hue: number;
};

const demoEdu: L = { en: "Demo — education will be shown after verification", mn: "Туршилт — боловсролын мэдээлэл баталгаажсаны дараа харагдана" };

function s(
  id: string,
  nameEn: string,
  nameMn: string,
  specialty: SpecialtyKey,
  years: number,
  price: number,
  city: Specialist["city"],
  types: ConsultType[],
  focus: L[],
  schedule: Specialist["schedule"],
  hue: number,
): Specialist {
  const cityName: Record<Specialist["city"], L> = {
    ulaanbaatar: { en: "Ulaanbaatar", mn: "Улаанбаатар" },
    darkhan: { en: "Darkhan", mn: "Дархан" },
    erdenet: { en: "Erdenet", mn: "Эрдэнэт" },
    online: { en: "Online only", mn: "Зөвхөн онлайн" },
  };
  return {
    id,
    demo: true,
    name: { en: `${nameEn} (Demo)`, mn: `${nameMn} (Туршилт)` },
    specialty,
    title: specialties[specialty],
    years,
    verified: false,
    price,
    location: cityName[city],
    city,
    types,
    languages: id.endsWith("e") ? ["mn", "en"] : ["mn"],
    focus,
    bio: {
      en: `This is a demonstration profile for a ${specialties[specialty].en.toLowerCase()}. It shows how a verified specialist's biography, approach and areas of focus will appear once real professionals join BEALTHY.`,
      mn: `Энэ бол ${specialties[specialty].mn.toLowerCase()}-ийн туршилтын профайл. Бодит мэргэжилтнүүд BEALTHY-д нэгдсэний дараа баталгаажсан мэргэжилтний намтар, арга барил, чиглэл хэрхэн харагдахыг харуулна.`,
    },
    education: [demoEdu],
    services: [
      { name: { en: "First consultation", mn: "Анхны зөвлөгөө" }, minutes: 50, price },
      { name: { en: "Follow-up session", mn: "Давтан уулзалт" }, minutes: 50, price: Math.round(price * 0.9) },
    ],
    schedule,
    hue,
  };
}

const F = {
  stress: { en: "Stress", mn: "Стресс" },
  anxiety: { en: "Anxiety", mn: "Түгшүүр" },
  mood: { en: "Low mood", mn: "Сэтгэл гутрал" },
  students: { en: "Students & young adults", mn: "Оюутан, залуучууд" },
  family: { en: "Family", mn: "Гэр бүл" },
  couples: { en: "Couples", mn: "Хосууд" },
  children: { en: "Children", mn: "Хүүхэд" },
  sleep: { en: "Sleep", mn: "Нойр" },
  headache: { en: "Headache", mn: "Толгой өвдөлт" },
  cognition: { en: "Cognition", mn: "Танин мэдэхүй" },
  nutrition: { en: "Nutrition", mn: "Хооллолт" },
  cbt: { en: "CBT", mn: "CBT" },
  trauma: { en: "Life transitions", mn: "Амьдралын шилжилт" },
} satisfies Record<string, L>;

const weekdays = (hours: number[]) => ({ 1: hours, 2: hours, 3: hours, 4: hours, 5: hours });

export const demoSpecialists: Specialist[] = [
  s("demo-01e", "Anu B.", "Б. Ану", "clinical-psychologist", 9, 80000, "ulaanbaatar", ["in-person", "online"], [F.anxiety, F.stress, F.cbt], weekdays([10, 11, 14, 15, 16]), 190),
  s("demo-02", "Temuulen G.", "Г. Тэмүүлэн", "psychologist", 5, 50000, "ulaanbaatar", ["online", "phone"], [F.students, F.stress], { 1: [18, 19], 3: [18, 19], 6: [10, 11, 12] }, 160),
  s("demo-03e", "Saruul D.", "Д. Саруул", "psychiatrist", 12, 120000, "ulaanbaatar", ["in-person", "online"], [F.mood, F.anxiety, F.sleep], { 2: [9, 10, 11], 4: [9, 10, 11, 14] }, 210),
  s("demo-04", "Nomin E.", "Э. Номин", "child-psychologist", 7, 70000, "darkhan", ["in-person"], [F.children, F.family], weekdays([9, 10, 13]), 140),
  s("demo-05e", "Bat-Erdene S.", "С. Бат-Эрдэнэ", "family-therapist", 10, 90000, "ulaanbaatar", ["in-person", "online"], [F.couples, F.family], { 1: [17, 18, 19], 2: [17, 18, 19], 6: [11, 12, 13] }, 175),
  s("demo-06", "Oyun T.", "Т. Оюун", "psychotherapist", 15, 100000, "erdenet", ["in-person", "online", "phone"], [F.trauma, F.mood], weekdays([10, 12, 15]), 200),
  s("demo-07e", "Ganbold Ts.", "Ц. Ганболд", "neurologist", 14, 110000, "ulaanbaatar", ["in-person"], [F.headache, F.sleep], { 3: [9, 10, 11], 5: [9, 10, 11] }, 225),
  s("demo-08e", "Enkhjin M.", "М. Энхжин", "neuro-researcher", 6, 40000, "online", ["online"], [F.cognition, F.students], { 2: [19, 20], 4: [19, 20] }, 185),
  s("demo-09", "Solongo A.", "А. Солонго", "nutrition-wellness", 8, 45000, "ulaanbaatar", ["online", "in-person"], [F.nutrition, F.sleep, F.stress], weekdays([11, 12, 16, 17]), 155),
  s("demo-10", "Munkh-Orgil B.", "Б. Мөнх-Оргил", "psychologist", 3, 35000, "online", ["online", "phone"], [F.students, F.anxiety], { 0: [14, 15, 16], 6: [14, 15, 16] }, 170),
];

export function getSpecialist(id: string) {
  return demoSpecialists.find((x) => x.id === id);
}

export const consultTypeLabel: Record<ConsultType, L> = {
  "in-person": { en: "In person", mn: "Биечлэн" },
  online: { en: "Online video", mn: "Онлайн видео" },
  phone: { en: "Phone", mn: "Утсаар" },
};
