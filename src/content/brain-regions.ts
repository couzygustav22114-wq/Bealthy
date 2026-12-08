import type { L, LList } from "@/lib/i18n/config";

/**
 * Regions shown in the 3D Brain Explorer.
 * Text is textbook-level and kept deliberately general (see refs). Positions are schematic,
 * in the coordinate space of the procedural brain cloud (x = right +, y = up +, z = front +),
 * and are approximate: they are for orientation, not for anatomical or clinical use.
 */
export type RegionGroup = "cortex" | "deep" | "hindbrain";

export type BrainRegion = {
  id: string;
  group: RegionGroup;
  name: L;
  /** Latin or English anatomical name, shown as a subtitle. */
  latin: string;
  position: [number, number, number];
  /** Radius of the highlight volume. */
  radius: number;
  color: string;
  functions: LList;
  behavior: L;
  topics: { section: "brain-science" | "psychology" | "growth" | "wellness"; slug: string }[];
  refs: string[];
};

export const regionGroups: Record<RegionGroup, L> = {
  cortex: { en: "Cortex and lobes", mn: "Холтос ба дэлбэнгүүд" },
  deep: { en: "Deep structures", mn: "Гүний бүтцүүд" },
  hindbrain: { en: "Cerebellum and brainstem", mn: "Бага тархи ба их бие" },
};

