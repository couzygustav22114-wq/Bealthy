import type { L } from "@/lib/i18n/config";

export type FaqGroup = "general" | "tests" | "specialists" | "services" | "account";
export type FaqItem = { id: string; group: FaqGroup; q: L; a: L; links?: { path: string; label: L }[] };

export const faqGroups: Record<FaqGroup, L> = {
  general: { en: "About BEALTHY", mn: "BEALTHY-ийн тухай" },
  tests: { en: "Tests and results", mn: "Тест ба үр дүн" },
  specialists: { en: "Specialists and booking", mn: "Мэргэжилтэн ба цаг захиалга" },
  services: { en: "AI assistant and tools", mn: "AI туслах ба хэрэгслүүд" },
  account: { en: "Account and privacy", mn: "Бүртгэл ба нууцлал" },
};

export const faqs: FaqItem[] = [
  {
    id: "what-is",
    group: "general",
    q: { en: "What is BEALTHY?", mn: "BEALTHY гэж юу вэ?" },
    a: {
      en: "BEALTHY is an educational platform about the brain, psychology, personal growth and health, in Mongolian and English. It brings together articles, self-reflection tests, wellbeing tools and a directory of specialists you can book.",
      mn: "BEALTHY бол тархи, сэтгэл судлал, хувь хүний хөгжил, эрүүл мэндийн талаарх монгол, англи хэл дээрх боловсролын платформ юм. Нийтлэл, өөрийгөө таних тест, сайн сайхан байдлын хэрэгслүүд болон цаг захиалж болох мэргэжилтнүүдийн жагсаалтыг нэг дор нэгтгэдэг.",
    },
  },
  {
    id: "medical",
    group: "general",
    q: { en: "Is BEALTHY a medical service?", mn: "BEALTHY эмнэлгийн үйлчилгээ мөн үү?" },
    a: {
      en: "No. BEALTHY provides general education and does not diagnose or treat any condition. For health concerns, talk to a qualified professional. In an emergency in Mongolia, call 103.",
      mn: "Үгүй. BEALTHY ерөнхий мэдлэг олгодог бөгөөд ямар нэг өвчнийг оношлох, эмчлэхгүй. Эрүүл мэндийн асуудлаар мэргэшсэн мэргэжилтэнд хандаарай. Монголд яаралтай үед 103 руу залгана уу.",
    },
    links: [{ path: "/legal/disclaimer", label: { en: "Medical disclaimer", mn: "Эрүүл мэндийн мэдэгдэл" } }],
  },
  {
    id: "sources",
    group: "general",
    q: { en: "Where does the content come from?", mn: "Контент хаанаас гаралтай вэ?" },
    a: {
      en: "Articles are written from published research and standard textbooks, and each one lists its references. Content is only marked as professionally reviewed after a qualified reviewer has checked it.",
      mn: "Нийтлэлүүдийг хэвлэгдсэн судалгаа, стандарт сурах бичигт үндэслэн бичдэг бөгөөд тус бүр эх сурвалжаа жагсаадаг. Мэргэшсэн хянагч шалгасны дараа л контентыг «мэргэжилтэн хянасан» гэж тэмдэглэнэ.",
    },
    links: [{ path: "/about", label: { en: "Our standards", mn: "Бидний стандарт" } }],
  },
  {
    id: "languages",
    group: "general",
    q: { en: "Which languages are available?", mn: "Ямар хэл дээр ашиглах боломжтой вэ?" },
    a: {
      en: "Mongolian and English. Use the MN / EN switch at the top of every page; you stay on the same page.",
      mn: "Монгол, англи хэл. Хуудас бүрийн дээд хэсэгт байрлах MN / EN товчоор сольно; та тухайн хуудсандаа үлдэнэ.",
    },
  },
  {
    id: "diagnosis",
    group: "tests",
    q: { en: "Is a test result a diagnosis?", mn: "Тестийн үр дүн онош мөн үү?" },
    a: {
      en: "No. Online questionnaires are for screening and self-reflection only. A result can be a useful starting point for a conversation with a professional, who can make a proper assessment.",
      mn: "Үгүй. Онлайн асуумж зөвхөн анхан шатны үнэлгээ, өөрийгөө эргэцүүлэхэд зориулагдсан. Үр дүн нь мэргэжилтэнтэй ярилцах сайн эхлэл болж болох бөгөөд жинхэнэ үнэлгээг мэргэжилтэн хийнэ.",
    },
    links: [{ path: "/tests", label: { en: "Tests", mn: "Тестүүд" } }],
  },
  {
    id: "results-private",
    group: "tests",
    q: { en: "Who can see my test results and mood journal?", mn: "Миний тестийн үр дүн, сэтгэл санааны тэмдэглэлийг хэн харах вэ?" },
    a: {
      en: "Only you. They are linked to your account and are never shown to other users. You can export or delete them at any time in Dashboard → Privacy settings.",
      mn: "Зөвхөн та. Эдгээр нь таны бүртгэлтэй холбогдсон бөгөөд бусад хэрэглэгчид хэзээ ч харагдахгүй. Хяналтын самбар → Нууцлалын тохиргоо хэсгээс хүссэн үедээ татаж авах эсвэл устгах боломжтой.",
    },
  },
  {
    id: "verified",
    group: "specialists",
    q: { en: "Are the specialists verified?", mn: "Мэргэжилтнүүд баталгаажсан уу?" },
    a: {
      en: "Specialists submit their license and diploma, and the BEALTHY team checks them before a profile is marked as verified. Profiles labeled “Demo profile” are examples, not real people.",
      mn: "Мэргэжилтнүүд тусгай зөвшөөрөл, дипломоо илгээдэг бөгөөд BEALTHY-ийн баг шалгасны дараа профайлыг «баталгаажсан» гэж тэмдэглэнэ. «Туршилтын профайл» гэсэн шошготой профайлууд нь жинхэнэ хүн биш, жишээ юм.",
    },
    links: [{ path: "/specialists", label: { en: "Find a specialist", mn: "Мэргэжилтэн хайх" } }],
  },
  {
    id: "booking",
    group: "specialists",
    q: { en: "How does booking and payment work?", mn: "Цаг захиалга, төлбөр хэрхэн хийгддэг вэ?" },
    a: {
      en: "Choose a specialist, a consultation type and a free time slot, then confirm your details. Payments are taken only through a connected payment provider; BEALTHY never asks for card details by email or chat.",
      mn: "Мэргэжилтэн, зөвлөгөөний төрөл, сул цагаа сонгоод мэдээллээ баталгаажуулна. Төлбөрийг зөвхөн холбогдсон төлбөрийн үйлчилгээгээр авна; BEALTHY хэзээ ч картын мэдээллийг имэйл, чатаар асуухгүй.",
    },
    links: [{ path: "/booking", label: { en: "Book a session", mn: "Цаг захиалах" } }],
  },
  {
    id: "join",
    group: "specialists",
    q: { en: "I'm a professional. How can I join?", mn: "Би мэргэжилтэн. Хэрхэн нэгдэх вэ?" },
    a: {
      en: "Fill in the application with your profession, license number and documents. We review every application and contact you by email.",
      mn: "Мэргэжил, тусгай зөвшөөрлийн дугаар, баримт бичгээ оруулж өргөдөл бөглөнө үү. Өргөдөл бүрийг хянаж, имэйлээр холбогдоно.",
    },
    links: [{ path: "/become-specialist", label: { en: "Become a specialist", mn: "Мэргэжилтэн болох" } }],
  },
  {
    id: "assistant",
    group: "services",
    q: { en: "What can the AI assistant do?", mn: "AI туслах юу хийж чадах вэ?" },
    a: {
      en: "It answers general questions using BEALTHY's articles and shows its sources. It is not a person or a clinician, cannot diagnose, and shows emergency contacts if a message suggests someone may be in danger. Conversations are not saved.",
      mn: "BEALTHY-ийн нийтлэлүүдэд тулгуурлан ерөнхий асуултад хариулж, эх сурвалжаа харуулдаг. Хүн ч биш, эмч ч биш тул онош тавихгүй; хэн нэгэн аюулд байж болзошгүй мессеж ирвэл яаралтай тусламжийн утсыг харуулна. Харилцан яриа хадгалагдахгүй.",
    },
    links: [{ path: "/services/assistant", label: { en: "AI assistant", mn: "AI туслах" } }],
  },
  {
    id: "brain-games",
    group: "services",
    q: { en: "Will brain training make me smarter?", mn: "Тархины дасгал намайг илүү ухаантай болгох уу?" },
    a: {
      en: "Practice reliably improves the games you practice. Evidence that it improves everyday thinking or intelligence in general is limited, so treat the games as enjoyable mental exercise rather than a treatment.",
      mn: "Дасгал хийснээр тухайн тоглоомын гүйцэтгэл тогтвортой сайжирдаг. Харин өдөр тутмын сэтгэлгээ, оюун ухааныг ерөнхийд нь сайжруулдаг гэх нотолгоо хязгаарлагдмал тул тоглоомуудыг эмчилгээ бус, сонирхолтой оюуны дасгал гэж хүлээн авна уу.",
    },
    links: [{ path: "/services/brain-training", label: { en: "Brain training", mn: "Тархины дасгал" } }],
  },
  {
    id: "minors",
    group: "account",
    q: { en: "Can people under 16 use BEALTHY?", mn: "16-аас доош насны хүмүүс ашиглаж болох уу?" },
    a: {
      en: "Yes, with a parent's or guardian's consent, which is confirmed during registration. Some content is written for adults, and children's questions are best discussed with a trusted adult. Mongolia's Child Helpline is 108.",
      mn: "Тийм, эцэг эх эсвэл асран хамгаалагчийн зөвшөөрөлтэйгөөр ашиглана; үүнийг бүртгүүлэх үед баталгаажуулна. Зарим контент насанд хүрэгчдэд зориулагдсан тул хүүхдийн асуултыг итгэлтэй насанд хүрэгчтэй ярилцах нь зүйтэй. Монголын Хүүхдийн тусламжийн утас 108.",
    },
  },
  {
    id: "delete",
    group: "account",
    q: { en: "How do I download or delete my data?", mn: "Өгөгдлөө хэрхэн татаж авах эсвэл устгах вэ?" },
    a: {
      en: "Open Dashboard → Privacy settings. “Export my data” downloads a copy, and “Delete all my data” removes it. You can also send a privacy request through the contact form.",
      mn: "Хяналтын самбар → Нууцлалын тохиргоо хэсгийг нээнэ үү. «Өгөгдлөө татах» нь хуулбарыг татаж, «Бүх өгөгдлөө устгах» нь устгана. Мөн холбоо барих маягтаар нууцлалын хүсэлт илгээж болно.",
    },
    links: [
      { path: "/dashboard/privacy", label: { en: "Privacy settings", mn: "Нууцлалын тохиргоо" } },
      { path: "/contact", label: { en: "Contact", mn: "Холбоо барих" } },
    ],
  },
  {
    id: "crisis",
    group: "account",
    q: { en: "What should I do if I'm in crisis?", mn: "Хямралд орсон үед юу хийх вэ?" },
    a: {
      en: "If you or someone else is in immediate danger, call 103 now or go to the nearest emergency department. For children and young people, the Child Helpline is 108. You don't have to go through this alone.",
      mn: "Хэрэв та эсвэл өөр хэн нэгэн яг одоо аюулд байгаа бол 103 руу залгах эсвэл хамгийн ойрын яаралтай тусламжийн тасагт очно уу. Хүүхэд, залуучуудад зориулсан тусламжийн утас 108. Та ганцаараа биш.",
    },
  },
];
