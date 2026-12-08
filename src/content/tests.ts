import type { L } from "@/lib/i18n/config";
import type { SectionKey } from "./topics";

export type Option = { label: L; value: number };
export type Question = { id: string; text: L; options?: Option[]; reverse?: boolean; trait?: string; correct?: number };
export type Band = { max: number; label: L; text: L; tone: "mint" | "accent" | "warning" | "danger" };

export type TestKind = "likert" | "traits" | "quiz" | "digit-span" | "stroop";

export type Test = {
  slug: string;
  category: "personality" | "cognitive" | "wellbeing" | "clinical";
  kind: TestKind;
  title: L;
  summary: L;
  intro: L;
  instructions: L;
  minutes: number;
  prompt?: L;
  scale?: Option[];
  questions: Question[];
  bands?: Band[];
  traits?: Record<string, L>;
  sensitive?: boolean;
  /** Index of an item that, if answered > 0, triggers immediate safety guidance. */
  safetyItem?: string;
  license: L;
  refs: string[];
  recommend: { section: SectionKey; slug: string }[];
  unofficialMn?: boolean;
};

const freq4: Option[] = [
  { value: 0, label: { en: "Not at all", mn: "Огт үгүй" } },
  { value: 1, label: { en: "Several days", mn: "Хэдэн өдөр" } },
  { value: 2, label: { en: "More than half the days", mn: "Өдрүүдийн талаас илүүд" } },
  { value: 3, label: { en: "Nearly every day", mn: "Бараг өдөр бүр" } },
];

const accuracy5: Option[] = [
  { value: 1, label: { en: "Very inaccurate", mn: "Огт тохирохгүй" } },
  { value: 2, label: { en: "Moderately inaccurate", mn: "Бага зэрэг тохирохгүй" } },
  { value: 3, label: { en: "Neither", mn: "Аль нь ч биш" } },
  { value: 4, label: { en: "Moderately accurate", mn: "Бага зэрэг тохирно" } },
  { value: 5, label: { en: "Very accurate", mn: "Маш их тохирно" } },
];

const often5: Option[] = [
  { value: 0, label: { en: "Never", mn: "Хэзээ ч үгүй" } },
  { value: 1, label: { en: "Almost never", mn: "Бараг үгүй" } },
  { value: 2, label: { en: "Sometimes", mn: "Заримдаа" } },
  { value: 3, label: { en: "Fairly often", mn: "Нэлээд олонтаа" } },
  { value: 4, label: { en: "Very often", mn: "Маш олонтаа" } },
];

const q = (id: string, en: string, mn: string, extra: Partial<Question> = {}): Question => ({ id, text: { en, mn }, ...extra });