export const brainRegions: BrainRegion[] = [
  {
    id: "frontal",
    group: "cortex",
    name: { en: "Frontal lobe", mn: "Магнайн дэлбэн" },
    latin: "Lobus frontalis",
    position: [0.44, 0.36, 0.6],
    radius: 0.3,
    color: "#3B82F6",
    functions: {
      en: [
        "Planning, decision-making and keeping goals in mind (executive functions).",
        "Starting voluntary movement, through the motor cortex at its back edge.",
        "Producing speech: Broca's area, usually in the left hemisphere.",
      ],
      mn: [
        "Төлөвлөх, шийдвэр гаргах, зорилгоо санаандаа барих (гүйцэтгэх үйл ажиллагаа).",
        "Арын захад нь байрлах хөдөлгөөний холтосоор дамжуулан сайн дурын хөдөлгөөнийг эхлүүлэх.",
        "Яриа бүтээх: Брокагийн хэсэг, ихэвчлэн зүүн хагас бөмбөлөгт байдаг.",
      ],
    },
    behavior: {
      en: "Helps you pause before acting, switch between tasks and adjust behavior to the situation. The case of Phineas Gage, who changed markedly after a frontal injury, is a classic example.",
      mn: "Үйлдэл хийхээсээ өмнө түр бодох, ажлаас ажилд шилжих, нөхцөл байдалд зан төлөвөө тохируулахад тусалдаг. Магнайн гэмтлийн дараа зан чанар нь эрс өөрчлөгдсөн Финеас Гэйжийн тохиолдол сонгодог жишээ юм.",
    },
    topics: [
      { section: "brain-science", slug: "brain-functions" },
      { section: "growth", slug: "decision-making" },
    ],
    refs: ["kandel2021", "damasio1994"],
  },
  {
    id: "prefrontal",
    group: "cortex",
    name: { en: "Prefrontal cortex", mn: "Магнайн өмнөх холтос" },
    latin: "Cortex praefrontalis",
    position: [0.24, 0.16, 0.9],
    radius: 0.2,
    color: "#6366F1",
    functions: {
      en: [
        "Working memory: holding information in mind for a short time.",
        "Controlling impulses and weighing long-term consequences.",
        "Regulating emotions together with deeper structures such as the amygdala.",
      ],
      mn: [
        "Ажлын санах ой: мэдээллийг богино хугацаанд санаандаа барих.",
        "Түлхэц хүслээ хянах, урт хугацааны үр дагаврыг тунгаах.",
        "Амигдал зэрэг гүний бүтцүүдтэй хамтран сэтгэл хөдлөлөө зохицуулах.",
      ],
    },
    behavior: {
      en: "It is among the last cortical areas to mature: brain-imaging studies show it keeps developing into early adulthood.",
      mn: "Хамгийн сүүлд төлөвшдөг холтосны хэсгүүдийн нэг: тархины дүрслэлийн судалгаагаар энэ хэсэг залуу насанд хүртэл хөгжсөөр байдаг.",
    },
    topics: [
      { section: "brain-science", slug: "attention" },
      { section: "brain-science", slug: "brain-development" },
    ],
    refs: ["gogtay2004", "kandel2021"],
  },
  {
    id: "motor",
    group: "cortex",
    name: { en: "Motor cortex", mn: "Хөдөлгөөний холтос" },
    latin: "Gyrus precentralis",
    position: [0.42, 0.6, 0.08],
    radius: 0.15,
    color: "#0EA5E9",
    functions: {
      en: [
        "Sends the signals that start voluntary movements.",
        "Body parts are mapped along it in order, from the feet near the top to the face lower down.",
        "Each side controls mainly the opposite side of the body.",
      ],
      mn: [
        "Сайн дурын хөдөлгөөнийг эхлүүлэх дохиог илгээдэг.",
        "Биеийн хэсгүүд дагуу нь дараалан зурагдсан: хөл нь дээд хэсэгт, нүүр нь доод хэсэгт.",
        "Тал бүр нь голчлон биеийн эсрэг талыг удирддаг.",
      ],
    },
    behavior: {
      en: "Together with the cerebellum and basal ganglia, it lets practiced movements such as typing or playing an instrument become smoother.",
      mn: "Бага тархи, суурь зангилаатай хамтран бичих, хөгжим тоглох зэрэг дадлагажсан хөдөлгөөнийг улам жигд болгодог.",
    },
    topics: [{ section: "brain-science", slug: "brain-anatomy" }],
    refs: ["kandel2021", "purves2018"],
  },
  {
    id: "parietal",
    group: "cortex",
    name: { en: "Parietal lobe", mn: "Оройн дэлбэн" },
    latin: "Lobus parietalis",
    position: [0.42, 0.48, -0.4],
    radius: 0.28,
    color: "#14B8A6",
    functions: {
      en: [
        "Processing touch, temperature and pain (somatosensory cortex).",
        "Spatial awareness: where your body is and where things are around you.",
        "Directing attention to locations in space.",
      ],
      mn: [
        "Хүрэлцэх, температур, өвдөлтийн мэдрэмжийг боловсруулах (биеийн мэдрэхүйн холтос).",
        "Орон зайн мэдрэмж: бие тань хаана байгаа, эргэн тойронд юу хаана байгааг мэдрэх.",
        "Анхаарлаа орон зайн тодорхой цэг рүү чиглүүлэх.",
      ],
    },
    behavior: {
      en: "It is what lets you reach for a cup or find a light switch in the dark without looking at your hand.",
      mn: "Аяга руу гараа сунгах, харанхуйд гэрлийн унтраалга олохдоо гар руугаа харахгүйгээр хийж чаддаг нь энэ хэсгийн ачаар.",
    },
    topics: [{ section: "brain-science", slug: "attention" }],
    refs: ["kandel2021", "purves2018"],
  },
  {
    id: "temporal",
    group: "cortex",
    name: { en: "Temporal lobe", mn: "Чамархайн дэлбэн" },
    latin: "Lobus temporalis",
    position: [0.62, -0.24, 0.24],
    radius: 0.25,
    color: "#8B5CF6",
    functions: {
      en: [
        "Hearing, in the auditory cortex.",
        "Understanding language: Wernicke's area, usually in the left hemisphere.",
        "Recognizing faces and objects; its inner side holds the hippocampus and amygdala.",
      ],
      mn: [
        "Сонсгол: сонсголын холтост.",
        "Хэл ойлгох: Верникегийн хэсэг, ихэвчлэн зүүн хагас бөмбөлөгт байдаг.",
        "Нүүр царай, эд зүйлсийг таних; дотор талд нь гиппокамп, амигдал байрладаг.",
      ],
    },
    behavior: {
      en: "Lets you recognize a familiar voice and follow what someone is saying.",
      mn: "Танил хүний дуу хоолойг таних, хэн нэгний ярьж буйг ойлгоход тусалдаг.",
    },
    topics: [
      { section: "brain-science", slug: "memory" },
      { section: "brain-science", slug: "brain-anatomy" },
    ],
    refs: ["kandel2021", "purves2018"],
  },
  {
    id: "occipital",
    group: "cortex",
    name: { en: "Occipital lobe", mn: "Дагзны дэлбэн" },
    latin: "Lobus occipitalis",
    position: [0.3, 0.1, -0.92],
    radius: 0.22,
    color: "#F59E0B",
    functions: {
      en: [
        "Primary visual processing: edges, contrast, color and motion.",
        "Sends visual information onward, to the temporal lobe for recognizing what you see and to the parietal lobe for where it is.",
      ],
      mn: [
        "Харааны анхдагч боловсруулалт: хүрээ, тодрол, өнгө, хөдөлгөөн.",
        "Харааны мэдээллийг цааш дамжуулдаг: юу болохыг таних бол чамархайн дэлбэн рүү, хаана байгааг мэдэх бол оройн дэлбэн рүү.",
      ],
    },
    behavior: {
      en: "Although the eyes are at the front, vision is processed mostly at the back of the brain.",
      mn: "Нүд урд байдаг ч харааны мэдээллийг голчлон тархины ар хэсэг боловсруулдаг.",
    },
    topics: [{ section: "brain-science", slug: "brain-anatomy" }],
    refs: ["kandel2021", "purves2018"],
  },
  {
    id: "hippocampus",
    group: "deep",
    name: { en: "Hippocampus", mn: "Гиппокамп" },
    latin: "Hippocampus",
    position: [0.3, -0.24, -0.02],
    radius: 0.12,
    color: "#10B981",
    functions: {
      en: [
        "Forming new long-term memories of events and facts.",
        "Spatial memory and finding your way around.",
        "Long-term potentiation, a lasting strengthening of synapses linked to learning, was first described in this region (in rabbits).",
      ],
      mn: [
        "Үйл явдал, баримтын шинэ урт хугацааны дурсамжийг бий болгох.",
        "Орон зайн санах ой, замаа олох.",
        "Суралцахтай холбоотой синапсын удаан хугацааны бэхжилт (LTP)-ийг анх энэ хэсэгт (туулай дээр) тодорхойлсон.",
      ],
    },
    behavior: {
      en: "After both hippocampi were surgically removed, patient H.M. could no longer form new lasting memories, which showed how central this region is. Long-term stress can also affect how it works.",
      mn: "Хоёр талын гиппокампыг мэс заслаар авсны дараа H.M. гэх өвчтөн шинэ удаан хадгалагдах дурсамж бий болгож чадахаа больсон нь энэ хэсэг хэр чухал болохыг харуулсан. Удаан үргэлжилсэн стресс ч түүний ажиллагаанд нөлөөлж болно.",
    },
    topics: [
      { section: "brain-science", slug: "memory" },
      { section: "brain-science", slug: "learning-cognition" },
    ],
    refs: ["scoville1957", "bliss1973", "mcewen1998"],
  },
  {
    id: "amygdala",
    group: "deep",
    name: { en: "Amygdala", mn: "Амигдал" },
    latin: "Corpus amygdaloideum",
    position: [0.28, -0.28, 0.24],
    radius: 0.09,
    color: "#EF4444",
    functions: {
      en: [
        "Detecting possible threats and triggering fast fear responses.",
        "Giving emotional weight to memories.",
        "Helping to read emotion in faces.",
      ],
      mn: [
        "Аюул заналыг илрүүлж, айдсын хурдан хариу үйлдлийг өдөөх.",
        "Дурсамжид сэтгэл хөдлөлийн ач холбогдол өгөх.",
        "Нүүрний хувирлаас сэтгэл хөдлөлийг уншихад туслах.",
      ],
    },
    behavior: {
      en: "Part of why frightening events are remembered vividly. The prefrontal cortex helps to calm its responses.",
      mn: "Аймшигтай үйл явдлыг тод санадаг шалтгаануудын нэг. Магнайн өмнөх холтос түүний хариу урвалыг намжаахад тусалдаг.",
    },
    topics: [
      { section: "psychology", slug: "emotions" },
      { section: "psychology", slug: "anxiety" },
    ],
    refs: ["ledoux2000"],
  },
  {
    id: "thalamus",
    group: "deep",
    name: { en: "Thalamus", mn: "Таламус" },
    latin: "Thalamus",
    position: [0.09, 0.02, -0.06],
    radius: 0.1,
    color: "#06B6D4",
    functions: {
      en: [
        "A relay hub: passes sensory information, except smell, on to the cortex.",
        "Takes part in sleep, wakefulness and attention.",
      ],
      mn: [
        "Дамжуулах төв: үнэрээс бусад мэдрэхүйн мэдээллийг холтос руу дамжуулна.",
        "Нойр, сэрүүн байдал, анхаарал төвлөрөлд оролцдог.",
      ],
    },
    behavior: {
      en: "Works in the background, helping to decide which signals reach awareness.",
      mn: "Аль дохио ухамсарт хүрэхийг шийдэхэд далд байдлаар тусалдаг.",
    },
    topics: [
      { section: "brain-science", slug: "brain-anatomy" },
      { section: "brain-science", slug: "attention" },
    ],
    refs: ["kandel2021", "purves2018"],
  },
  {
    id: "hypothalamus",
    group: "deep",
    name: { en: "Hypothalamus", mn: "Гипоталамус" },
    latin: "Hypothalamus",
    position: [0.02, -0.22, 0.16],
    radius: 0.07,
    color: "#EC4899",
    functions: {
      en: [
        "Keeps body temperature, hunger and thirst in balance.",
        "Controls hormone release through the pituitary gland, including the stress response.",
        "Sets the daily sleep–wake rhythm.",
      ],
      mn: [
        "Биеийн температур, өлсөх, цангах мэдрэмжийн тэнцвэрийг барина.",
        "Гипофиз булчирхайгаар дамжуулан даавар ялгаралтыг, түүний дотор стрессийн хариу урвалыг удирддаг.",
        "Өдөр тутмын нойр, сэрэх хэмнэлийг тохируулдаг.",
      ],
    },
    behavior: {
      en: "Small but central: it links the brain with the hormone system.",
      mn: "Жижиг ч чухал: тархийг дааврын системтэй холбодог.",
    },
    topics: [
      { section: "wellness", slug: "hormones-emotions" },
      { section: "wellness", slug: "sleep" },
    ],
    refs: ["kandel2021", "mcewen1998"],
  },
  {
    id: "basal-ganglia",
    group: "deep",
    name: { en: "Basal ganglia", mn: "Суурь зангилаа" },
    latin: "Nuclei basales",
    position: [0.2, 0.04, 0.16],
    radius: 0.12,
    color: "#A855F7",
    functions: {
      en: [
        "Selecting and starting movements, and holding back unwanted ones.",
        "Learning from reward: dopamine signals here help predict rewards.",
        "Turning repeated actions into habits.",
      ],
      mn: [
        "Хөдөлгөөнийг сонгож эхлүүлэх, хүсээгүй хөдөлгөөнийг саатуулах.",
        "Шагналаас суралцах: эндэх допамины дохио шагналыг урьдчилан таамаглахад тусалдаг.",
        "Давтагдсан үйлдлийг дадал болгох.",
      ],
    },
    behavior: {
      en: "When a routine becomes automatic, these circuits are part of the reason.",
      mn: "Өдөр тутмын үйлдэл автомат болох шалтгааны нэг нь эдгээр хэлхээ.",
    },
    topics: [
      { section: "growth", slug: "habits" },
      { section: "brain-science", slug: "neurotransmitters" },
    ],
    refs: ["schultz1997", "kandel2021"],
  },
  {
    id: "corpus-callosum",
    group: "deep",
    name: { en: "Corpus callosum", mn: "Их тархины холбоос" },
    latin: "Corpus callosum",
    position: [0, 0.24, -0.06],
    radius: 0.12,
    color: "#64748B",
    functions: {
      en: [
        "The largest bundle of nerve fibers between the left and right hemispheres.",
        "Lets the two hemispheres share information and work together.",
      ],
      mn: [
        "Зүүн, баруун хагас бөмбөлгийг холбосон хамгийн том мэдрэлийн ширхгийн багц.",
        "Хоёр хагас бөмбөлгийг мэдээлэл солилцож, хамтран ажиллах боломжтой болгодог.",
      ],
    },
    behavior: {
      en: "Most everyday tasks use both hemispheres at once, so this connection is always busy.",
      mn: "Өдөр тутмын ихэнх үйлдэлд хоёр хагас бөмбөлөг зэрэг оролцдог тул энэ холбоос байнга ажиллаж байдаг.",
    },
    topics: [{ section: "brain-science", slug: "brain-anatomy" }],
    refs: ["kandel2021"],
  },
  {
    id: "cerebellum",
    group: "hindbrain",
    name: { en: "Cerebellum", mn: "Бага тархи" },
    latin: "Cerebellum",
    position: [0, -0.5, -0.7],
    radius: 0.3,
    color: "#22C55E",
    functions: {
      en: [
        "Coordinating movement, balance and posture.",
        "Fine-tuning movements through practice (motor learning).",
        "Also contributes to some thinking processes.",
      ],
      mn: [
        "Хөдөлгөөн, тэнцвэр, биеийн байрлалыг зохицуулах.",
        "Дадлагаар хөдөлгөөнийг нарийвчлан сайжруулах (хөдөлгөөний суралцахуй).",
        "Зарим сэтгэн бодох үйл ажиллагаанд ч оролцдог.",
      ],
    },
    behavior: {
      en: "Although small, it holds most of the brain's neurons: about 69 of roughly 86 billion in one counting study.",
      mn: "Жижиг ч тархины мэдрэлийн эсийн дийлэнхийг агуулдаг: нэг тооллогын судалгаагаар ойролцоогоор 86 тэрбумаас 69 тэрбум нь энд байдаг.",
    },
    topics: [{ section: "brain-science", slug: "brain-anatomy" }],
    refs: ["azevedo2009", "kandel2021"],
  },
  {
    id: "brainstem",
    group: "hindbrain",
    name: { en: "Brainstem", mn: "Тархины их бие" },
    latin: "Truncus encephali",
    position: [0, -0.78, -0.38],
    radius: 0.15,
    color: "#F97316",
    functions: {
      en: [
        "Controls basic life functions such as breathing, heart rate and blood pressure.",
        "Regulates sleep and alertness.",
        "Connects the brain with the spinal cord and carries most cranial nerves.",
      ],
      mn: [
        "Амьсгал, зүрхний цохилт, цусны даралт зэрэг амьдралын үндсэн үйл ажиллагааг удирддаг.",
        "Нойр, сэргэг байдлыг зохицуулдаг.",
        "Тархийг нугастай холбож, ихэнх гавлын мэдрэлийг агуулдаг.",
      ],
    },
    behavior: {
      en: "Works automatically, without conscious effort, every second of the day and night.",
      mn: "Өдөр шөнөгүй, ухамсартай хүчин чармайлтгүйгээр автоматаар ажилладаг.",
    },
    topics: [{ section: "brain-science", slug: "brain-anatomy" }],
    refs: ["kandel2021", "purves2018"],
  },
];

export function getRegion(id: string) {
  return brainRegions.find((r) => r.id === id);
}
