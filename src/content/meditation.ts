import type { L, LList } from "@/lib/i18n/config";
import type { BreathingKey } from "@/lib/store/user-data";

/**
 * Breathing patterns and guided practice scripts.
 * Scripts are plain-language instructions for common relaxation and mindfulness exercises.
 * They are not treatment. Audio versions have not been produced (see docs/INTEGRATIONS.md).
 */
export type Phase = "inhale" | "hold" | "exhale";
export type BreathingPattern = { key: BreathingKey; phases: { phase: Phase; seconds: number }[]; defaultCycles: number };

export const breathingPatterns: BreathingPattern[] = [
  {
    key: "box",
    defaultCycles: 6,
    phases: [
      { phase: "inhale", seconds: 4 },
      { phase: "hold", seconds: 4 },
      { phase: "exhale", seconds: 4 },
      { phase: "hold", seconds: 4 },
    ],
  },
  {
    key: "relax",
    defaultCycles: 4,
    phases: [
      { phase: "inhale", seconds: 4 },
      { phase: "hold", seconds: 7 },
      { phase: "exhale", seconds: 8 },
    ],
  },
  {
    key: "coherent",
    defaultCycles: 8,
    phases: [
      { phase: "inhale", seconds: 5 },
      { phase: "exhale", seconds: 5 },
    ],
  },
];

export const breathingRefs = ["zaccaro2018", "ma2017"];

export type GuidedPractice = {
  id: string;
  minutes: number;
  title: L;
  intro: L;
  steps: LList;
  refs: string[];
};