export const tests: Test[] = [
  {
    slug: "big-five",
    category: "personality",
    kind: "traits",
    title: { en: "Big Five Personality (Mini-IPIP)", mn: "«Их тав» зан чанар (Mini-IPIP)" },
    summary: {
      en: "A 20-item public-domain measure of the five broad personality traits.",
      mn: "Зан чанарын таван өргөн шинжийг хэмжих, нийтийн өмчийн 20 асуулттай хэрэгсэл.",
    },
    intro: {
      en: "The Mini-IPIP is a short version of the International Personality Item Pool Big Five scales. It describes tendencies — not strengths or weaknesses.",
      mn: "Mini-IPIP нь Олон улсын зан чанарын асуултын сангийн «Их тав» хэмжүүрийн богино хувилбар. Энэ нь давуу эсвэл сул тал биш, хандлагыг тодорхойлдог.",
    },
    instructions: {
      en: "Describe yourself as you generally are now, not as you wish to be. Choose how accurately each statement describes you.",
      mn: "Хүсэж буй байдлаараа биш, одоогийн ерөнхий байдлаараа өөрийгөө тодорхойлно уу. Өгүүлбэр бүр таныг хэр зөв тодорхойлж байгааг сонгоно уу.",
    },
    minutes: 4,
    prompt: { en: "How accurately does this describe you?", mn: "Энэ таныг хэр зөв тодорхойлж байна вэ?" },
    scale: accuracy5,
    traits: {
      E: { en: "Extraversion", mn: "Гадагшаа чиглэсэн байдал" },
      A: { en: "Agreeableness", mn: "Эелдэг байдал" },
      C: { en: "Conscientiousness", mn: "Хариуцлагатай байдал" },
      N: { en: "Emotional sensitivity (Neuroticism)", mn: "Сэтгэл хөдлөлийн мэдрэмтгий байдал" },
      I: { en: "Openness / Imagination", mn: "Нээлттэй байдал / Төсөөлөл" },
    },
    questions: [
      q("1", "Am the life of the party.", "Үдэшлэгийн гол дүр нь болдог.", { trait: "E" }),
      q("2", "Sympathize with others' feelings.", "Бусдын мэдрэмжийг ойлгож өрөвддөг.", { trait: "A" }),
      q("3", "Get chores done right away.", "Гэрийн ажлаа даруй хийж дуусгадаг.", { trait: "C" }),
      q("4", "Have frequent mood swings.", "Сэтгэл санаа ойр ойрхон хэлбэлздэг.", { trait: "N" }),
      q("5", "Have a vivid imagination.", "Төсөөлөл баян.", { trait: "I" }),
      q("6", "Don't talk a lot.", "Тэгтлээ их ярьдаггүй.", { trait: "E", reverse: true }),
      q("7", "Am not interested in other people's problems.", "Бусдын асуудлыг сонирхдоггүй.", { trait: "A", reverse: true }),
      q("8", "Often forget to put things back in their proper place.", "Юмаа байранд нь буцааж тавихаа ихэвчлэн мартдаг.", { trait: "C", reverse: true }),
      q("9", "Am relaxed most of the time.", "Ихэнх үед тайван байдаг.", { trait: "N", reverse: true }),
      q("10", "Am not interested in abstract ideas.", "Хийсвэр санааг сонирхдоггүй.", { trait: "I", reverse: true }),
      q("11", "Talk to a lot of different people at parties.", "Үдэшлэг дээр олон янзын хүнтэй ярилцдаг.", { trait: "E" }),
      q("12", "Feel others' emotions.", "Бусдын сэтгэл хөдлөлийг мэдэрдэг.", { trait: "A" }),
      q("13", "Like order.", "Эмх цэгцэнд дуртай.", { trait: "C" }),
      q("14", "Get upset easily.", "Амархан бухимддаг.", { trait: "N" }),
      q("15", "Have difficulty understanding abstract ideas.", "Хийсвэр санааг ойлгоход хэцүү байдаг.", { trait: "I", reverse: true }),
      q("16", "Keep in the background.", "Ар талд байхыг илүүд үздэг.", { trait: "E", reverse: true }),
      q("17", "Am not really interested in others.", "Бусдыг төдийлөн сонирхдоггүй.", { trait: "A", reverse: true }),
      q("18", "Make a mess of things.", "Юмыг замбараагүй болгодог.", { trait: "C", reverse: true }),
      q("19", "Seldom feel blue.", "Гуниглах нь ховор.", { trait: "N", reverse: true }),
      q("20", "Do not have a good imagination.", "Төсөөлөл сайтай биш.", { trait: "I", reverse: true }),
    ],
    license: {
      en: "IPIP items are in the public domain (ipip.ori.org). Source: Donnellan et al., 2006. Mongolian wording is an unofficial translation.",
      mn: "IPIP асуултууд нийтийн өмч (ipip.ori.org). Эх сурвалж: Donnellan нар, 2006. Монгол орчуулга албан ёсны бус.",
    },
    refs: ["donnellan2006", "goldberg1990"],
    recommend: [
      { section: "psychology", slug: "personality" },
      { section: "growth", slug: "self-awareness" },
    ],
    unofficialMn: true,
  },
  {
    slug: "perceived-stress",
    category: "wellbeing",
    kind: "likert",
    title: { en: "Perceived Stress Scale (PSS-10)", mn: "Мэдрэгдэх стрессийн хэмжүүр (PSS-10)" },
    summary: { en: "How unpredictable, uncontrollable and overloaded your life has felt in the last month.", mn: "Сүүлийн нэг сард амьдрал тань хэр урьдчилан таамаглашгүй, хяналтгүй, ачаалалтай санагдсан бэ." },
    intro: {
      en: "The PSS is one of the most widely used measures of perceived stress. Higher scores mean more perceived stress — not a diagnosis.",
      mn: "PSS бол мэдрэгдэх стрессийг хэмжих хамгийн өргөн хэрэглэгддэг хэрэгслийн нэг. Өндөр оноо илүү их стресс мэдэрч буйг илтгэнэ — онош биш.",
    },
    instructions: {
      en: "The questions ask about your feelings and thoughts during the last month. Answer fairly quickly — choose the option that seems most reasonable.",
      mn: "Асуултууд сүүлийн нэг сарын мэдрэмж, бодлын тухай. Хурдан хариулж, хамгийн тохиромжтой санагдсан хувилбарыг сонгоно уу.",
    },
    minutes: 3,
    prompt: { en: "In the last month, how often have you…", mn: "Сүүлийн нэг сард хэр олон удаа…" },
    scale: often5,
    questions: [
      q("1", "been upset because of something that happened unexpectedly?", "гэнэт тохиолдсон зүйлээс болж бухимдсан бэ?"),
      q("2", "felt that you were unable to control the important things in your life?", "амьдралынхаа чухал зүйлсийг хянаж чадахгүй байна гэж мэдэрсэн бэ?"),
      q("3", "felt nervous and \"stressed\"?", "сандарч, «стресстэй» байсан бэ?"),
      q("4", "felt confident about your ability to handle your personal problems?", "хувийн асуудлаа шийдэх чадвартаа итгэлтэй байсан бэ?", { reverse: true }),
      q("5", "felt that things were going your way?", "бүх зүйл таны хүссэнээр болж байна гэж мэдэрсэн бэ?", { reverse: true }),
      q("6", "found that you could not cope with all the things that you had to do?", "хийх ёстой бүх зүйлээ амжуулж чадахгүй байгаагаа мэдэрсэн бэ?"),
      q("7", "been able to control irritations in your life?", "амьдрал дахь бухимдлаа хянаж чадсан бэ?", { reverse: true }),
      q("8", "felt that you were on top of things?", "бүх зүйлийг удирдаж чадаж байна гэж мэдэрсэн бэ?", { reverse: true }),
      q("9", "been angered because of things that were outside of your control?", "өөрийн хяналтаас гадуурх зүйлсээс болж уурласан бэ?"),
      q("10", "felt difficulties were piling up so high that you could not overcome them?", "бэрхшээлүүд даван туулж чадахгүй тийм их хуримтлагдсан гэж мэдэрсэн бэ?"),
    ],
    bands: [
      { max: 13, tone: "mint", label: { en: "Low perceived stress", mn: "Бага стресс" }, text: { en: "Your answers suggest relatively low perceived stress this month.", mn: "Таны хариулт энэ сард харьцангуй бага стресс мэдэрсэн болохыг илтгэж байна." } },
      { max: 26, tone: "accent", label: { en: "Moderate perceived stress", mn: "Дунд зэргийн стресс" }, text: { en: "Many people score in this range. Recovery habits like sleep, movement and support can help.", mn: "Олон хүн энэ хүрээнд оноо авдаг. Нойр, хөдөлгөөн, дэмжлэг зэрэг сэргэх дадал тусална." } },
      { max: 40, tone: "warning", label: { en: "High perceived stress", mn: "Өндөр стресс" }, text: { en: "You are carrying a lot right now. Consider talking with someone you trust or a professional.", mn: "Та одоо их ачаа үүрч байна. Итгэдэг хүн эсвэл мэргэжилтэнтэй ярилцах талаар бодоорой." } },
    ],
    license: {
      en: "Cohen S, Kamarck T, Mermelstein R (1983). Free for non-profit academic and educational use; confirm licensing before commercial use. Score ranges are commonly used conventions, not clinical cut-offs. Mongolian wording is unofficial.",
      mn: "Cohen S, Kamarck T, Mermelstein R (1983). Ашгийн бус, эрдэм шинжилгээ, боловсролын зорилгоор үнэгүй; арилжааны хэрэглээнээс өмнө лицензийг баталгаажуулна. Онооны хүрээ нь түгээмэл хэрэглэгддэг тохиролцоо бөгөөд эмнэлзүйн босго биш. Монгол орчуулга албан ёсны бус.",
    },
    refs: ["cohen1983"],
    recommend: [
      { section: "psychology", slug: "stress" },
      { section: "wellness", slug: "stress-management" },
    ],
    unofficialMn: true,
  },
  {
    slug: "gad-7",
    category: "clinical",
    kind: "likert",
    sensitive: true,
    title: { en: "Anxiety screening (GAD-7)", mn: "Түгшүүрийн скрининг (GAD-7)" },
    summary: { en: "A validated 7-item screening questionnaire for anxiety symptoms over the past two weeks.", mn: "Сүүлийн хоёр долоо хоногийн түгшүүрийн шинж тэмдгийг үнэлэх, баталгаажсан 7 асуулттай скрининг." },
    intro: {
      en: "The GAD-7 is widely used by clinicians as a first screening step. A score can indicate whether a conversation with a professional may be helpful. It cannot diagnose an anxiety disorder.",
      mn: "GAD-7-г эмч нар анхан шатны скрининг болгон өргөн ашигладаг. Оноо нь мэргэжилтэнтэй ярилцах нь тустай эсэхийг илтгэж болно. Түгшүүрийн эмгэгийг оношилж чадахгүй.",
    },
    instructions: {
      en: "Over the last 2 weeks, how often have you been bothered by the following problems?",
      mn: "Сүүлийн 2 долоо хоногт дараах асуудлууд таныг хэр олон удаа зовоосон бэ?",
    },
    minutes: 2,
    prompt: { en: "Over the last 2 weeks, how often have you been bothered by…", mn: "Сүүлийн 2 долоо хоногт хэр олон удаа зовоосон бэ…" },
    scale: freq4,
    questions: [
      q("1", "Feeling nervous, anxious, or on edge", "Сандрах, түгших, тэвчээр алдах"),
      q("2", "Not being able to stop or control worrying", "Санаа зоволтоо зогсоож эсвэл хянаж чадахгүй байх"),
      q("3", "Worrying too much about different things", "Янз бүрийн зүйлд хэт их санаа зовох"),
      q("4", "Trouble relaxing", "Тайвшрахад хэцүү байх"),
      q("5", "Being so restless that it is hard to sit still", "Тайван сууж чадахгүй тийм их тогтворгүй байх"),
      q("6", "Becoming easily annoyed or irritable", "Амархан бухимдах, уцаарлах"),
      q("7", "Feeling afraid, as if something awful might happen", "Ямар нэг аймшигтай зүйл болох гэж байгаа мэт айх"),
    ],
    bands: [
      { max: 4, tone: "mint", label: { en: "Minimal", mn: "Хамгийн бага" }, text: { en: "Your answers suggest minimal anxiety symptoms.", mn: "Таны хариулт түгшүүрийн шинж хамгийн бага байгааг илтгэж байна." } },
      { max: 9, tone: "accent", label: { en: "Mild", mn: "Хөнгөн" }, text: { en: "Your answers suggest mild symptoms. Keep an eye on how you feel; self-care and support can help.", mn: "Хөнгөн шинж илэрч байна. Мэдрэмжээ ажиглаарай; өөрийгөө арчлах, дэмжлэг авах нь тусална." } },
      { max: 14, tone: "warning", label: { en: "Moderate", mn: "Дунд зэрэг" }, text: { en: "Your answers suggest moderate symptoms. Talking with a qualified professional is recommended.", mn: "Дунд зэргийн шинж илэрч байна. Мэргэшсэн мэргэжилтэнтэй ярилцахыг зөвлөж байна." } },
      { max: 21, tone: "danger", label: { en: "Severe", mn: "Хүнд" }, text: { en: "Your answers suggest severe symptoms. Please reach out to a qualified professional soon.", mn: "Хүнд шинж илэрч байна. Мэргэшсэн мэргэжилтэнд аль болох удахгүй хандаарай." } },
    ],
    license: {
      en: "GAD-7 © Pfizer Inc.; no permission required to reproduce, translate, display or distribute (phqscreeners.com). Spitzer et al., 2006. Mongolian wording here is an unofficial, unvalidated translation — replace with a validated Mongolian version before clinical use.",
      mn: "GAD-7 © Pfizer Inc.; хуулбарлах, орчуулах, түгээхэд зөвшөөрөл шаардлагагүй (phqscreeners.com). Spitzer нар, 2006. Энд байгаа монгол орчуулга албан ёсны бус, баталгаажаагүй — эмнэлзүйн хэрэглээнээс өмнө баталгаажсан хувилбараар солих шаардлагатай.",
    },
    refs: ["spitzer2006"],
    recommend: [
      { section: "psychology", slug: "anxiety" },
      { section: "psychology", slug: "cbt" },
      { section: "wellness", slug: "stress-management" },
    ],
    unofficialMn: true,
  },
  {
    slug: "phq-9",
    category: "clinical",
    kind: "likert",
    sensitive: true,
    safetyItem: "9",
    title: { en: "Mood screening (PHQ-9)", mn: "Сэтгэл санааны скрининг (PHQ-9)" },
    summary: { en: "A validated 9-item questionnaire about mood and related symptoms over the past two weeks.", mn: "Сүүлийн хоёр долоо хоногийн сэтгэл санаа ба холбогдох шинж тэмдгийн баталгаажсан 9 асуулттай асуумж." },
    intro: {
      en: "The PHQ-9 is a widely used screening tool for depressive symptoms. It can help you decide whether to talk with a professional. Only a clinician can diagnose depression.",
      mn: "PHQ-9 бол сэтгэл гутралын шинж тэмдгийг илрүүлэх өргөн хэрэглэгддэг хэрэгсэл. Мэргэжилтэнтэй ярилцах эсэхээ шийдэхэд тусална. Зөвхөн эмч сэтгэл гутралыг оношилно.",
    },
    instructions: {
      en: "Over the last 2 weeks, how often have you been bothered by any of the following problems?",
      mn: "Сүүлийн 2 долоо хоногт дараах асуудлуудын аль нэг нь таныг хэр олон удаа зовоосон бэ?",
    },
    minutes: 3,
    prompt: { en: "Over the last 2 weeks, how often have you been bothered by…", mn: "Сүүлийн 2 долоо хоногт хэр олон удаа зовоосон бэ…" },
    scale: freq4,
    questions: [
      q("1", "Little interest or pleasure in doing things", "Юм хийх сонирхол, таашаал бага байх"),
      q("2", "Feeling down, depressed, or hopeless", "Сэтгэл унах, гутрах, найдваргүй мэдрэмж төрөх"),
      q("3", "Trouble falling or staying asleep, or sleeping too much", "Унтаж чадахгүй, дунд нь сэрэх эсвэл хэт их унтах"),
      q("4", "Feeling tired or having little energy", "Ядрах эсвэл эрч хүч бага байх"),
      q("5", "Poor appetite or overeating", "Хоолны дуршил муудах эсвэл хэт их идэх"),
      q("6", "Feeling bad about yourself — or that you are a failure or have let yourself or your family down", "Өөрийгөө муу гэж бодох — бүтэлгүй хүн, өөрийгөө эсвэл гэр бүлээ урам хугалсан гэж мэдрэх"),
      q("7", "Trouble concentrating on things, such as reading or watching television", "Ном унших, зурагт үзэх зэрэгт анхаарлаа төвлөрүүлэхэд хэцүү байх"),
      q("8", "Moving or speaking so slowly that other people could have noticed — or being so fidgety or restless that you move around a lot more than usual", "Бусад хүн анзаарахаар удаан хөдлөх, ярих — эсвэл эсрэгээрээ ердийнхөөс хамаагүй их тогтворгүй хөдлөх"),
      q("9", "Thoughts that you would be better off dead, or of hurting yourself in some way", "Үхсэн нь дээр гэж бодох, эсвэл өөртөө ямар нэгэн байдлаар хор хүргэх бодол"),
    ],
    bands: [
      { max: 4, tone: "mint", label: { en: "Minimal", mn: "Хамгийн бага" }, text: { en: "Your answers suggest minimal symptoms.", mn: "Таны хариулт шинж тэмдэг хамгийн бага байгааг илтгэж байна." } },
      { max: 9, tone: "accent", label: { en: "Mild", mn: "Хөнгөн" }, text: { en: "Your answers suggest mild symptoms. Pay attention to sleep, activity and connection, and check in again later.", mn: "Хөнгөн шинж илэрч байна. Нойр, хөдөлгөөн, харилцаандаа анхаарч, дараа дахин шалгаарай." } },
      { max: 14, tone: "warning", label: { en: "Moderate", mn: "Дунд зэрэг" }, text: { en: "Your answers suggest moderate symptoms. Talking with a qualified professional is recommended.", mn: "Дунд зэргийн шинж илэрч байна. Мэргэшсэн мэргэжилтэнтэй ярилцахыг зөвлөж байна." } },
      { max: 19, tone: "danger", label: { en: "Moderately severe", mn: "Дунд зэргээс хүнд" }, text: { en: "Your answers suggest significant symptoms. Please contact a qualified professional.", mn: "Илэрхий шинж тэмдэг байна. Мэргэшсэн мэргэжилтэнд хандана уу." } },
      { max: 27, tone: "danger", label: { en: "Severe", mn: "Хүнд" }, text: { en: "Your answers suggest severe symptoms. Please reach out to a professional as soon as possible.", mn: "Хүнд шинж илэрч байна. Аль болох хурдан мэргэжилтэнд хандана уу." } },
    ],
    license: {
      en: "PHQ-9 © Pfizer Inc.; no permission required to reproduce, translate, display or distribute (phqscreeners.com). Kroenke et al., 2001. Mongolian wording here is an unofficial, unvalidated translation — replace with a validated Mongolian version before clinical use.",
      mn: "PHQ-9 © Pfizer Inc.; хуулбарлах, орчуулах, түгээхэд зөвшөөрөл шаардлагагүй (phqscreeners.com). Kroenke нар, 2001. Энд байгаа монгол орчуулга албан ёсны бус, баталгаажаагүй — эмнэлзүйн хэрэглээнээс өмнө баталгаажсан хувилбараар солих шаардлагатай.",
    },
    refs: ["kroenke2001", "whoDepression"],
    recommend: [
      { section: "psychology", slug: "depression" },
      { section: "psychology", slug: "psychotherapy" },
      { section: "wellness", slug: "mental-wellness" },
    ],
    unofficialMn: true,
  },
  {
    slug: "sleep-habits",
    category: "wellbeing",
    kind: "likert",
    title: { en: "Sleep Habits Check", mn: "Нойрны дадлын шалгалт" },
    summary: { en: "An informal checklist of habits linked to better sleep. Educational, not a clinical sleep assessment.", mn: "Сайн нойртой холбоотой дадлын албан бус шалгах жагсаалт. Боловсролын зорилготой, эмнэлзүйн нойрны үнэлгээ биш." },
    intro: {
      en: "This short checklist was written by the BEALTHY team from general sleep-health recommendations. It is not a validated questionnaire.",
      mn: "Энэхүү богино жагсаалтыг BEALTHY баг нойрны эрүүл мэндийн ерөнхий зөвлөмжид үндэслэн бичсэн. Баталгаажсан асуумж биш.",
    },
    instructions: { en: "Think about a typical week in the last month.", mn: "Сүүлийн нэг сарын ердийн долоо хоногоо бодоорой." },
    minutes: 2,
    prompt: { en: "In a typical week…", mn: "Ердийн долоо хоногт…" },
    scale: [
      { value: 0, label: { en: "Rarely", mn: "Ховор" } },
      { value: 1, label: { en: "Sometimes", mn: "Заримдаа" } },
      { value: 2, label: { en: "Usually", mn: "Ихэвчлэн" } },
    ],
    questions: [
      q("1", "I go to bed and wake up at about the same time, including weekends.", "Амралтын өдрүүдэд ч ойролцоогоор ижил цагт унтаж, сэрдэг."),
      q("2", "I get at least 7 hours of sleep (8+ if I'm a teenager).", "Дор хаяж 7 цаг (өсвөр насных бол 8+) унтдаг."),
      q("3", "I avoid screens in the 30–60 minutes before sleep.", "Унтахаас 30-60 минутын өмнө дэлгэц ашиглахгүй байдаг."),
      q("4", "I avoid caffeine in the afternoon and evening.", "Үдээс хойш болон орой кофейн хэрэглэхгүй байдаг."),
      q("5", "I get daylight and some physical activity during the day.", "Өдрийн турш нарны гэрэл авч, бага зэрэг хөдөлдөг."),
      q("6", "I wake up feeling reasonably rested.", "Харьцангуй амарсан мэдрэмжтэй сэрдэг."),
    ],
    bands: [
      { max: 5, tone: "warning", label: { en: "Room to improve", mn: "Сайжруулах боломжтой" }, text: { en: "Pick one habit from the list and try it for two weeks.", mn: "Жагсаалтаас нэг дадал сонгоод хоёр долоо хоног туршаарай." } },
      { max: 9, tone: "accent", label: { en: "Some healthy habits", mn: "Зарим эрүүл дадалтай" }, text: { en: "You have several supportive habits. Consistency is the next step.", mn: "Танд хэд хэдэн дэмжих дадал бий. Дараагийн алхам бол тогтвортой байдал." } },
      { max: 12, tone: "mint", label: { en: "Strong sleep habits", mn: "Сайн нойрны дадал" }, text: { en: "Your habits support good sleep. If you still feel unrested, talk to a doctor.", mn: "Таны дадал сайн нойрыг дэмжиж байна. Гэсэн ч амарсан мэдрэмж төрөхгүй бол эмчид хандаарай." } },
    ],
    license: { en: "Original BEALTHY educational checklist (not validated).", mn: "BEALTHY-ийн боловсролын жагсаалт (баталгаажаагүй)." },
    refs: ["watson2015", "hirshkowitz2015", "cain2010"],
    recommend: [{ section: "wellness", slug: "sleep" }, { section: "wellness", slug: "digital-wellness" }],
  },
  {
    slug: "emotional-awareness",
    category: "personality",
    kind: "likert",
    title: { en: "Emotional Awareness Reflection", mn: "Сэтгэл хөдлөлийн мэдрэмжийн эргэцүүлэл" },
    summary: { en: "A short self-reflection on recognizing and managing emotions. Informal — not an EI test.", mn: "Сэтгэл хөдлөлөө таньж, зохицуулах тухай богино эргэцүүлэл. Албан бус — EI тест биш." },
    intro: {
      en: "Based on the four areas of emotional intelligence described by Salovey and Mayer. This reflection does not measure emotional intelligence; it helps you notice where you might grow.",
      mn: "Саловей, Майер нарын тодорхойлсон сэтгэл хөдлөлийн оюун ухааны дөрвөн чиглэлд үндэслэсэн. Энэ эргэцүүлэл сэтгэл хөдлөлийн оюун ухааныг хэмжихгүй; хаана хөгжиж болохоо анзаарахад тусална.",
    },
    instructions: { en: "Rate how true each statement is for you.", mn: "Өгүүлбэр бүр танд хэр үнэн болохыг үнэлнэ үү." },
    minutes: 2,
    prompt: { en: "How true is this for you?", mn: "Энэ танд хэр үнэн бэ?" },
    scale: [
      { value: 0, label: { en: "Not true", mn: "Үнэн биш" } },
      { value: 1, label: { en: "Somewhat true", mn: "Хэсэгчлэн үнэн" } },
      { value: 2, label: { en: "Very true", mn: "Маш үнэн" } },
    ],
    questions: [
      q("1", "I can usually name what I'm feeling.", "Би ихэвчлэн юу мэдэрч байгаагаа нэрлэж чаддаг."),
      q("2", "I notice how my emotions affect my decisions.", "Сэтгэл хөдлөл маань шийдвэрт хэрхэн нөлөөлдгийг анзаардаг."),
      q("3", "I can calm myself down when I'm upset.", "Бухимдсан үедээ өөрийгөө тайвшруулж чаддаг."),
      q("4", "I can tell how others feel from their tone and expressions.", "Бусдын өнгө аяс, нүүрний хувирлаас мэдрэмжийг нь ойлгож чаддаг."),
      q("5", "I ask others how they feel rather than assuming.", "Таамаглахын оронд бусдаас мэдрэмжийг нь асуудаг."),
      q("6", "I can disagree without attacking the other person.", "Нөгөө хүн рүүгээ дайрахгүйгээр санал зөрж чаддаг."),
    ],
    bands: [
      { max: 5, tone: "accent", label: { en: "Growing awareness", mn: "Хөгжиж буй мэдрэмж" }, text: { en: "Start by naming your emotions a few times a day.", mn: "Өдөрт хэд хэдэн удаа сэтгэл хөдлөлөө нэрлэхээс эхлээрэй." } },
      { max: 9, tone: "accent", label: { en: "Developing skills", mn: "Хөгжиж буй ур чадвар" }, text: { en: "You use several emotional skills. Practice the ones you rated lower.", mn: "Та хэд хэдэн ур чадвар ашигладаг. Бага үнэлсэн чадвараа дадлагажуулаарай." } },
      { max: 12, tone: "mint", label: { en: "Confident skills", mn: "Итгэлтэй ур чадвар" }, text: { en: "You report strong emotional skills. Keep reflecting — they grow with use.", mn: "Та сайн ур чадвартай гэж үзэж байна. Эргэцүүлсээр байгаарай — ашиглах тусам хөгждөг." } },
    ],
    license: { en: "Original BEALTHY reflection exercise (not validated).", mn: "BEALTHY-ийн эргэцүүллийн дасгал (баталгаажаагүй)." },
    refs: ["salovey1990", "gross2015"],
    recommend: [{ section: "psychology", slug: "emotional-intelligence" }, { section: "growth", slug: "emotional-intelligence" }],
  },
  {
    slug: "digit-span",
    category: "cognitive",
    kind: "digit-span",
    title: { en: "Memory: Digit Span", mn: "Санах ой: Цифрийн цуваа" },
    summary: { en: "How many digits can you hold in working memory? A classic exercise.", mn: "Ажлын санах ойдоо хэдэн цифр барьж чадах вэ? Сонгодог дасгал." },
    intro: {
      en: "Digit span tasks have been used in memory research for over a century. This is an informal exercise — results vary with attention, fatigue and practice.",
      mn: "Цифрийн цувааны даалгаврыг санах ойн судалгаанд зуу гаруй жил ашиглаж ирсэн. Энэ бол албан бус дасгал — үр дүн анхаарал, ядаргаа, дадлагаас хамаарна.",
    },
    instructions: {
      en: "Digits appear one at a time. When they disappear, type them in the same order. Each round adds one digit. Two mistakes in a row end the exercise.",
      mn: "Цифрүүд нэг нэгээр гарч ирнэ. Алга болсны дараа ижил дарааллаар бичнэ үү. Үе бүрт нэг цифр нэмэгдэнэ. Дараалан хоёр алдвал дасгал дуусна.",
    },
    minutes: 3,
    questions: [],
    license: { en: "Original BEALTHY implementation of a public-domain task format.", mn: "Нийтийн өмчийн даалгаврын хэлбэрийг BEALTHY хэрэгжүүлэв." },
    refs: ["miller1956", "cowan2001"],
    recommend: [{ section: "brain-science", slug: "memory" }],
  },
  {
    slug: "stroop-attention",
    category: "cognitive",
    kind: "stroop",
    title: { en: "Attention: Color-Word (Stroop)", mn: "Анхаарал: Өнгө-үг (Струп)" },
    summary: { en: "Select the ink color, not the word. Measures accuracy and reaction time in this session.", mn: "Үгийг биш бэхний өнгийг сонго. Энэ удаагийн нарийвчлал ба хариу үйлдлийн хурдыг харуулна." },
    intro: {
      en: "The Stroop effect — slower responses when a word and its ink color conflict — was first described in 1935. This is an informal exercise.",
      mn: "Үг ба бэхний өнгө зөрөх үед хариу үйлдэл удаашрах Струпын үзэгдлийг 1935 онд анх тодорхойлсон. Энэ бол албан бус дасгал.",
    },
    instructions: {
      en: "A color word appears. Choose the color of the ink as quickly and accurately as you can. 20 trials.",
      mn: "Өнгөний нэр гарч ирнэ. Бэхний өнгийг аль болох хурдан, зөв сонгоно уу. 20 оролдлого.",
    },
    minutes: 2,
    questions: [],
    license: { en: "Original BEALTHY implementation of a public-domain task format.", mn: "Нийтийн өмчийн даалгаврын хэлбэрийг BEALTHY хэрэгжүүлэв." },
    refs: ["stroop1935"],
    recommend: [{ section: "brain-science", slug: "attention" }],
  },
  {
    slug: "reasoning",
    category: "cognitive",
    kind: "quiz",
    title: { en: "Reasoning Exercises (IQ-style)", mn: "Сэтгэлгээний дасгал (IQ хэлбэрийн)" },
    summary: { en: "Ten number-pattern and logic puzzles. Practice only — this is not an IQ test.", mn: "Тооны зүй тогтол, логикийн арван таавар. Зөвхөн дасгал — IQ тест биш." },
    intro: {
      en: "These puzzles resemble items in reasoning tests, but the set is not standardized or normed. Your score says nothing about your intelligence.",
      mn: "Эдгээр таавар сэтгэлгээний тестийн асуулттай төстэй ч стандартчилагдаагүй, нормгүй. Таны оноо оюуны чадварын талаар юу ч хэлэхгүй.",
    },
    instructions: { en: "Choose the best answer. There is no time limit.", mn: "Хамгийн зөв хариултыг сонгоно уу. Хугацааны хязгааргүй." },
    minutes: 6,
    questions: [
      q("1", "2, 4, 8, 16, … What comes next?", "2, 4, 8, 16, … Дараа нь юу вэ?", { options: [24, 30, 32, 36].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })), correct: 32 }),
      q("2", "3, 6, 9, 12, … What comes next?", "3, 6, 9, 12, … Дараа нь юу вэ?", { options: [13, 14, 15, 18].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })), correct: 15 }),
      q("3", "1, 1, 2, 3, 5, 8, … What comes next?", "1, 1, 2, 3, 5, 8, … Дараа нь юу вэ?", { options: [11, 12, 13, 15].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })), correct: 13 }),
      q("4", "1, 4, 9, 16, … What comes next?", "1, 4, 9, 16, … Дараа нь юу вэ?", { options: [20, 25, 27, 32].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })), correct: 25 }),
      q("5", "100, 90, 81, 73, … What comes next?", "100, 90, 81, 73, … Дараа нь юу вэ?", { options: [64, 65, 66, 67].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })), correct: 66 }),
      q("6", "All bloops are razzies. All razzies are lazzies. Are all bloops definitely lazzies?", "Бүх блуп бол раззи. Бүх раззи бол лаззи. Бүх блуп заавал лаззи мөн үү?", {
        options: [
          { value: 1, label: { en: "Yes", mn: "Тийм" } },
          { value: 0, label: { en: "No", mn: "Үгүй" } },
          { value: 2, label: { en: "Cannot be determined", mn: "Тодорхойлох боломжгүй" } },
        ],
        correct: 1,
      }),
      q("7", "Book is to reading as fork is to …", "Ном — уншихтай адил сэрээ — …", {
        options: [
          { value: 0, label: { en: "Drawing", mn: "Зурах" } },
          { value: 1, label: { en: "Eating", mn: "Идэх" } },
          { value: 2, label: { en: "Writing", mn: "Бичих" } },
          { value: 3, label: { en: "Kitchen", mn: "Гал тогоо" } },
        ],
        correct: 1,
      }),
      q("8", "If 3 workers build 3 walls in 3 hours, how many hours do 6 workers need for 6 walls?", "3 ажилчин 3 цагт 3 хана барьдаг бол 6 ажилчин 6 ханыг хэдэн цагт барих вэ?", {
        options: [1, 3, 6, 12].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })),
        correct: 3,
      }),
      q("9", "Which number does not belong: 2, 3, 5, 9, 11?", "Аль тоо илүүдэл вэ: 2, 3, 5, 9, 11?", { options: [2, 3, 9, 11].map((v) => ({ value: v, label: { en: String(v), mn: String(v) } })), correct: 9 }),
      q("10", "A bat and a ball cost 1,100₮ in total. The bat costs 1,000₮ more than the ball. How much is the ball?", "Цохиур ба бөмбөг нийт 1,100₮. Цохиур бөмбөгнөөс 1,000₮-өөр үнэтэй. Бөмбөг хэд вэ?", {
        options: [50, 100, 150, 200].map((v) => ({ value: v, label: { en: `${v}₮`, mn: `${v}₮` } })),
        correct: 50,
      }),
    ],
    bands: [
      { max: 4, tone: "accent", label: { en: "Keep practicing", mn: "Үргэлжлүүлэн дасгал хий" }, text: { en: "Puzzles get easier with familiarity — try the brain training games.", mn: "Таавар дасах тусам амар болдог — тархины дасгалын тоглоомуудыг туршаарай." } },
      { max: 7, tone: "accent", label: { en: "Good work", mn: "Сайн байна" }, text: { en: "Review the items you missed — the explanation is often a pattern you haven't seen yet.", mn: "Алдсан асуултаа эргэн хар — ихэвчлэн хараахан харж байгаагүй зүй тогтол байдаг." } },
      { max: 10, tone: "mint", label: { en: "Excellent", mn: "Маш сайн" }, text: { en: "Great reasoning practice. Remember: this is not an IQ score.", mn: "Маш сайн сэтгэлгээний дасгал. Санаарай: энэ IQ оноо биш." } },
    ],
    license: { en: "Original BEALTHY practice items. Item 10 adapts the well-known \"bat and ball\" problem (Kahneman, 2011).", mn: "BEALTHY-ийн дасгалын асуултууд. 10-р асуулт нь алдартай «цохиур ба бөмбөг» бодлогоос сэдэвлэсэн (Kahneman, 2011)." },
    refs: ["neisser1996", "kahneman2011"],
    recommend: [{ section: "brain-science", slug: "intelligence-iq" }, { section: "growth", slug: "decision-making" }],
  },
];

export function getTest(slug: string) {
  return tests.find((t) => t.slug === slug);
}

export function bandFor(test: Test, score: number) {
  return test.bands?.find((b) => score <= b.max) ?? test.bands?.[test.bands.length - 1];
}
