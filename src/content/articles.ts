import type { L } from "@/lib/i18n/config";
import type { SectionKey } from "./topics";

export type ArticleCategory =
  | "research"
  | "psychology"
  | "neuroscience"
  | "brain-health"
  | "growth"
  | "wellness"
  | "interviews"
  | "videos"
  | "podcasts"
  | "infographics"
  | "books";

export type Block = { type: "h2"; text: L } | { type: "p"; text: L } | { type: "ul"; items: L[] } | { type: "callout"; text: L };

export type Article = {
  slug: string;
  category: ArticleCategory;
  topics: { section: SectionKey; slug: string }[];
  title: L;
  excerpt: L;
  cover: { from: string; to: string; icon: "Brain" | "Moon" | "Activity" | "Sparkles" | "HeartPulse" | "BookOpen" | "Wind" | "Target" };
  author: L;
  /** null until a qualified professional has reviewed the article. */
  reviewer: L | null;
  publishedAt: string;
  readingMin: number;
  body: Block[];
  refs: string[];
  featured?: boolean;
};

const editorial: L = { en: "BEALTHY Editorial Team", mn: "BEALTHY редакцийн баг" };

export const articles: Article[] = [
  {
    slug: "how-sleep-shapes-memory",
    category: "neuroscience",
    topics: [
      { section: "wellness", slug: "sleep" },
      { section: "brain-science", slug: "memory" },
      { section: "brain-science", slug: "learning-cognition" },
    ],
    title: { en: "How sleep shapes your memory", mn: "Нойр таны санах ойг хэрхэн бүрдүүлдэг вэ" },
    excerpt: {
      en: "Pulling an all-nighter before an exam feels productive — but the science of sleep and memory suggests otherwise.",
      mn: "Шалгалтын өмнө шөнөжин суух нь бүтээмжтэй мэт санагддаг ч нойр ба санах ойн шинжлэх ухаан өөрөөр хэлдэг.",
    },
    cover: { from: "#17283B", to: "#40C9E8", icon: "Moon" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-11-24",
    readingMin: 6,
    featured: true,
    refs: ["walker2004", "xie2013", "watson2015", "hirshkowitz2015"],
    body: [
      {
        type: "p",
        text: {
          en: "Memory is not stored in one step. After you learn something, the brain continues to work on it — and a large part of that work happens while you sleep.",
          mn: "Санах ой нэг алхмаар хадгалагддаггүй. Та ямар нэг зүйл сурсны дараа тархи түүн дээр үргэлжлүүлэн ажилладаг бөгөөд энэ ажлын томоохон хэсэг унтаж байх үед явагддаг.",
        },
      },
      { type: "h2", text: { en: "Learning, then consolidation", mn: "Суралцах, дараа нь бэхжүүлэх" } },
      {
        type: "p",
        text: {
          en: "Researchers describe memory in stages: encoding (taking information in), consolidation (stabilizing it) and retrieval (using it later). Reviews of the research show that sleep after learning supports consolidation of both facts and skills.",
          mn: "Судлаачид санах ойг үе шаттайгаар тайлбарладаг: кодлох (мэдээлэл хүлээн авах), бэхжүүлэх (тогтворжуулах), сэргээх (дараа ашиглах). Судалгааны тоймууд суралцсаны дараах нойр нь мэдлэг болон ур чадварын аль алиныг бэхжүүлэхийг дэмждэг болохыг харуулдаг.",
        },
      },
      { type: "h2", text: { en: "Sleep as the brain's cleaning cycle", mn: "Нойр — тархины цэвэрлэгээний мөчлөг" } },
      {
        type: "p",
        text: {
          en: "A 2013 study in mice found that the space between brain cells increases during sleep, allowing waste products to be cleared more efficiently than during wakefulness. Research in humans is ongoing, but it adds to the picture of sleep as an active, restorative process.",
          mn: "2013 онд хулгана дээр хийсэн судалгаагаар нойрны үед тархины эсүүдийн хоорондох зай нэмэгдэж, хаягдал бодис сэрүүн үеэс илүү үр дүнтэй цэвэрлэгддэг болохыг тогтоожээ. Хүн дээрх судалгаа үргэлжилж байгаа ч энэ нь нойрыг идэвхтэй, нөхөн сэргээх үйл явц гэж харах ойлголтыг нэмж байна.",
        },
      },
      { type: "h2", text: { en: "How much is enough?", mn: "Хэр их унтах хэрэгтэй вэ?" } },
      {
        type: "p",
        text: {
          en: "Expert consensus recommends at least 7 hours per night for adults. Teenagers generally need more — around 8 to 10 hours.",
          mn: "Мэргэжилтнүүдийн зөвшилцлөөр насанд хүрэгчид шөнөдөө дор хаяж 7 цаг унтахыг зөвлөдөг. Өсвөр насныханд ерөнхийдөө илүү буюу 8-10 цаг хэрэгтэй.",
        },
      },
      {
        type: "ul",
        items: [
          { en: "Study in spaced sessions instead of one long night.", mn: "Нэг урт шөнийн оронд хувааж хичээллээрэй." },
          { en: "Keep a consistent wake-up time.", mn: "Тогтмол сэрэх цагтай байгаарай." },
          { en: "Dim screens in the hour before bed.", mn: "Унтахаас нэг цагийн өмнө дэлгэцээ бүдгэрүүлээрэй." },
        ],
      },
      {
        type: "callout",
        text: {
          en: "If you regularly struggle to fall or stay asleep for weeks, talk to a doctor or sleep specialist.",
          mn: "Хэрэв та хэдэн долоо хоног тогтмол унтаж чадахгүй эсвэл сэрээд байвал эмч эсвэл нойрны мэргэжилтэнд хандаарай.",
        },
      },
    ],
  },
  {
    slug: "what-is-stress-doing-to-your-body",
    category: "psychology",
    topics: [
      { section: "psychology", slug: "stress" },
      { section: "wellness", slug: "stress-management" },
      { section: "wellness", slug: "hormones-emotions" },
    ],
    title: { en: "What stress is actually doing to your body", mn: "Стресс таны биед яг юу хийж байна вэ" },
    excerpt: {
      en: "The stress response evolved to help us survive short-term threats. Problems begin when it never switches off.",
      mn: "Стрессийн хариу урвал богино хугацааны аюулыг даван туулахад туслах зорилгоор хувьсан өөрчлөгдсөн. Асуудал нь хэзээ ч унтрахгүй үед эхэлдэг.",
    },
    cover: { from: "#101B2B", to: "#69D6B2", icon: "HeartPulse" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-11-18",
    readingMin: 5,
    featured: true,
    refs: ["mcewen1998", "sapolsky2004", "zaccaro2018"],
    body: [
      {
        type: "p",
        text: {
          en: "When you face a challenge — an exam, a conflict, a deadline — your body prepares for action. Heart rate rises, breathing speeds up and energy is mobilized.",
          mn: "Шалгалт, маргаан, хугацаа зэрэг сорилттой тулгарахад таны бие үйлдэлд бэлтгэдэг. Зүрхний цохилт нэмэгдэж, амьсгал түргэсч, эрчим хүч хөдөлдөг.",
        },
      },
      { type: "h2", text: { en: "Helpful in the short term", mn: "Богино хугацаанд тустай" } },
      {
        type: "p",
        text: {
          en: "Hormones such as adrenaline and cortisol help you respond. Neuroscientist Bruce McEwen described how these same mediators are protective in the short run but can become damaging when they are activated too often or for too long — a concept called allostatic load.",
          mn: "Адреналин, кортизол зэрэг даавар хариу үйлдэл үзүүлэхэд тусалдаг. Мэдрэл судлаач Брюс МакЮэн эдгээр зуучлагч бодисууд богино хугацаанд хамгаалдаг ч хэт олон удаа эсвэл хэт удаан идэвхжвэл хор хөнөөлтэй болж болохыг тайлбарласан — үүнийг аллостатик ачаалал гэдэг.",
        },
      },
      { type: "h2", text: { en: "Building recovery into your day", mn: "Өдөртөө сэргэлтийг оруулах" } },
      {
        type: "ul",
        items: [
          { en: "Slow breathing (around 6 breaths per minute) is associated with calmer physiological states.", mn: "Удаан амьсгал (минутад ойролцоогоор 6 удаа) физиологийн тайван төлөвтэй холбоотой." },
          { en: "Physical activity helps the body complete the stress cycle.", mn: "Биеийн хөдөлгөөн стрессийн мөчлөгийг дуусгахад тусалдаг." },
          { en: "Talking to someone you trust reduces the sense of threat.", mn: "Итгэдэг хүнтэйгээ ярих нь аюулын мэдрэмжийг бууруулдаг." },
        ],
      },
      {
        type: "callout",
        text: {
          en: "Stress that affects your sleep, appetite or daily functioning for weeks is a good reason to talk with a professional.",
          mn: "Хэдэн долоо хоног нойр, хоолны дуршил, өдөр тутмын үйл ажиллагаанд нөлөөлж буй стресс бол мэргэжилтэнтэй ярилцах сайн шалтгаан.",
        },
      },
    ],
  },
  {
    slug: "study-smarter-spacing-and-retrieval",
    category: "growth",
    topics: [
      { section: "brain-science", slug: "memory" },
      { section: "growth", slug: "productivity" },
      { section: "brain-science", slug: "cognitive-performance" },
    ],
    title: { en: "Study smarter: spacing and retrieval practice", mn: "Ухаалгаар суралцах: хуваах ба сэргээх дасгал" },
    excerpt: {
      en: "Two of the most robust findings in learning science — and how to use them this week.",
      mn: "Суралцахуйн шинжлэх ухааны хамгийн бат нотлогдсон хоёр олдвор ба тэдгээрийг энэ долоо хоногт хэрхэн ашиглах вэ.",
    },
    cover: { from: "#17283B", to: "#69D6B2", icon: "BookOpen" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-11-10",
    readingMin: 5,
    featured: true,
    refs: ["cepeda2006", "roediger2006", "cowan2001"],
    body: [
      {
        type: "p",
        text: {
          en: "Re-reading notes and highlighting feel productive because the material starts to look familiar. But familiarity is not the same as being able to recall something on an exam.",
          mn: "Тэмдэглэлээ дахин унших, тодруулах нь материал танил болж эхэлдэг учраас бүтээмжтэй санагддаг. Гэвч танил болох нь шалгалтан дээр санаж чадахтай ижил биш.",
        },
      },
      { type: "h2", text: { en: "Spacing", mn: "Хувааж давтах" } },
      {
        type: "p",
        text: {
          en: "A large review of hundreds of experiments found that spreading study sessions over time leads to better long-term retention than massing them together.",
          mn: "Олон зуун туршилтын томоохон тоймоор хичээлээ цаг хугацаанд хувааж давтах нь нэг дор шахаж хийхээс илүү урт хугацааны санах ойг сайжруулдаг болохыг тогтоосон.",
        },
      },
      { type: "h2", text: { en: "Retrieval practice", mn: "Сэргээх дасгал" } },
      {
        type: "p",
        text: {
          en: "In a classic experiment, students who practiced recalling a text remembered more a week later than students who re-studied it — even though the re-studiers felt more confident.",
          mn: "Сонгодог туршилтад бичвэрийг санаж сэргээх дасгал хийсэн оюутнууд дахин уншсан оюутнуудаас долоо хоногийн дараа илүү ихийг санасан — хэдийгээр дахин уншсан нь илүү итгэлтэй байсан ч.",
        },
      },
      {
        type: "ul",
        items: [
          { en: "Close the book and write what you remember.", mn: "Номоо хаагаад санаж байгаагаа бич." },
          { en: "Make flashcards and review them over several days.", mn: "Карт хийж хэд хэдэн өдрийн турш давт." },
          { en: "Explain the topic out loud as if teaching a friend.", mn: "Найздаа заах мэт сэдвээ чангаар тайлбарла." },
        ],
      },
    ],
  },
  {
    slug: "understanding-anxiety",
    category: "psychology",
    topics: [
      { section: "psychology", slug: "anxiety" },
      { section: "psychology", slug: "panic-attacks" },
      { section: "psychology", slug: "cbt" },
    ],
    title: { en: "Understanding anxiety: when worry becomes too much", mn: "Түгшүүрийг ойлгох нь: санаа зоволт хэтрэх үед" },
    excerpt: {
      en: "Everyone feels anxious sometimes. Here's how to tell everyday worry from something that deserves professional support.",
      mn: "Хүн бүр заримдаа түгшдэг. Өдөр тутмын санаа зоволтыг мэргэжлийн дэмжлэг шаардах зүйлээс хэрхэн ялгах вэ.",
    },
    cover: { from: "#101B2B", to: "#40C9E8", icon: "Wind" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-11-03",
    readingMin: 6,
    refs: ["whoAnxiety", "nimhAnxiety", "hofmann2012", "clark1986"],
    body: [
      {
        type: "p",
        text: {
          en: "Anxiety is a natural response that helps us prepare for uncertain situations. It becomes a problem when it is intense, lasts a long time and gets in the way of school, work or relationships.",
          mn: "Түгшүүр бол тодорхойгүй нөхцөлд бэлтгэхэд тусалдаг байгалийн хариу урвал. Хүчтэй, удаан үргэлжилж, сургууль, ажил, харилцаанд саад болох үед асуудал болдог.",
        },
      },
      { type: "h2", text: { en: "Common signs", mn: "Түгээмэл шинж" } },
      {
        type: "ul",
        items: [
          { en: "Worry that is hard to control", mn: "Хянахад хэцүү санаа зоволт" },
          { en: "Restlessness, muscle tension or trouble sleeping", mn: "Тайван бус байх, булчин чангарах, нойр хямрах" },
          { en: "Avoiding situations because of fear", mn: "Айдсаас болж нөхцөл байдлаас зайлсхийх" },
        ],
      },
      {
        type: "p",
        text: {
          en: "Only a qualified professional can determine whether these experiences are part of an anxiety disorder. Self-assessments like the GAD-7 can help start a conversation but are not a diagnosis.",
          mn: "Эдгээр туршлага түгшүүрийн эмгэгийн нэг хэсэг эсэхийг зөвхөн мэргэшсэн мэргэжилтэн тодорхойлно. GAD-7 зэрэг өөрийн үнэлгээ яриа эхлүүлэхэд тусалж болох ч онош биш.",
        },
      },
      { type: "h2", text: { en: "Treatment works", mn: "Эмчилгээ үр дүнтэй" } },
      {
        type: "p",
        text: {
          en: "Cognitive behavioral therapy has substantial evidence for anxiety. It helps people test anxious predictions and gradually face feared situations.",
          mn: "Танин мэдэхүй-зан үйлийн эмчилгээ түгшүүрт томоохон нотолгоотой. Энэ нь түгшүүртэй таамаглалаа шалгаж, айдаг нөхцөлтэйгөө аажмаар нүүр тулахад тусалдаг.",
        },
      },
    ],
  },
  {
    slug: "the-teenage-brain",
    category: "neuroscience",
    topics: [
      { section: "brain-science", slug: "brain-development" },
      { section: "psychology", slug: "child-psychology" },
    ],
    title: { en: "The teenage brain is still under construction", mn: "Өсвөр насны тархи хөгжлийн шатандаа" },
    excerpt: {
      en: "Brain imaging shows the cortex continues to mature into the twenties — with important implications for young people.",
      mn: "Тархины дүрслэл холтос хорин нас хүртэл төлөвшсөөр байдгийг харуулдаг — энэ нь залуучуудад чухал ач холбогдолтой.",
    },
    cover: { from: "#17283B", to: "#40C9E8", icon: "Brain" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-10-27",
    readingMin: 4,
    featured: true,
    refs: ["gogtay2004", "whoAdolescent"],
    body: [
      {
        type: "p",
        text: {
          en: "A landmark study scanned young people repeatedly from childhood into early adulthood. It found that gray matter matures in a back-to-front pattern, with regions involved in higher-order control maturing later.",
          mn: "Нэгэн чухал судалгаагаар залуусын тархийг бага наснаас эхлэн залуу нас хүртэл давтан дүрсжүүлжээ. Саарал бодис арын хэсгээс урд руу чиглэн төлөвшиж, дээд түвшний хяналтын хэсгүүд хожуу төлөвшдөг болохыг тогтоосон.",
        },
      },
      { type: "h2", text: { en: "Why it matters", mn: "Яагаад чухал вэ" } },
      {
        type: "p",
        text: {
          en: "Adolescence is a period of great learning and flexibility. It is also when many mental health conditions first appear, which is why early support and healthy routines are so valuable.",
          mn: "Өсвөр нас бол асар их суралцах, уян хатан үе. Мөн олон сэтгэцийн эрүүл мэндийн асуудал анх илэрдэг үе тул эрт дэмжлэг, эрүүл дэглэм маш үнэ цэнэтэй.",
        },
      },
    ],
  },
  {
    slug: "how-habits-form",
    category: "growth",
    topics: [
      { section: "growth", slug: "habits" },
      { section: "growth", slug: "discipline" },
      { section: "growth", slug: "goal-setting" },
    ],
    title: { en: "How long does it really take to form a habit?", mn: "Дадал тогтооход үнэндээ хэр удаан хугацаа шаардагддаг вэ?" },
    excerpt: {
      en: "Forget the \"21 days\" myth. Here's what a real-world study found.",
      mn: "«21 хоног» гэх домгийг март. Бодит амьдралын судалгаа юу олсныг үзье.",
    },
    cover: { from: "#101B2B", to: "#69D6B2", icon: "Target" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-10-20",
    readingMin: 4,
    refs: ["lally2010", "gollwitzer1999"],
    body: [
      {
        type: "p",
        text: {
          en: "In a study of 96 volunteers who chose a new daily behavior, the time to reach automaticity ranged from 18 to 254 days, with a median of 66 days.",
          mn: "Шинэ өдөр тутмын зан үйл сонгосон 96 сайн дурынхны судалгаанд автомат болох хугацаа 18-254 хоног, медиан нь 66 хоног байжээ.",
        },
      },
      { type: "h2", text: { en: "What helps", mn: "Юу тусалдаг вэ" } },
      {
        type: "ul",
        items: [
          { en: "Repeat the behavior in the same context each day.", mn: "Зан үйлээ өдөр бүр ижил нөхцөлд давт." },
          { en: "Use an if–then plan linked to an existing routine.", mn: "Одоо байгаа дэглэмтэй холбосон «хэрэв–тэгвэл» төлөвлөгөө ашигла." },
          { en: "Don't give up after a missed day — it did not significantly affect the process.", mn: "Нэг өдөр алгассаны дараа бүү бууж өг — энэ нь үйл явцад төдийлөн нөлөөлөөгүй." },
        ],
      },
    ],
  },
  {
    slug: "move-your-body-help-your-brain",
    category: "brain-health",
    topics: [
      { section: "wellness", slug: "exercise" },
      { section: "brain-science", slug: "brain-health" },
    ],
    title: { en: "Move your body, help your brain", mn: "Биеэ хөдөлгөж, тархидаа тусал" },
    excerpt: {
      en: "What the WHO recommends, and what research shows about exercise and the hippocampus.",
      mn: "ДЭМБ юу зөвлөдөг, дасгал ба гиппокампын талаар судалгаа юу харуулдаг вэ.",
    },
    cover: { from: "#17283B", to: "#69D6B2", icon: "Activity" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-10-12",
    readingMin: 4,
    refs: ["bull2020", "erickson2011"],
    body: [
      {
        type: "p",
        text: {
          en: "WHO's 2020 guidelines recommend that adults do 150–300 minutes of moderate-intensity aerobic activity per week, and that children and adolescents average 60 minutes per day.",
          mn: "ДЭМБ-ын 2020 оны удирдамжаар насанд хүрэгчид долоо хоногт 150–300 минут дунд эрчимтэй аэробик хөдөлгөөн хийх, хүүхэд, өсвөр насныхан өдөрт дунджаар 60 минут хөдлөхийг зөвлөдөг.",
        },
      },
      {
        type: "p",
        text: {
          en: "In a randomized trial with older adults, a year of aerobic exercise increased hippocampal volume by about 2%, while the stretching control group showed a decline.",
          mn: "Ахмад настнуудтай хийсэн санамсаргүй туршилтад нэг жилийн аэробик дасгал гиппокампын эзлэхүүнийг ойролцоогоор 2%-иар нэмэгдүүлсэн бол сунгалтын хяналтын бүлэгт бууралт ажиглагдсан.",
        },
      },
    ],
  },
  {
    slug: "breathing-to-calm-down",
    category: "wellness",
    topics: [
      { section: "wellness", slug: "stress-management" },
      { section: "psychology", slug: "mindfulness" },
    ],
    title: { en: "Breathing to calm down: what the evidence says", mn: "Тайвшрахын тулд амьсгалах нь: нотолгоо юу хэлдэг вэ" },
    excerpt: {
      en: "Slow breathing is one of the simplest tools for stress — here's what studies have found.",
      mn: "Удаан амьсгал бол стрессийн хамгийн энгийн хэрэгслүүдийн нэг — судалгаа юу олсныг үзье.",
    },
    cover: { from: "#101B2B", to: "#40C9E8", icon: "Wind" },
    author: editorial,
    reviewer: null,
    publishedAt: "2026-10-05",
    readingMin: 3,
    refs: ["zaccaro2018", "ma2017"],
    body: [
      {
        type: "p",
        text: {
          en: "A systematic review of slow-breathing techniques reported associations with increased heart-rate variability and feelings of relaxation and comfort. A small trial of diaphragmatic breathing training also reported improvements in attention and reduced stress markers.",
          mn: "Удаан амьсгалын аргуудын системтэй тоймд зүрхний цохилтын хэлбэлзэл нэмэгдэх, тайвшрах мэдрэмжтэй холбоотой болохыг тэмдэглэсэн. Диафрагмын амьсгалын сургалтын жижиг туршилт мөн анхаарал сайжирч, стрессийн үзүүлэлт буурсныг мэдээлсэн.",
        },
      },
      {
        type: "callout",
        text: {
          en: "Try it in the Meditation section: choose a pattern and follow the guide for 2–3 minutes.",
          mn: "Бясалгалын хэсэгт туршаарай: хэв маяг сонгоод 2-3 минут зааврыг дагаарай.",
        },
      },
    ],
  },
];

/** Landmark studies, summarized. Each links to the original paper via DOI. */
export type Research = { id: string; title: L; finding: L; ref: string; year: number; field: L };

export const research: Research[] = [
  {
    id: "sleep-clearance",
    year: 2013,
    ref: "xie2013",
    field: { en: "Neuroscience", mn: "Мэдрэл судлал" },
    title: { en: "Sleep drives waste clearance from the brain", mn: "Нойр тархинаас хаягдал цэвэрлэлтийг идэвхжүүлдэг" },
    finding: {
      en: "In mice, the interstitial space increased by about 60% during sleep, boosting clearance of metabolic waste.",
      mn: "Хулганад нойрны үед эс хоорондын зай ойролцоогоор 60%-иар нэмэгдэж, бодисын солилцооны хаягдлын цэвэрлэгээг сайжруулсан.",
    },
  },
  {
    id: "exercise-hippocampus",
    year: 2011,
    ref: "erickson2011",
    field: { en: "Brain health", mn: "Тархины эрүүл мэнд" },
    title: { en: "Exercise increases hippocampal size", mn: "Дасгал гиппокампын хэмжээг нэмэгдүүлдэг" },
    finding: {
      en: "One year of aerobic exercise increased hippocampal volume by ~2% in older adults and improved spatial memory.",
      mn: "Нэг жилийн аэробик дасгал ахмад настнуудын гиппокампын эзлэхүүнийг ~2%-иар нэмэгдүүлж, орон зайн санах ойг сайжруулсан.",
    },
  },
  {
    id: "wandering-mind",
    year: 2010,
    ref: "killingsworth2010",
    field: { en: "Psychology", mn: "Сэтгэл судлал" },
    title: { en: "A wandering mind is an unhappy mind", mn: "Сарнисан оюун — аз жаргалгүй оюун" },
    finding: {
      en: "Using smartphone sampling, people's minds wandered in about 47% of moments, and they were less happy when it did.",
      mn: "Ухаалаг утсаар түүвэрлэхэд хүмүүсийн бодол ойролцоогоор 47% тохиолдолд сарниж, тэр үедээ аз жаргал багатай байсан.",
    },
  },
  {
    id: "habit-66",
    year: 2010,
    ref: "lally2010",
    field: { en: "Behavior", mn: "Зан үйл" },
    title: { en: "Habits take a median of 66 days", mn: "Дадал тогтооход медиан 66 хоног" },
    finding: {
      en: "Time to automaticity varied widely (18–254 days); missing a single day did not derail the process.",
      mn: "Автомат болох хугацаа ихээхэн ялгаатай (18–254 хоног); нэг өдөр алгасах нь үйл явцыг тасалдуулаагүй.",
    },
  },
  {
    id: "smiles",
    year: 2017,
    ref: "jacka2017",
    field: { en: "Nutrition", mn: "Хооллолт" },
    title: { en: "Diet improvement and depression (SMILES trial)", mn: "Хоол хүнсний сайжруулалт ба сэтгэл гутрал (SMILES)" },
    finding: {
      en: "In a 12-week trial, adults with depression who received dietary support improved more than a social-support control group. Larger trials are needed.",
      mn: "12 долоо хоногийн туршилтад хоолны дэмжлэг авсан сэтгэл гутралтай насанд хүрэгчид нийгмийн дэмжлэгийн хяналтын бүлгээс илүү сайжирсан. Илүү том судалгаа шаардлагатай.",
    },
  },
  {
    id: "retrieval",
    year: 2006,
    ref: "roediger2006",
    field: { en: "Learning", mn: "Суралцахуй" },
    title: { en: "Testing beats re-reading", mn: "Өөрийгөө шалгах нь дахин уншихаас илүү" },
    finding: {
      en: "Students who practiced recall remembered more after one week than those who re-studied the same text.",
      mn: "Сэргээх дасгал хийсэн оюутнууд ижил бичвэрийг дахин уншсан оюутнуудаас долоо хоногийн дараа илүү ихийг санасан.",
    },
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}

export function articlesForTopic(section: SectionKey, slug: string) {
  return articles.filter((a) => a.topics.some((t) => t.section === section && t.slug === slug));
}

export function relatedArticles(a: Article, n = 3) {
  const scored = articles
    .filter((x) => x.slug !== a.slug)
    .map((x) => ({ x, s: x.topics.filter((t) => a.topics.some((u) => u.slug === t.slug)).length + (x.category === a.category ? 1 : 0) }))
    .sort((p, q) => q.s - p.s);
  return scored.slice(0, n).map((p) => p.x);
}
