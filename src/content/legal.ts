import type { L } from "@/lib/i18n/config";

/**
 * Legal pages. These are DRAFT TEMPLATES written for an educational wellbeing platform.
 * They must be reviewed and completed by a qualified lawyer in Mongolia before launch
 * (operator's legal name, registration number, address and data-protection contact are left as placeholders).
 */
export type LegalDocKey = "privacy" | "terms" | "disclaimer";
export type LegalSection = { id: string; h: L; p: L[] };
export type LegalDoc = { key: LegalDocKey; title: L; intro: L; updated: string; sections: LegalSection[] };

export const PERSONAL_DATA_LAW_URL = "https://legalinfo.mn/en/edtl/16532053734461";

export const legalDocs: Record<LegalDocKey, LegalDoc> = {
  privacy: {
    key: "privacy",
    title: { en: "Privacy Policy", mn: "Нууцлалын бодлого" },
    intro: {
      en: "This policy explains what personal data BEALTHY collects, why, and the choices you have. Psychological information is sensitive, so we collect as little as possible and keep it private to you.",
      mn: "Энэхүү бодлого нь BEALTHY ямар хувийн мэдээлэл цуглуулдаг, яагаад, мөн танд ямар сонголт байгааг тайлбарлана. Сэтгэл зүйн мэдээлэл эмзэг тул бид аль болох бага мэдээлэл цуглуулж, зөвхөн танд хадгална.",
    },
    updated: "2026-12-08",
    sections: [
      {
        id: "controller",
        h: { en: "Who is responsible", mn: "Хариуцагч" },
        p: [
          {
            en: "BEALTHY is operated by [operator's legal name, registration number and address]. Questions about your data can be sent through the contact form, choosing “Privacy request”.",
            mn: "BEALTHY-г [үйл ажиллагаа эрхлэгчийн хуулийн нэр, улсын бүртгэлийн дугаар, хаяг] эрхэлдэг. Өгөгдлийн талаарх асуултаа холбоо барих маягтаас «Нууцлалын хүсэлт»-ийг сонгон илгээнэ үү.",
          },
        ],
      },
      {
        id: "collect",
        h: { en: "What we collect", mn: "Бид юу цуглуулдаг вэ" },
        p: [
          {
            en: "Account data: name, email address, birth year and, for users under 16, confirmation of guardian consent.",
            mn: "Бүртгэлийн мэдээлэл: нэр, имэйл хаяг, төрсөн он, мөн 16-аас доош насны хэрэглэгчийн хувьд асран хамгаалагчийн зөвшөөрлийн баталгаа.",
          },
          {
            en: "Wellbeing data you choose to enter: test answers and results, mood entries and notes, saved articles, training scores and course progress.",
            mn: "Таны өөрөө оруулах сайн сайхан байдлын мэдээлэл: тестийн хариулт ба үр дүн, сэтгэл санааны тэмдэглэл, хадгалсан нийтлэл, дасгалын оноо, сургалтын явц.",
          },
          {
            en: "Booking data: the specialist, time, consultation type and the contact details you give for the appointment. Specialists applying to join also provide professional documents.",
            mn: "Цаг захиалгын мэдээлэл: мэргэжилтэн, цаг, зөвлөгөөний төрөл, уулзалтад зориулж өгсөн холбоо барих мэдээлэл. Нэгдэх хүсэлт гаргасан мэргэжилтнүүд мэргэжлийн баримт бичгээ мөн ирүүлнэ.",
          },
          {
            en: "AI assistant messages are processed to generate an answer and are not stored in your account.",
            mn: "AI туслахад бичсэн мессежийг хариулт үүсгэхэд боловсруулдаг бөгөөд таны бүртгэлд хадгалахгүй.",
          },
        ],
      },
      {
        id: "use",
        h: { en: "How we use it", mn: "Хэрхэн ашигладаг вэ" },
        p: [
          {
            en: "To provide the features you use, keep your account secure, arrange bookings with specialists, respond to your requests and improve the platform using aggregated, non-identifying statistics.",
            mn: "Таны ашиглаж буй үйлчилгээг үзүүлэх, бүртгэлийг тань хамгаалах, мэргэжилтэнтэй цаг товлох, хүсэлтэд тань хариулах, мөн хувь хүнийг тодорхойлохгүй нэгтгэсэн статистикаар платформоо сайжруулахад ашиглана.",
          },
          {
            en: "We do not use your wellbeing data for advertising, and we do not sell personal data.",
            mn: "Бид таны сайн сайхан байдлын мэдээллийг зар сурталчилгаанд ашиглахгүй, хувийн мэдээллийг худалдахгүй.",
          },
        ],
      },
      {
        id: "sharing",
        h: { en: "Who we share it with", mn: "Хэнтэй хуваалцдаг вэ" },
        p: [
          {
            en: "With the specialist you book, only the details needed for that appointment. With service providers that host the platform, send email or process payments, under contracts that limit their use of the data. With authorities only where the law requires it.",
            mn: "Таны захиалсан мэргэжилтэнд зөвхөн тухайн уулзалтад шаардлагатай мэдээллийг. Платформыг байршуулах, имэйл илгээх, төлбөр боловсруулах үйлчилгээ үзүүлэгчдэд өгөгдлийн хэрэглээг хязгаарласан гэрээний дагуу. Төрийн байгууллагад зөвхөн хуульд заасан тохиолдолд.",
          },
        ],
      },
      {
        id: "rights",
        h: { en: "Your rights", mn: "Таны эрх" },
        p: [
          {
            en: "Under Mongolia's Law on Personal Data Protection (in force since 1 May 2022) you may ask to access, correct or delete your data and withdraw consent. You can export or delete your data yourself in Dashboard → Privacy settings.",
            mn: "Монгол Улсын Хүний хувийн мэдээлэл хамгаалах тухай хуулийн (2022 оны 5-р сарын 1-нээс мөрдөгдөж буй) дагуу та өгөгдөлтэйгөө танилцах, засах, устгуулах, зөвшөөрлөө цуцлах хүсэлт гаргаж болно. Хяналтын самбар → Нууцлалын тохиргоо хэсгээс өгөгдлөө өөрөө татаж авах эсвэл устгах боломжтой.",
          },
        ],
      },
      {
        id: "retention",
        h: { en: "Retention and security", mn: "Хадгалалт ба аюулгүй байдал" },
        p: [
          {
            en: "Wellbeing data is kept until you delete it or close your account. Access is restricted so that only you can read your private records. Data is encrypted in transit.",
            mn: "Сайн сайхан байдлын мэдээллийг та устгах эсвэл бүртгэлээ хаах хүртэл хадгална. Хувийн бичлэгээ зөвхөн та унших боломжтойгоор хандалтыг хязгаарласан. Өгөгдлийг дамжуулах үед шифрлэдэг.",
          },
        ],
      },
      {
        id: "children",
        h: { en: "Children", mn: "Хүүхэд" },
        p: [
          {
            en: "Users under 16 need a parent's or guardian's consent. If you believe a child has registered without it, contact us and we will remove the account.",
            mn: "16-аас доош насны хэрэглэгчид эцэг эх эсвэл асран хамгаалагчийн зөвшөөрөл шаардлагатай. Хүүхэд зөвшөөрөлгүй бүртгүүлсэн гэж үзвэл бидэнтэй холбогдоно уу, бид бүртгэлийг устгана.",
          },
        ],
      },
      {
        id: "changes",
        h: { en: "Changes", mn: "Өөрчлөлт" },
        p: [
          {
            en: "We will update the date at the top when this policy changes and tell registered users about significant changes.",
            mn: "Бодлого өөрчлөгдөх үед дээд талын огноог шинэчилж, томоохон өөрчлөлтийн талаар бүртгэлтэй хэрэглэгчдэд мэдэгдэнэ.",
          },
        ],
      },
    ],
  },
  terms: {
    key: "terms",
    title: { en: "Terms of Service", mn: "Үйлчилгээний нөхцөл" },
    intro: {
      en: "These terms apply when you use BEALTHY. By creating an account or using the platform you agree to them.",
      mn: "Эдгээр нөхцөл нь BEALTHY-г ашиглах үед хамаарна. Бүртгэл үүсгэх эсвэл платформыг ашигласнаар та нөхцөлийг зөвшөөрч байна.",
    },
    updated: "2026-12-08",
    sections: [
      {
        id: "service",
        h: { en: "The service", mn: "Үйлчилгээ" },
        p: [
          {
            en: "BEALTHY offers educational content, self-reflection tools and a way to book independent specialists. It is not a medical service and does not replace professional diagnosis or treatment.",
            mn: "BEALTHY нь боловсролын контент, өөрийгөө эргэцүүлэх хэрэгсэл, бие даасан мэргэжилтэнтэй цаг товлох боломжийг санал болгодог. Энэ нь эмнэлгийн үйлчилгээ биш бөгөөд мэргэжлийн онош, эмчилгээг орлохгүй.",
          },
        ],
      },
      {
        id: "account",
        h: { en: "Your account", mn: "Таны бүртгэл" },
        p: [
          {
            en: "Give accurate information, keep your password private and tell us if you suspect someone else is using your account. Users under 16 need a guardian's consent.",
            mn: "Үнэн зөв мэдээлэл өгч, нууц үгээ хадгалж, бүртгэлийг тань өөр хүн ашиглаж байна гэж сэжиглэвэл бидэнд мэдэгдэнэ үү. 16-аас доош насны хэрэглэгчид асран хамгаалагчийн зөвшөөрөл шаардлагатай.",
          },
        ],
      },
      {
        id: "specialists",
        h: { en: "Specialists and bookings", mn: "Мэргэжилтэн ба цаг захиалга" },
        p: [
          {
            en: "Specialists are independent professionals responsible for their own services. BEALTHY checks their documents before marking a profile as verified, but does not supervise individual sessions.",
            mn: "Мэргэжилтнүүд нь үйлчилгээгээ өөрсдөө хариуцдаг бие даасан мэргэжилтнүүд юм. BEALTHY профайлыг баталгаажсан гэж тэмдэглэхээсээ өмнө баримт бичгийг нь шалгадаг ч ганц нэг уулзалтыг хянадаггүй.",
          },
          {
            en: "Payments are processed only by a connected payment provider. Cancellation and refund rules are shown before you confirm a booking.",
            mn: "Төлбөрийг зөвхөн холбогдсон төлбөрийн үйлчилгээ үзүүлэгч боловсруулна. Цуцлалт, буцаан олголтын нөхцөлийг захиалгаа баталгаажуулахаас өмнө харуулна.",
          },
        ],
      },
      {
        id: "community",
        h: { en: "Community rules", mn: "Нийгэмлэгийн дүрэм" },
        p: [
          {
            en: "Be respectful. Do not post other people's personal information, medical advice presented as fact, harassment, advertising or illegal content. Moderators may hide or remove posts and suspend accounts that break these rules.",
            mn: "Хүндэтгэлтэй байгаарай. Бусдын хувийн мэдээлэл, баримт мэт танилцуулсан эмнэлгийн зөвлөгөө, дарамт, зар сурталчилгаа, хууль бус агуулга нийтлэхгүй. Модераторууд дүрэм зөрчсөн нийтлэлийг нууж, устгах, бүртгэлийг түдгэлзүүлж болно.",
          },
        ],
      },
      {
        id: "content",
        h: { en: "Content and intellectual property", mn: "Контент ба оюуны өмч" },
        p: [
          {
            en: "BEALTHY's articles, design and software are protected. You may share links and short quotes with attribution. Standardized questionnaires remain the property of their authors and are used under their license terms.",
            mn: "BEALTHY-ийн нийтлэл, дизайн, программ хангамж хамгаалагдсан. Холбоос болон эх сурвалжийг нь заасан богино ишлэл хуваалцаж болно. Стандарт асуумжууд зохиогчдынхоо өмч хэвээр бөгөөд лицензийн нөхцөлийн дагуу ашиглагдана.",
          },
        ],
      },
      {
        id: "ai",
        h: { en: "AI features", mn: "AI боломжууд" },
        p: [
          {
            en: "AI answers may be incomplete or wrong. Check important information with a qualified professional and do not rely on the assistant in an emergency.",
            mn: "AI-ийн хариулт дутуу эсвэл буруу байж болно. Чухал мэдээллийг мэргэшсэн мэргэжилтнээр шалгуулж, яаралтай үед туслахад бүү найдаарай.",
          },
        ],
      },
      {
        id: "liability",
        h: { en: "Limitation of liability", mn: "Хариуцлагын хязгаар" },
        p: [
          {
            en: "BEALTHY is provided for education. To the extent the law allows, we are not liable for decisions made solely on the basis of its content. Nothing in these terms limits rights you have under Mongolian consumer law.",
            mn: "BEALTHY нь боловсролын зорилготой. Хуулиар зөвшөөрөгдсөн хэмжээнд зөвхөн контентод тулгуурлан гаргасан шийдвэрийн төлөө бид хариуцлага хүлээхгүй. Эдгээр нөхцөл нь Монгол Улсын хэрэглэгчийн эрхийн хууль тогтоомжоор олгогдсон таны эрхийг хязгаарлахгүй.",
          },
        ],
      },
      {
        id: "law",
        h: { en: "Governing law and changes", mn: "Хэрэглэх хууль ба өөрчлөлт" },
        p: [
          {
            en: "These terms are governed by the laws of Mongolia. We will update the date above when they change and notify registered users of significant changes.",
            mn: "Эдгээр нөхцөлд Монгол Улсын хууль үйлчилнэ. Нөхцөл өөрчлөгдөх үед дээрх огноог шинэчилж, томоохон өөрчлөлтийг бүртгэлтэй хэрэглэгчдэд мэдэгдэнэ.",
          },
        ],
      },
    ],
  },
  disclaimer: {
    key: "disclaimer",
    title: { en: "Medical Disclaimer", mn: "Эрүүл мэндийн мэдэгдэл" },
    intro: {
      en: "Please read this before using BEALTHY's content, tests and tools.",
      mn: "BEALTHY-ийн контент, тест, хэрэгслийг ашиглахаасаа өмнө үүнийг уншина уу.",
    },
    updated: "2026-12-08",
    sections: [
      {
        id: "education",
        h: { en: "Education, not medical advice", mn: "Эмнэлгийн зөвлөгөө бус, мэдлэг" },
        p: [
          {
            en: "Everything on BEALTHY is general information for learning. It is not medical, psychological or psychiatric advice and is not tailored to your situation.",
            mn: "BEALTHY дээрх бүх зүйл суралцахад зориулсан ерөнхий мэдээлэл юм. Энэ нь эмнэлгийн, сэтгэл зүйн, сэтгэцийн эмчийн зөвлөгөө биш бөгөөд таны нөхцөлд тохируулагдаагүй.",
          },
        ],
      },
      {
        id: "tests",
        h: { en: "Tests are not diagnoses", mn: "Тест бол онош биш" },
        p: [
          {
            en: "Online questionnaires are screening and self-reflection tools. Only a qualified professional can diagnose a condition after a proper assessment.",
            mn: "Онлайн асуумж нь анхан шатны үнэлгээ, өөрийгөө эргэцүүлэх хэрэгсэл юм. Зөвхөн мэргэшсэн мэргэжилтэн зохих үнэлгээ хийсний дараа онош тавина.",
          },
        ],
      },
      {
        id: "ai",
        h: { en: "AI is not a clinician", mn: "AI бол эмч биш" },
        p: [
          {
            en: "The AI assistant cannot replace a psychologist, psychiatrist or doctor and can make mistakes.",
            mn: "AI туслах сэтгэл зүйч, сэтгэцийн эмч, эмчийг орлож чадахгүй бөгөөд алдаа гаргаж болно.",
          },
        ],
      },
      {
        id: "treatment",
        h: { en: "Don't change treatment on your own", mn: "Эмчилгээгээ өөрөө бүү өөрчил" },
        p: [
          {
            en: "Never start, stop or change a medication or treatment because of something you read here. Talk to your doctor first.",
            mn: "Энд уншсан зүйлийнхээ улмаас эм, эмчилгээгээ хэзээ ч өөрөө эхлүүлэх, зогсоох, өөрчлөх хэрэггүй. Эхлээд эмчтэйгээ ярилцаарай.",
          },
        ],
      },
      {
        id: "emergency",
        h: { en: "In an emergency", mn: "Яаралтай үед" },
        p: [
          {
            en: "If you or someone else is in danger, call 103 (emergency medical care in Mongolia) or go to the nearest emergency department. Children and young people can call the Child Helpline on 108. BEALTHY is not an emergency service.",
            mn: "Хэрэв та эсвэл өөр хэн нэгэн аюулд байгаа бол 103 (Монголын түргэн тусламж) руу залгах эсвэл хамгийн ойрын яаралтай тусламжийн тасагт очно уу. Хүүхэд, залуучууд 108 тусламжийн утсаар холбогдож болно. BEALTHY бол яаралтай тусламжийн үйлчилгээ биш.",
          },
        ],
      },
    ],
  },
};

export const legalKeys = Object.keys(legalDocs) as LegalDocKey[];
export const isLegalKey = (k: string): k is LegalDocKey => k in legalDocs;