export const guidedPractices: GuidedPractice[] = [
  {
    id: "grounding",
    minutes: 3,
    title: { en: "5-4-3-2-1 grounding", mn: "5-4-3-2-1 газардуулах дасгал" },
    intro: {
      en: "Bring your attention back to the present moment through your senses.",
      mn: "Мэдрэхүйгээрээ дамжуулан анхаарлаа одоо цагт эргүүлэн авчирна.",
    },
    steps: {
      en: [
        "Sit or stand comfortably and take one slow breath.",
        "Look around and name 5 things you can see.",
        "Notice 4 things you can feel — your feet on the floor, your hands, your clothes.",
        "Listen for 3 things you can hear, near or far.",
        "Notice 2 things you can smell, or recall two smells you like.",
        "Notice 1 thing you can taste, then take another slow breath.",
      ],
      mn: [
        "Тав тухтай суугаад эсвэл зогсоод нэг удаа удаан амьсгална.",
        "Эргэн тойрноо хараад харж буй 5 зүйлээ нэрлэ.",
        "Мэдэрч буй 4 зүйлээ анзаар — хөл чинь шалан дээр, гар чинь, хувцас чинь.",
        "Ойр болон холоос сонсогдож буй 3 дууг чагна.",
        "Үнэрлэж буй 2 зүйлээ анзаар, эсвэл дуртай 2 үнэрээ санаарай.",
        "Амсаж буй 1 зүйлээ анзаараад дахин нэг удаа удаан амьсгална.",
      ],
    },
    refs: [],
  },
  {
    id: "breathing-space",
    minutes: 3,
    title: { en: "Three-step breathing space", mn: "Гурван алхамт амьсгалын завсарлага" },
    intro: {
      en: "A short pause in three steps, adapted from mindfulness-based cognitive therapy (MBCT).",
      mn: "Анхааралтай байдалд суурилсан танин мэдэхүйн эмчилгээнээс (MBCT) сэдэвлэсэн гурван алхамт богино завсарлага.",
    },
    steps: {
      en: [
        "Awareness (about 1 minute): sit upright and ask, “What is going on for me right now?” Notice thoughts, feelings and body sensations without changing them.",
        "Gathering (about 1 minute): bring your attention to the breath in your belly. Follow each in-breath and out-breath. When the mind wanders, gently come back.",
        "Expanding (about 1 minute): widen your attention to the whole body — posture, face, hands — breathing as if the whole body breathes.",
        "When you're ready, open your eyes and carry this wider attention into your next activity.",
      ],
      mn: [
        "Анзаарах (1 минут орчим): шулуун суугаад «Яг одоо надад юу болж байна вэ?» гэж өөрөөсөө асуу. Бодол, мэдрэмж, биеийн мэдрэхүйгээ өөрчлөх гэлгүйгээр анзаар.",
        "Төвлөрөх (1 минут орчим): анхаарлаа хэвлий дэх амьсгалдаа хандуул. Амьсгал авах, гаргах бүрийг дага. Бодол сарних бүрт зөөлөн эргэж ир.",
        "Тэлэх (1 минут орчим): анхаарлаа бүх биедээ тэлж, байрлал, нүүр, гараа мэдэр — бүх бие чинь амьсгалж буй мэт.",
        "Бэлэн болмогц нүдээ нээж, энэ өргөн анхаарлаа дараагийн үйлдэлдээ авч яв.",
      ],
    },
    refs: ["segal2013"],
  },
  {
    id: "body-scan",
    minutes: 10,
    title: { en: "Body scan", mn: "Биеэ ажиглах дасгал" },
    intro: {
      en: "Move your attention slowly through the body, noticing sensations with curiosity rather than judgement.",
      mn: "Анхаарлаа биеэрээ аажмаар гүйлгэж, мэдрэмжүүдийг шүүмжлэлгүйгээр, сониуч зангаар анзаарна.",
    },
    steps: {
      en: [
        "Lie down or sit comfortably. Let your eyes close or rest your gaze on the floor.",
        "Take a few natural breaths and feel the points where your body touches the surface beneath you.",
        "Bring attention to your toes and feet. Notice warmth, coolness, pressure or nothing at all — all are fine.",
        "Slowly move up through the ankles, calves, knees and thighs, spending a few breaths on each.",
        "Continue through the hips, belly, chest and back. Notice the breath moving the body.",
        "Move to the hands, arms and shoulders, then the neck, jaw, face and the top of the head.",
        "Finally, sense the body as a whole, breathing. Take your time before you move again.",
      ],
      mn: [
        "Тав тухтай хэвтэх эсвэл суу. Нүдээ аниад, эсвэл харцаа шалан дээр тогтоо.",
        "Хэдэн удаа ердийнхөөрөө амьсгалж, бие чинь доорх гадаргуутай хүрэлцэж буй цэгүүдийг мэдэр.",
        "Анхаарлаа хөлийн хуруу, хөлдөө хандуул. Дулаан, сэрүүн, даралт мэдрэгдэж магадгүй, эсвэл юу ч мэдрэгдэхгүй байж болно — аль нь ч зүгээр.",
        "Шагай, шилбэ, өвдөг, гуяа руу аажмаар дээшилж, тус бүр дээр хэдэн амьсгал саат.",
        "Ташаа, хэвлий, цээж, нуруугаа үргэлжлүүл. Амьсгал биеийг хөдөлгөж буйг анзаар.",
        "Гар, бугуй, мөр, дараа нь хүзүү, эрүү, нүүр, оройгоо мэдэр.",
        "Эцэст нь бүх биеэ нэг бүхэл, амьсгалж буйгаар нь мэдэр. Хөдлөхөөсөө өмнө яаралгүй бай.",
      ],
    },
    refs: ["kabatzinn1990"],
  },
  {
    id: "kindness",
    minutes: 5,
    title: { en: "Kindness practice", mn: "Энэрэнгүй сэтгэлийн дасгал" },
    intro: {
      en: "Silently repeat warm wishes, first for yourself and then for others.",
      mn: "Дулаан хүслүүдийг эхлээд өөртөө, дараа нь бусдад чимээгүй давтана.",
    },
    steps: {
      en: [
        "Sit comfortably and take a few slow breaths.",
        "Silently repeat: “May I be safe. May I be healthy. May I be at ease.”",
        "Bring to mind someone you care about and offer them the same wishes.",
        "Think of someone neutral — a neighbour or a classmate — and offer the wishes again.",
        "Widen the wishes to everyone: “May all beings be safe, healthy and at ease.”",
        "If difficult feelings come up, that's okay. Return to your breath and be gentle with yourself.",
      ],
      mn: [
        "Тав тухтай суугаад хэдэн удаа удаан амьсгална.",
        "Дотроо давт: «Би аюулгүй байх болтугай. Би эрүүл байх болтугай. Би амар тайван байх болтугай.»",
        "Хайртай хүнээ бодоод түүнд мөн адил хүсэл илгээ.",
        "Танил бус, төвийг сахисан хэн нэгнийг — хөрш эсвэл ангийн хүүхдээ бодоод дахин хүсэл илгээ.",
        "Хүслээ бүх хүнд тэлэ: «Бүх амьтан аюулгүй, эрүүл, амар тайван байх болтугай.»",
        "Хүнд мэдрэмж төрвөл зүгээр. Амьсгалдаа эргэж ирээд өөртөө зөөлөн хандаарай.",
      ],
    },
    refs: [],
  },
];
