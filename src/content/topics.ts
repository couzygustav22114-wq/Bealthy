import type { L, LList } from "@/lib/i18n/config";

/**
 * Structured bilingual topic content for the four knowledge sections.
 * Content is general, well-established educational information. Each topic lists references
 * from ./references.ts. Topics are marked "review pending" until a qualified professional reviews them.
 */
export type Topic = {
  slug: string;
  title: L;
  summary: L;
  points: LList;
  refs: string[];
  exercise?: L;
  sensitive?: boolean;
};

export type SectionKey = "brain-science" | "psychology" | "growth" | "wellness";

export type Section = {
  key: SectionKey;
  navKey: "brainScience" | "psychology" | "growth" | "wellness";
  title: L;
  intro: L;
  icon: "Brain" | "HeartHandshake" | "Sprout" | "Leaf";
  topics: Topic[];
};

const brainScience: Section = {
  key: "brain-science",
  navKey: "brainScience",
  icon: "Brain",
  title: { en: "Brain Science", mn: "Тархи судлал" },
  intro: {
    en: "How the brain is built, how it works, and how you can take care of it — explained from neurons to networks.",
    mn: "Тархи хэрхэн бүтэцтэй, хэрхэн ажилладаг, түүнд хэрхэн анхаарал тавих вэ — мэдрэлийн эсээс сүлжээ хүртэл тайлбарлав.",
  },
  topics: [
    {
      slug: "brain-anatomy",
      title: { en: "Brain Anatomy", mn: "Тархины анатоми" },
      summary: {
        en: "The brain has three major parts — the cerebrum, cerebellum and brainstem — each with distinct roles.",
        mn: "Тархи их тархи, бага тархи, тархины их бие гэсэн гурван үндсэн хэсэгтэй бөгөөд тус бүр өөр үүрэгтэй.",
      },
      points: {
        en: [
          "The cerebrum is divided into left and right hemispheres connected by the corpus callosum.",
          "Each hemisphere has four lobes: frontal, parietal, temporal and occipital.",
          "Deep structures such as the thalamus, hippocampus and amygdala sit beneath the cortex.",
        ],
        mn: [
          "Их тархи нь зүүн, баруун тархины хагас бөмбөлөгт хуваагдаж, их тархины холбоосоор (corpus callosum) холбогддог.",
          "Хагас бөмбөлөг бүр магнай, орой, чамархай, дагз гэсэн дөрвөн дэлбэнтэй.",
          "Таламус, гиппокамп, амигдал зэрэг гүний бүтцүүд тархины холтосны доор байрладаг.",
        ],
      },
      refs: ["kandel2021", "purves2018"],
    },
    {
      slug: "brain-functions",
      title: { en: "Brain Functions", mn: "Тархины үүрэг" },
      summary: {
        en: "Different brain regions specialize in movement, sensation, language, emotion and planning — but they always work as networks.",
        mn: "Тархины хэсгүүд хөдөлгөөн, мэдрэхүй, хэл, сэтгэл хөдлөл, төлөвлөлтөд мэргэшсэн боловч үргэлж сүлжээ хэлбэрээр хамтран ажилладаг.",
      },
      points: {
        en: [
          "The frontal lobe supports planning, decision-making and voluntary movement.",
          "The occipital lobe processes vision; the temporal lobe supports hearing and memory.",
          "Complex behaviors depend on communication between many regions, not a single \"center\".",
        ],
        mn: [
          "Магнайн дэлбэн төлөвлөлт, шийдвэр гаргалт, сайн дурын хөдөлгөөнийг дэмждэг.",
          "Дагзны дэлбэн харааг боловсруулдаг; чамархайн дэлбэн сонсгол ба санах ойг дэмждэг.",
          "Нарийн төвөгтэй зан үйл нь ганц «төв» бус, олон хэсгийн харилцан холбоонд тулгуурладаг.",
        ],
      },
      refs: ["kandel2021", "damasio1994"],
    },
    {
      slug: "memory",
      title: { en: "Memory", mn: "Санах ой" },
      summary: {
        en: "Memory is encoded, consolidated and retrieved. The hippocampus is essential for forming new long-term memories.",
        mn: "Санах ой кодлогдож, бэхжиж, сэргээгддэг. Гиппокамп нь шинэ урт хугацааны санах ой үүсгэхэд зайлшгүй чухал.",
      },
      points: {
        en: [
          "Working memory holds only a few items at once — roughly four meaningful chunks.",
          "Spacing study sessions over time improves long-term retention.",
          "Testing yourself (retrieval practice) strengthens memory more than re-reading.",
        ],
        mn: [
          "Ажлын санах ой нэг дор цөөн зүйл буюу ойролцоогоор дөрвөн утгатай нэгжийг л барьдаг.",
          "Хичээлээ цаг хугацаанд хувааж давтах нь урт хугацааны санах ойг сайжруулдаг.",
          "Өөрийгөө шалгах (сэргээх дасгал) нь дахин уншихаас илүү санах ойг бэхжүүлдэг.",
        ],
      },
      refs: ["scoville1957", "cowan2001", "cepeda2006", "roediger2006"],
    },
    {
      slug: "intelligence-iq",
      title: { en: "Intelligence and IQ", mn: "Оюун ухаан ба IQ" },
      summary: {
        en: "IQ tests measure certain reasoning abilities under standardized conditions. Intelligence is broader and shaped by both genes and environment.",
        mn: "IQ тест нь стандартчилсан нөхцөлд тодорхой сэтгэлгээний чадварыг хэмждэг. Оюун ухаан үүнээс өргөн бөгөөд удамшил ба орчны аль алинаас хамаардаг.",
      },
      points: {
        en: [
          "Valid IQ testing requires standardized tests administered by trained professionals.",
          "Online puzzles are practice, not a measurement of intelligence.",
          "Education, nutrition, sleep and health all influence cognitive performance.",
        ],
        mn: [
          "Найдвартай IQ үнэлгээг сургагдсан мэргэжилтэн стандартчилсан тестээр хийх шаардлагатай.",
          "Онлайн тааврууд бол дасгал, оюуны чадварын хэмжүүр биш.",
          "Боловсрол, хоол тэжээл, нойр, эрүүл мэнд бүгд танин мэдэхүйн гүйцэтгэлд нөлөөлдөг.",
        ],
      },
      refs: ["neisser1996"],
    },
    {
      slug: "attention",
      title: { en: "Attention and Concentration", mn: "Анхаарал ба төвлөрөл" },
      summary: {
        en: "Attention is a limited resource. Switching between tasks has a cost, and minds naturally wander.",
        mn: "Анхаарал бол хязгаарлагдмал нөөц. Ажил хооронд шилжих нь зардалтай бөгөөд оюун ухаан байгалиасаа сарних хандлагатай.",
      },
      points: {
        en: [
          "Heavy media multitasking is associated with weaker filtering of distractions.",
          "People's minds wander during a large share of waking hours.",
          "Removing notifications and working in focused blocks reduces task-switching.",
        ],
        mn: [
          "Олон медиаг зэрэг хэрэглэх нь анхаарал сарниулах зүйлсийг шүүх чадвар сул байхтай холбоотой.",
          "Сэрүүн байх цагийн нэлээд хэсэгт хүний бодол сарнидаг.",
          "Мэдэгдлийг унтрааж, төвлөрсөн хугацаагаар ажиллах нь ажил солих давтамжийг бууруулдаг.",
        ],
      },
      refs: ["ophir2009", "killingsworth2010", "stroop1935"],
    },
    {
      slug: "learning-cognition",
      title: { en: "Learning and Cognition", mn: "Суралцахуй ба танин мэдэхүй" },
      summary: {
        en: "Learning physically changes the brain by strengthening connections between neurons that are active together.",
        mn: "Суралцах үйл явц нь хамт идэвхждэг мэдрэлийн эсүүдийн холбоог бэхжүүлж, тархийг бодитоор өөрчилдөг.",
      },
      points: {
        en: [
          "\"Neurons that fire together wire together\" summarizes Hebb's learning principle.",
          "Long-term potentiation is a well-studied cellular mechanism of learning.",
          "Sleep after learning helps consolidate new skills and facts.",
        ],
        mn: [
          "«Хамт идэвхждэг мэдрэлийн эсүүд хоорондоо холбогддог» — Хеббийн суралцахуйн зарчим.",
          "Урт хугацааны потенциаци бол суралцахуйн сайтар судлагдсан эсийн механизм.",
          "Суралцсаны дараах нойр шинэ ур чадвар, мэдлэгийг бэхжүүлэхэд тусалдаг.",
        ],
      },
      refs: ["hebb1949", "bliss1973", "walker2004"],
    },
    {
      slug: "neuroscience",
      title: { en: "Neuroscience", mn: "Мэдрэл судлал" },
      summary: {
        en: "Neuroscience studies the nervous system at every level — from molecules and cells to behavior and thought.",
        mn: "Мэдрэл судлал нь мэдрэлийн системийг молекул, эсээс эхлээд зан үйл, сэтгэлгээ хүртэл бүх түвшинд судалдаг.",
      },
      points: {
        en: [
          "It combines biology, psychology, medicine, physics and computer science.",
          "Brain imaging (fMRI, EEG) shows activity patterns but has limits in interpretation.",
          "Many popular \"brain facts\" are oversimplified — check the source.",
        ],
        mn: [
          "Биологи, сэтгэл судлал, анагаах ухаан, физик, компьютерийн шинжлэх ухааныг хослуулдаг.",
          "Тархины дүрслэл (fMRI, EEG) идэвхжлийн хэв маягийг харуулдаг ч тайлбарлахад хязгаарлалттай.",
          "Түгээмэл «тархины баримт»-уудын олонх нь хэт хялбаршуулсан байдаг — эх сурвалжийг шалгаарай.",
        ],
      },
      refs: ["kandel2021", "purves2018"],
    },
    {
      slug: "neurons-synapses",
      title: { en: "Neurons and Synapses", mn: "Мэдрэлийн эс ба синапс" },
      summary: {
        en: "The human brain contains about 86 billion neurons that communicate through electrical signals and chemical synapses.",
        mn: "Хүний тархи ойролцоогоор 86 тэрбум мэдрэлийн эстэй бөгөөд тэдгээр нь цахилгаан дохио ба химийн синапсаар харилцдаг.",
      },
      points: {
        en: [
          "A neuron receives signals through dendrites and sends them along its axon.",
          "At a synapse, neurotransmitters cross a tiny gap to the next cell.",
          "Glial cells support, protect and nourish neurons.",
        ],
        mn: [
          "Мэдрэлийн эс дендритээр дохио хүлээн авч, аксоноороо дамжуулдаг.",
          "Синапсад нейротрансмиттер жижиг завсрыг даван дараагийн эс рүү очдог.",
          "Глиал эсүүд мэдрэлийн эсийг дэмжиж, хамгаалж, тэжээдэг.",
        ],
      },
      refs: ["azevedo2009", "kandel2021"],
    },
    {
      slug: "neurotransmitters",
      title: { en: "Neurotransmitters", mn: "Нейротрансмиттер" },
      summary: {
        en: "Chemical messengers such as glutamate, GABA, dopamine and serotonin shape how neurons communicate.",
        mn: "Глутамат, ГАБА, допамин, серотонин зэрэг химийн дамжуулагчид мэдрэлийн эсүүдийн харилцааг тодорхойлдог.",
      },
      points: {
        en: [
          "Glutamate is the main excitatory and GABA the main inhibitory neurotransmitter.",
          "Dopamine signals are linked to learning from reward and prediction errors.",
          "Mood is not caused by a single chemical — the popular \"chemical imbalance\" idea is oversimplified.",
        ],
        mn: [
          "Глутамат бол гол өдөөгч, ГАБА бол гол саатуулагч нейротрансмиттер.",
          "Допамины дохио шагнал болон таамаглалын алдаанаас суралцахтай холбоотой.",
          "Сэтгэл санаа ганц химийн бодисоос шалтгаалдаггүй — «химийн тэнцвэргүй байдал» гэх санаа хэт хялбаршуулсан.",
        ],
      },
      refs: ["schultz1997", "kandel2021"],
    },
    {
      slug: "brain-development",
      title: { en: "Brain Development", mn: "Тархины хөгжил" },
      summary: {
        en: "The brain keeps developing through adolescence into the mid-20s, with the prefrontal cortex maturing last.",
        mn: "Тархи өсвөр насаар дамжин 20-иод оны дунд үе хүртэл хөгжсөөр байдаг бөгөөд урд магнайн холтос хамгийн сүүлд төлөвшдөг.",
      },
      points: {
        en: [
          "Gray matter is refined during adolescence as unused connections are pruned.",
          "Early childhood experiences and chronic stress affect developing brain systems.",
          "Sleep, relationships and learning environments support healthy development.",
        ],
        mn: [
          "Өсвөр насанд ашиглагдаагүй холбоосууд тайрагдаж, саарал бодис нарийвчлагддаг.",
          "Бага насны туршлага ба архаг стресс хөгжиж буй тархины системд нөлөөлдөг.",
          "Нойр, харилцаа, суралцах орчин эрүүл хөгжлийг дэмждэг.",
        ],
      },
      refs: ["gogtay2004", "shonkoff2012"],
    },
    {
      slug: "brain-health",
      title: { en: "Brain Health", mn: "Тархины эрүүл мэнд" },
      summary: {
        en: "Sleep, physical activity, nutrition and social connection are among the best-supported ways to protect brain health.",
        mn: "Нойр, биеийн хөдөлгөөн, хооллолт, нийгмийн харилцаа бол тархины эрүүл мэндийг хамгаалах хамгийн сайн нотлогдсон аргууд юм.",
      },
      points: {
        en: [
          "During sleep, the brain clears metabolic waste more efficiently.",
          "Aerobic exercise has been linked to increased hippocampal volume in older adults.",
          "Strong social relationships are associated with longer life.",
        ],
        mn: [
          "Нойрны үед тархи бодисын солилцооны хаягдлыг илүү үр дүнтэй цэвэрлэдэг.",
          "Аэробик дасгал ахмад насныханд гиппокампын эзлэхүүн нэмэгдэхтэй холбоотой болохыг тогтоосон.",
          "Бат бөх нийгмийн харилцаа урт наслахтай холбоотой.",
        ],
      },
      refs: ["xie2013", "erickson2011", "holtlunstad2010"],
    },
    {
      slug: "cognitive-performance",
      title: { en: "Cognitive Performance", mn: "Танин мэдэхүйн гүйцэтгэл" },
      summary: {
        en: "How well you think on a given day depends on sleep, stress, attention habits and how you learn.",
        mn: "Тухайн өдөр хэр сайн сэтгэх нь нойр, стресс, анхаарлын дадал, суралцах арга барилаас хамаардаг.",
      },
      points: {
        en: [
          "Short sleep reduces attention and working memory the next day.",
          "Brain-training games mostly improve the trained task itself; transfer to general ability is limited.",
          "Evidence-based study methods (spacing, self-testing) beat cramming.",
        ],
        mn: [
          "Бага унтах нь маргааш нь анхаарал ба ажлын санах ойг бууруулдаг.",
          "Тархины дасгалын тоглоомууд ихэвчлэн тухайн дасгалыг л сайжруулдаг; ерөнхий чадварт шилжих нь хязгаарлагдмал.",
          "Нотолгоонд суурилсан суралцах арга (хуваах, өөрийгөө шалгах) нь шахаж цээжлэхээс илүү үр дүнтэй.",
        ],
      },
      refs: ["walker2004", "cepeda2006", "roediger2006"],
    },
  ],
};

const psychology: Section = {
  key: "psychology",
  navKey: "psychology",
  icon: "HeartHandshake",
  title: { en: "Psychology", mn: "Сэтгэл судлал" },
  intro: {
    en: "Understand emotions, behavior and relationships — and know when and where to look for professional support.",
    mn: "Сэтгэл хөдлөл, зан үйл, харилцааг ойлгож, хэзээ, хаанаас мэргэжлийн дэмжлэг хайхаа мэдээрэй.",
  },
  topics: [
    {
      slug: "emotions",
      title: { en: "Human Emotions", mn: "Хүний сэтгэл хөдлөл" },
      summary: {
        en: "Emotions are fast, whole-body responses that help us react to what matters. They can be noticed, named and regulated.",
        mn: "Сэтгэл хөдлөл бол чухал зүйлд хариу үйлдэл үзүүлэхэд тусалдаг, бүх биеийг хамарсан хурдан хариу урвал. Түүнийг анзаарч, нэрлэж, зохицуулж болно.",
      },
      points: {
        en: [
          "The amygdala plays a central role in detecting threat and emotional significance.",
          "Naming an emotion (\"I feel anxious\") is a first step in regulating it.",
          "Reappraisal — changing how you interpret a situation — is a well-studied regulation strategy.",
        ],
        mn: [
          "Амигдал аюулыг болон сэтгэл хөдлөлийн ач холбогдлыг илрүүлэхэд гол үүрэгтэй.",
          "Сэтгэл хөдлөлөө нэрлэх («Би санаа зовж байна») нь түүнийг зохицуулах эхний алхам.",
          "Дахин үнэлэх буюу нөхцөл байдлыг өөрөөр тайлбарлах нь сайтар судлагдсан зохицуулах арга.",
        ],
      },
      refs: ["ledoux2000", "gross2015"],
    },
    {
      slug: "stress",
      title: { en: "Stress", mn: "Стресс" },
      summary: {
        en: "Stress is the body's response to demands. Short-term stress can be helpful; long-lasting stress wears the body down.",
        mn: "Стресс бол шаардлагад биеийн үзүүлэх хариу урвал. Богино хугацааны стресс тустай байж болох ч удаан үргэлжилсэн стресс биеийг элэгдүүлдэг.",
      },
      points: {
        en: [
          "Stress hormones such as cortisol mobilize energy for action.",
          "Chronic activation is linked to sleep problems, low mood and physical illness.",
          "Sleep, movement, social support and breathing techniques help recovery.",
        ],
        mn: [
          "Кортизол зэрэг стрессийн дааврууд үйлдэл хийх эрчим хүчийг хөдөлгөдөг.",
          "Архаг идэвхжил нь нойрны асуудал, сэтгэл гутрал, бие махбодын өвчинтэй холбоотой.",
          "Нойр, хөдөлгөөн, нийгмийн дэмжлэг, амьсгалын арга сэргэхэд тусалдаг.",
        ],
      },
      refs: ["mcewen1998", "sapolsky2004"],
    },
    {
      slug: "anxiety",
      title: { en: "Anxiety", mn: "Түгшүүр" },
      summary: {
        en: "Anxiety is a normal emotion. When it is intense, persistent and interferes with life, it may be an anxiety disorder — which is treatable.",
        mn: "Түгшүүр бол хэвийн сэтгэл хөдлөл. Хүчтэй, удаан үргэлжилж, амьдралд саад болох үед түгшүүрийн эмгэг байж болох бөгөөд эмчлэгддэг.",
      },
      points: {
        en: [
          "Anxiety disorders are among the most common mental health conditions worldwide.",
          "Cognitive behavioral therapy has strong evidence for treating anxiety.",
          "Avoidance relieves anxiety short-term but often maintains it long-term.",
        ],
        mn: [
          "Түгшүүрийн эмгэг дэлхий даяар хамгийн түгээмэл сэтгэцийн эрүүл мэндийн асуудлын нэг.",
          "Танин мэдэхүй-зан үйлийн эмчилгээ (CBT) түгшүүрийг эмчлэхэд хүчтэй нотолгоотой.",
          "Зайлсхийх нь түгшүүрийг түр намдаадаг ч урт хугацаанд ихэвчлэн хадгалдаг.",
        ],
      },
      refs: ["whoAnxiety", "nimhAnxiety", "hofmann2012"],
      sensitive: true,
    },
    {
      slug: "depression",
      title: { en: "Depression", mn: "Сэтгэл гутрал" },
      summary: {
        en: "Depression is more than sadness: it involves persistent low mood or loss of interest that affects daily life. Effective treatments exist.",
        mn: "Сэтгэл гутрал бол зүгээр нэг гуниг биш: өдөр тутмын амьдралд нөлөөлөх удаан үргэлжилсэн гутрал эсвэл сонирхол алдагдалт юм. Үр дүнтэй эмчилгээ бий.",
      },
      points: {
        en: [
          "Depression is a leading cause of disability worldwide.",
          "Psychological therapies and, when appropriate, medication are effective treatments.",
          "Only a qualified professional can diagnose depression.",
        ],
        mn: [
          "Сэтгэл гутрал бол дэлхий даяар хөдөлмөрийн чадвар алдагдлын тэргүүлэх шалтгааны нэг.",
          "Сэтгэл заслын эмчилгээ болон шаардлагатай үед эм нь үр дүнтэй эмчилгээ юм.",
          "Зөвхөн мэргэшсэн мэргэжилтэн сэтгэл гутралыг оношилж чадна.",
        ],
      },
      refs: ["whoDepression", "nimhDepression"],
      sensitive: true,
    },
    {
      slug: "panic-attacks",
      title: { en: "Panic Attacks", mn: "Сандралын дайралт" },
      summary: {
        en: "A panic attack is a sudden surge of intense fear with strong physical symptoms. It is frightening but not dangerous in itself.",
        mn: "Сандралын дайралт бол хүчтэй бие махбодын шинж тэмдэгтэй, гэнэтийн хүчтэй айдас. Айдас төрүүлдэг ч өөрөө аюултай биш.",
      },
      points: {
        en: [
          "Symptoms can include racing heart, breathlessness, dizziness and fear of losing control.",
          "Misinterpreting body sensations as catastrophic can fuel the panic cycle.",
          "If chest pain or symptoms are new, seek medical evaluation first.",
        ],
        mn: [
          "Зүрх хүчтэй цохилох, амьсгал давчдах, толгой эргэх, хяналтаа алдах айдас зэрэг шинж илэрч болно.",
          "Биеийн мэдрэмжийг сүйрэл гэж буруу тайлбарлах нь сандралын мөчлөгийг хүчтэй болгодог.",
          "Цээжээр өвдөх эсвэл шинж тэмдэг шинээр илэрвэл эхлээд эмчид үзүүлээрэй.",
        ],
      },
      refs: ["clark1986", "nimhAnxiety"],
      sensitive: true,
    },
    {
      slug: "personality",
      title: { en: "Personality", mn: "Зан чанар" },
      summary: {
        en: "The Big Five model describes personality along five broad traits: openness, conscientiousness, extraversion, agreeableness and emotional stability.",
        mn: "«Их тав» загвар зан чанарыг нээлттэй байдал, хариуцлагатай байдал, гадагшаа чиглэсэн байдал, эелдэг байдал, сэтгэл хөдлөлийн тогтвортой байдал гэсэн таван өргөн шинжээр тодорхойлдог.",
      },
      points: {
        en: [
          "Traits are spectrums, not types — most people are somewhere in the middle.",
          "Personality is fairly stable but can change gradually across life.",
          "No trait profile is \"better\" — each has strengths in different situations.",
        ],
        mn: [
          "Шинжүүд нь төрөл биш, хүрээ — ихэнх хүн дунд хэсэгт байдаг.",
          "Зан чанар харьцангуй тогтвортой ч амьдралын туршид аажмаар өөрчлөгдөж болно.",
          "Аль ч шинжийн хослол «илүү сайн» биш — нөхцөл байдал бүрт өөр давуу талтай.",
        ],
      },
      refs: ["goldberg1990", "donnellan2006"],
    },
    {
      slug: "behavior",
      title: { en: "Human Behavior", mn: "Хүний зан үйл" },
      summary: {
        en: "Behavior results from biology, learning, thoughts and the environment. Small changes in context often change behavior more than willpower.",
        mn: "Зан үйл нь биологи, суралцахуй, бодол, орчны үр дүн. Нөхцөл байдлын жижиг өөрчлөлт ихэнхдээ хүсэл зоригоос илүү зан үйлийг өөрчилдөг.",
      },
      points: {
        en: [
          "We use fast intuitive thinking and slower deliberate thinking.",
          "Rewards and consequences shape which behaviors are repeated.",
          "Believing you can succeed (self-efficacy) predicts persistence.",
        ],
        mn: [
          "Бид хурдан зөн совингийн болон удаан эргэцүүлсэн сэтгэлгээг ашигладаг.",
          "Шагнал ба үр дагавар аль зан үйл давтагдахыг тодорхойлдог.",
          "Чадна гэдэгтээ итгэх (өөрийн чадамжийн итгэл) тууштай байдлыг урьдчилан таамагладаг.",
        ],
      },
      refs: ["kahneman2011", "bandura1977"],
    },
    {
      slug: "relationships",
      title: { en: "Relationships", mn: "Харилцаа" },
      summary: {
        en: "Close relationships are one of the strongest predictors of wellbeing and health across life.",
        mn: "Ойр дотно харилцаа бол амьдралын туршид сайн сайхан байдал, эрүүл мэндийг урьдчилан таамаглах хамгийн хүчтэй хүчин зүйлсийн нэг.",
      },
      points: {
        en: [
          "Social connection is associated with lower mortality risk.",
          "Healthy relationships include respect, trust and the freedom to disagree.",
          "Control, threats or violence are never a normal part of a relationship.",
        ],
        mn: [
          "Нийгмийн холбоо нас баралтын эрсдэл бага байхтай холбоотой.",
          "Эрүүл харилцаа хүндэтгэл, итгэлцэл, санал зөрөх эрх чөлөөг агуулдаг.",
          "Хяналт, заналхийлэл, хүчирхийлэл хэзээ ч харилцааны хэвийн хэсэг биш.",
        ],
      },
      refs: ["holtlunstad2010"],
    },
    {
      slug: "love-family",
      title: { en: "Love and Family Psychology", mn: "Хайр ба гэр бүлийн сэтгэл судлал" },
      summary: {
        en: "Attachment theory explains how early bonds shape the way we connect, trust and handle closeness as adults.",
        mn: "Хавсралтын онол нь бага насны холбоо насанд хүрэхэд бусадтай холбогдох, итгэх, дотно байдлыг хэрхэн тодорхойлдгийг тайлбарладаг.",
      },
      points: {
        en: [
          "Attachment patterns formed in childhood can show up in romantic relationships.",
          "Patterns are not destiny — secure relating can be learned.",
          "Couples and family therapy can help with recurring conflicts.",
        ],
        mn: [
          "Бага насанд үүссэн хавсралтын хэв маяг хайр дурлалын харилцаанд илэрч болно.",
          "Хэв маяг бол хувь тавилан биш — аюулгүй харилцааг суралцаж болно.",
          "Хосын болон гэр бүлийн эмчилгээ давтагддаг зөрчилд тусалж чадна.",
        ],
      },
      refs: ["bowlby1969", "hazan1987"],
    },
    {
      slug: "child-psychology",
      title: { en: "Child Psychology", mn: "Хүүхдийн сэтгэл судлал" },
      summary: {
        en: "Children develop emotionally, socially and cognitively through stable, responsive relationships with caregivers.",
        mn: "Хүүхэд асран хамгаалагчтайгаа тогтвортой, мэдрэмжтэй харилцааны дунд сэтгэл хөдлөл, нийгэм, танин мэдэхүйн хувьд хөгждөг.",
      },
      points: {
        en: [
          "Responsive caregiving helps children learn to regulate emotions.",
          "Prolonged adversity without support can affect development (\"toxic stress\").",
          "Half of all mental health conditions start by age 14 — early support matters.",
        ],
        mn: [
          "Мэдрэмжтэй асаргаа хүүхдэд сэтгэл хөдлөлөө зохицуулж сурахад тусалдаг.",
          "Дэмжлэггүй удаан үргэлжилсэн хүнд нөхцөл хөгжилд нөлөөлж болно («хортой стресс»).",
          "Сэтгэцийн эрүүл мэндийн асуудлын тал хувь нь 14 нас хүртэл эхэлдэг — эрт дэмжих нь чухал.",
        ],
      },
      refs: ["shonkoff2012", "whoAdolescent", "bowlby1969"],
    },
    {
      slug: "self-awareness",
      title: { en: "Self-awareness", mn: "Өөрийгөө танин мэдэхүй" },
      summary: {
        en: "Self-awareness means noticing your thoughts, emotions and values — and how they drive your actions.",
        mn: "Өөрийгөө танин мэдэх гэдэг нь бодол, сэтгэл хөдлөл, үнэт зүйлсээ болон тэдгээр үйлдэлд тань хэрхэн нөлөөлдгийг анзаарах явдал.",
      },
      points: {
        en: [
          "Journaling and reflection help you notice patterns over time.",
          "Asking for honest feedback reveals blind spots.",
          "Treat yourself with the kindness you'd show a friend (self-compassion).",
        ],
        mn: [
          "Тэмдэглэл хөтлөх, эргэцүүлэх нь цаг хугацааны туршид хэв маягаа анзаарахад тусална.",
          "Шударга санал хүсэх нь өөрийн харагддаггүй талыг илрүүлдэг.",
          "Найздаа хандах шигээ өөртөө энэрэнгүй хандаарай (өөрийгөө энэрэх).",
        ],
      },
      refs: ["neff2003"],
    },
    {
      slug: "emotional-intelligence",
      title: { en: "Emotional Intelligence", mn: "Сэтгэл хөдлөлийн оюун ухаан" },
      summary: {
        en: "Emotional intelligence is the ability to perceive, understand and manage emotions in yourself and others.",
        mn: "Сэтгэл хөдлөлийн оюун ухаан бол өөрийн болон бусдын сэтгэл хөдлөлийг мэдрэх, ойлгох, зохицуулах чадвар.",
      },
      points: {
        en: [
          "It includes perceiving, using, understanding and managing emotions.",
          "These skills can be practiced — for example, by labeling feelings precisely.",
          "Empathy means understanding someone's view, not necessarily agreeing.",
        ],
        mn: [
          "Сэтгэл хөдлөлийг мэдрэх, ашиглах, ойлгох, зохицуулах чадварыг багтаадаг.",
          "Эдгээр ур чадварыг дадлагажуулж болно — жишээ нь мэдрэмжээ нарийн нэрлэх.",
          "Өрөвч сэтгэл гэдэг нь бусдын байр суурийг ойлгох, заавал санал нийлэх биш.",
        ],
      },
      refs: ["salovey1990", "gross2015"],
    },
    {
      slug: "cbt",
      title: { en: "Cognitive Behavioral Therapy (CBT)", mn: "Танин мэдэхүй-зан үйлийн эмчилгээ (CBT)" },
      summary: {
        en: "CBT is a structured, evidence-based therapy that works on the links between thoughts, feelings and behaviors.",
        mn: "CBT бол бодол, мэдрэмж, зан үйлийн хоорондын холбоон дээр ажилладаг, бүтэцтэй, нотолгоонд суурилсан эмчилгээ.",
      },
      points: {
        en: [
          "CBT has been tested in many trials for anxiety, depression and other conditions.",
          "Common tools include thought records and gradual exposure.",
          "CBT is delivered by trained therapists; self-help materials can complement it.",
        ],
        mn: [
          "CBT-г түгшүүр, сэтгэл гутрал болон бусад асуудалд олон судалгаагаар туршсан.",
          "Түгээмэл хэрэгсэлд бодлын тэмдэглэл, аажмаар ойртох дасгал орно.",
          "CBT-г сургагдсан эмчилгээч хийдэг; өөртөө туслах материал үүнийг нөхөж болно.",
        ],
      },
      refs: ["hofmann2012"],
    },
    {
      slug: "dbt",
      title: { en: "Dialectical Behavior Therapy (DBT)", mn: "Диалектик зан үйлийн эмчилгээ (DBT)" },
      summary: {
        en: "DBT combines CBT with mindfulness and acceptance, teaching skills for intense emotions and relationships.",
        mn: "DBT нь CBT-г анхааралтай байдал ба хүлээн зөвшөөрөлттэй хослуулж, хүчтэй сэтгэл хөдлөл, харилцааны ур чадварыг заадаг.",
      },
      points: {
        en: [
          "Developed by Marsha Linehan, originally for people with chronic suicidal behavior.",
          "Four skill areas: mindfulness, distress tolerance, emotion regulation, interpersonal effectiveness.",
          "Full DBT programs are delivered by trained clinical teams.",
        ],
        mn: [
          "Марша Линехан боловсруулсан бөгөөд анх архаг амиа хорлох зан үйлтэй хүмүүст зориулсан.",
          "Дөрвөн ур чадварын чиглэл: анхааралтай байдал, зовлонг тэвчих, сэтгэл хөдлөл зохицуулах, харилцааны үр нөлөө.",
          "Бүрэн DBT хөтөлбөрийг сургагдсан эмнэлзүйн баг явуулдаг.",
        ],
      },
      refs: ["linehan1993"],
    },
    {
      slug: "mindfulness",
      title: { en: "Mindfulness", mn: "Анхааралтай байдал (Mindfulness)" },
      summary: {
        en: "Mindfulness is paying attention to the present moment on purpose, without judgment.",
        mn: "Анхааралтай байдал гэдэг нь одоо мөчид зориудаар, шүүмжлэлгүйгээр анхаарал хандуулах явдал.",
      },
      points: {
        en: [
          "Mindfulness-based programs show benefits for stress, anxiety and depression.",
          "Even short daily practice can be a starting point.",
          "It is a skill — wandering attention is normal; gently return to the present.",
        ],
        mn: [
          "Анхааралтай байдалд суурилсан хөтөлбөрүүд стресс, түгшүүр, сэтгэл гутралд үр ашигтай.",
          "Өдөр бүрийн богино дасгал ч эхлэл болж чадна.",
          "Энэ бол ур чадвар — анхаарал сарних нь хэвийн; одоо мөч рүүгээ зөөлөн буцаарай.",
        ],
      },
      refs: ["khoury2013", "kabatzinn1990"],
    },
    {
      slug: "psychotherapy",
      title: { en: "Psychotherapy", mn: "Сэтгэл засал" },
      summary: {
        en: "Psychotherapy is a collaborative treatment with a trained professional. The quality of the therapeutic relationship matters a lot.",
        mn: "Сэтгэл засал бол сургагдсан мэргэжилтэнтэй хамтран хийдэг эмчилгээ. Эмчилгээний харилцааны чанар маш чухал.",
      },
      points: {
        en: [
          "Many approaches exist: CBT, psychodynamic, humanistic, family systems and more.",
          "The working alliance between client and therapist predicts outcomes.",
          "Check that a therapist is qualified and licensed.",
        ],
        mn: [
          "CBT, психодинамик, хүмүүнлэг, гэр бүлийн систем гэх мэт олон хандлага бий.",
          "Үйлчлүүлэгч ба эмчилгээчийн хамтын ажиллагаа үр дүнг урьдчилан таамагладаг.",
          "Эмчилгээч мэргэшсэн, тусгай зөвшөөрөлтэй эсэхийг шалгаарай.",
        ],
      },
      refs: ["wampold2015"],
    },
  ],
};

const growth: Section = {
  key: "growth",
  navKey: "growth",
  icon: "Sprout",
  title: { en: "Personal Growth", mn: "Хувь хүний хөгжил" },
  intro: {
    en: "Practical, research-informed tools to build habits, focus, confidence and better decisions.",
    mn: "Дадал, төвлөрөл, өөртөө итгэх итгэл, зөв шийдвэр гаргалтыг бүтээх судалгаанд суурилсан практик хэрэгслүүд.",
  },
  topics: [
    {
      slug: "self-awareness",
      title: { en: "Self-awareness", mn: "Өөрийгөө танин мэдэхүй" },
      summary: { en: "Know your values, strengths and patterns so you can choose your direction.", mn: "Чиглэлээ сонгохын тулд үнэт зүйл, давуу тал, хэв маягаа мэдээрэй." },
      points: {
        en: ["Write down your top five values.", "Notice which situations energize or drain you.", "Review your week for recurring patterns."],
        mn: ["Хамгийн чухал таван үнэт зүйлээ бичээрэй.", "Ямар нөхцөл танд эрч хүч өгдөг, эсвэл ядраадгийг анзаараарай.", "Долоо хоногоо эргэн харж давтагддаг хэв маягийг олоорой."],
      },
      exercise: {
        en: "Each evening this week, write one sentence: \"Today I felt most like myself when…\"",
        mn: "Энэ долоо хоногийн орой бүр нэг өгүүлбэр бичээрэй: «Өнөөдөр би хамгийн өөрийнхөөрөө байсан үе бол…»",
      },
      refs: ["neff2003"],
    },
    {
      slug: "self-confidence",
      title: { en: "Self-confidence", mn: "Өөртөө итгэх итгэл" },
      summary: { en: "Confidence grows from experiences of mastery — doing hard things in small steps.", mn: "Итгэл нь амжилтын туршлагаас — хэцүү зүйлийг жижиг алхмаар хийхээс өсдөг." },
      points: {
        en: ["Mastery experiences are the strongest source of self-efficacy.", "Seeing similar people succeed also builds belief.", "Self-compassion supports confidence after setbacks."],
        mn: ["Амжилттай хийсэн туршлага бол өөрийн чадамжийн итгэлийн хамгийн хүчтэй эх сурвалж.", "Өөртэй тань адил хүмүүсийн амжилтыг харах нь итгэлийг нэмдэг.", "Бүтэлгүйтлийн дараа өөрийгөө энэрэх нь итгэлийг дэмждэг."],
      },
      exercise: { en: "Pick one skill and define a step small enough to succeed at today.", mn: "Нэг ур чадвар сонгож, өнөөдөр амжилттай хийж чадахуйц жижиг алхам тодорхойлоорой." },
      refs: ["bandura1977", "neff2003"],
    },
    {
      slug: "mindset",
      title: { en: "Mindset", mn: "Сэтгэлгээний хандлага" },
      summary: { en: "Seeing abilities as developable encourages learning from mistakes and effort.", mn: "Чадварыг хөгжүүлж болно гэж үзэх нь алдаа ба хичээл зүтгэлээс суралцахыг дэмждэг." },
      points: {
        en: ["Treat mistakes as information, not verdicts.", "Add \"yet\": \"I can't do this yet.\"", "Praise strategies and effort, not fixed talent."],
        mn: ["Алдааг шийдвэр биш, мэдээлэл гэж хүлээн ав.", "«Одоохондоо» гэж нэм: «Би үүнийг одоохондоо чадахгүй.»", "Төрөлхийн авьяас биш, арга барил ба хичээл зүтгэлийг магт."],
      },
      exercise: { en: "Rewrite one self-critical thought using the word \"yet\".", mn: "Өөрийгөө шүүмжилсэн нэг бодлоо «одоохондоо» гэдэг үгээр дахин бичээрэй." },
      refs: ["dweck2006"],
    },
    {
      slug: "goal-setting",
      title: { en: "Goal Setting", mn: "Зорилго тавих" },
      summary: { en: "Specific, challenging goals with feedback lead to better performance than \"do your best\".", mn: "Тодорхой, сорилттой, эргэх холбоотой зорилго нь «чадлаараа хий»-ээс илүү үр дүнтэй." },
      points: {
        en: ["Make goals specific and measurable.", "Use \"if–then\" plans: If it's 7pm, then I study for 30 minutes.", "Track progress to get feedback."],
        mn: ["Зорилгоо тодорхой, хэмжигдэхүйц болго.", "«Хэрэв–тэгвэл» төлөвлөгөө ашигла: Хэрэв 19 цаг болбол 30 минут хичээллэнэ.", "Ахицаа хянаж эргэх холбоо ав."],
      },
      exercise: { en: "Write one goal as an if–then plan with a time and place.", mn: "Нэг зорилгоо цаг, газартай «хэрэв–тэгвэл» төлөвлөгөө болгон бичээрэй." },
      refs: ["locke2002", "gollwitzer1999"],
    },
    {
      slug: "productivity",
      title: { en: "Productivity", mn: "Бүтээмж" },
      summary: { en: "Productivity is about focused attention on what matters, not doing more things.", mn: "Бүтээмж гэдэг нь илүү олон зүйл хийх биш, чухал зүйлдээ төвлөрөх явдал." },
      points: {
        en: ["Single-tasking beats constant switching.", "Plan your top three tasks for tomorrow.", "Protect sleep — tired brains make more errors."],
        mn: ["Нэг ажилд төвлөрөх нь байнга шилжихээс илүү.", "Маргаашийн хамгийн чухал гурван ажлаа төлөвлө.", "Нойроо хамгаал — ядарсан тархи илүү их алддаг."],
      },
      exercise: { en: "Work for 25 minutes with notifications off, then take a 5-minute break.", mn: "Мэдэгдлээ унтрааж 25 минут ажиллаад 5 минут амраарай." },
      refs: ["ophir2009", "walker2004"],
    },
    {
      slug: "time-management",
      title: { en: "Time Management", mn: "Цагийн менежмент" },
      summary: { en: "Managing time is mostly managing priorities and energy.", mn: "Цагаа удирдах гэдэг нь ихэвчлэн тэргүүлэх чиглэл ба эрч хүчээ удирдах явдал." },
      points: {
        en: ["Separate urgent from important.", "Schedule demanding work at your best time of day.", "Leave buffers — tasks usually take longer than planned."],
        mn: ["Яаралтай ба чухлыг ялга.", "Хүнд ажлаа өдрийн хамгийн сэргэг үедээ төлөвлө.", "Нөөц цаг үлдээ — ажил ихэвчлэн төлөвлөснөөс удаан үргэлжилдэг."],
      },
      exercise: { en: "Sort today's tasks into urgent/important quadrants.", mn: "Өнөөдрийн ажлуудаа яаралтай/чухал гэсэн дөрвөн хэсэгт ангилаарай." },
      refs: ["kahneman2011"],
    },
    {
      slug: "motivation",
      title: { en: "Motivation", mn: "Сэдэл" },
      summary: { en: "Lasting motivation grows when we feel autonomy, competence and connection.", mn: "Удаан хадгалагдах сэдэл нь бие даасан байдал, чадамж, холбоог мэдрэх үед өсдөг." },
      points: {
        en: ["Connect tasks to values you care about.", "Choose challenges that match your skill level.", "Work alongside others for accountability."],
        mn: ["Ажлаа өөрийн үнэлдэг зүйлтэй холбо.", "Чадвартаа тохирсон сорилт сонго.", "Хариуцлагатай байхын тулд бусадтай хамт ажилла."],
      },
      exercise: { en: "For one task you avoid, write why it matters to you personally.", mn: "Зайлсхийдэг нэг ажлынхаа хувьд энэ нь танд яагаад чухал болохыг бичээрэй." },
      refs: ["ryan2000"],
    },
    {
      slug: "habits",
      title: { en: "Habits", mn: "Дадал" },
      summary: { en: "Habits form through repetition in a stable context. On average it takes about two months — with wide variation.", mn: "Дадал тогтвортой орчинд давтагдсаар бий болдог. Дунджаар хоёр сар орчим — гэхдээ хүн бүрт харилцан адилгүй." },
      points: {
        en: ["In one study, automaticity took 18 to 254 days (median 66).", "Attach the new habit to an existing cue.", "Missing one day does not ruin habit formation."],
        mn: ["Нэг судалгаанд автомат болоход 18-254 хоног (медиан 66) зарцуулсан.", "Шинэ дадлаа одоо байгаа дохиотой холбо.", "Нэг өдөр алгасах нь дадал тогтоохыг сүйтгэхгүй."],
      },
      exercise: { en: "Complete: \"After I ___, I will ___.\"", mn: "Нөхөж бичээрэй: «Би ___-ны дараа ___ хийнэ.»" },
      refs: ["lally2010", "gollwitzer1999"],
    },
    {
      slug: "emotional-intelligence",
      title: { en: "Emotional Intelligence", mn: "Сэтгэл хөдлөлийн оюун ухаан" },
      summary: { en: "Recognizing and managing emotions improves communication and decision-making.", mn: "Сэтгэл хөдлөлөө таньж, зохицуулах нь харилцаа ба шийдвэр гаргалтыг сайжруулдаг." },
      points: {
        en: ["Name the feeling precisely.", "Pause before reacting.", "Ask others how they feel instead of assuming."],
        mn: ["Мэдрэмжээ нарийн нэрлэ.", "Хариу үйлдэл хийхээсээ өмнө түр зогс.", "Таамаглахын оронд бусдаас мэдрэмжийг нь асуу."],
      },
      exercise: { en: "Three times today, pause and name your emotion in one word.", mn: "Өнөөдөр гурван удаа зогсоод сэтгэл хөдлөлөө нэг үгээр нэрлээрэй." },
      refs: ["salovey1990", "gross2015"],
    },
    {
      slug: "decision-making",
      title: { en: "Decision Making", mn: "Шийдвэр гаргалт" },
      summary: { en: "Our fast intuitive system is efficient but prone to predictable biases.", mn: "Бидний хурдан зөн совингийн систем үр ашигтай ч урьдчилан таамаглах боломжтой хэвшмэл алдаанд өртөмхий." },
      points: {
        en: ["Slow down for important, irreversible decisions.", "Consider the opposite of your first idea.", "Decide when rested — not hungry, angry or tired."],
        mn: ["Чухал, эргэлт буцалтгүй шийдвэрт удаашра.", "Анхны санааныхаа эсрэгийг бод.", "Амарсан үедээ шийд — өлссөн, уурласан, ядарсан үедээ биш."],
      },
      exercise: { en: "For your next decision, list two options you haven't considered.", mn: "Дараагийн шийдвэртээ бодож үзээгүй хоёр хувилбар жагсаагаарай." },
      refs: ["kahneman2011"],
    },
    {
      slug: "communication",
      title: { en: "Communication Skills", mn: "Харилцааны ур чадвар" },
      summary: { en: "Good communication starts with listening to understand, not to reply.", mn: "Сайн харилцаа хариулахын тулд бус, ойлгохын тулд сонсохоос эхэлдэг." },
      points: {
        en: ["Reflect back what you heard before responding.", "Use \"I\" statements to express needs.", "Separate the person from the problem."],
        mn: ["Хариулахаасаа өмнө сонссоноо давтан хэл.", "Хэрэгцээгээ «Би» өгүүлбэрээр илэрхийл.", "Хүнийг асуудлаас нь салгаж хар."],
      },
      exercise: { en: "In your next conversation, summarize the other person's point before giving yours.", mn: "Дараагийн ярианд өөрийн санааг хэлэхээсээ өмнө нөгөө хүний санааг дүгнэж хэлээрэй." },
      refs: ["holtlunstad2010"],
    },
    {
      slug: "discipline",
      title: { en: "Discipline", mn: "Сахилга бат" },
      summary: { en: "Self-control works best when you design your environment so the right choice is easy.", mn: "Өөрийгөө хянах нь зөв сонголтыг хялбар болгох орчин бүрдүүлсэн үед хамгийн сайн ажилладаг." },
      points: {
        en: ["Remove temptations instead of resisting them.", "Plan ahead for obstacles.", "Habits reduce the need for willpower."],
        mn: ["Уруу таталтыг эсэргүүцэхийн оронд зайлуул.", "Саад бэрхшээлийг урьдчилан төлөвлө.", "Дадал хүсэл зоригийн хэрэгцээг бууруулдаг."],
      },
      exercise: { en: "Move your phone to another room during study time today.", mn: "Өнөөдөр хичээл хийх үедээ утсаа өөр өрөөнд аваачаарай." },
      refs: ["gollwitzer1999", "lally2010"],
    },
    {
      slug: "personal-growth",
      title: { en: "Personal Growth", mn: "Хувийн өсөлт" },
      summary: { en: "Growth is a long-term process of learning, reflection and meaningful connection.", mn: "Өсөлт бол суралцах, эргэцүүлэх, утга учиртай холбооны урт хугацааны үйл явц." },
      points: {
        en: ["Learn continuously — curiosity is a skill.", "Reflect regularly on what is working.", "Invest in relationships that support you."],
        mn: ["Тасралтгүй суралц — сониуч зан бол ур чадвар.", "Юу үр дүнтэй байгааг тогтмол эргэцүүл.", "Таныг дэмждэг харилцаанд хөрөнгө оруул."],
      },
      exercise: { en: "Write one thing you learned this month and how it changed you.", mn: "Энэ сард сурсан нэг зүйл, энэ нь таныг хэрхэн өөрчилснийг бичээрэй." },
      refs: ["ryan2000", "dweck2006"],
    },
  ],
};

const wellness: Section = {
  key: "wellness",
  navKey: "wellness",
  icon: "Leaf",
  title: { en: "Wellness", mn: "Эрүүл амьдрал" },
  intro: {
    en: "Sleep, nutrition, movement and stress — the evidence-based foundations of a healthy body and mind.",
    mn: "Нойр, хооллолт, хөдөлгөөн, стресс — эрүүл бие, сэтгэлийн нотолгоонд суурилсан үндэс.",
  },
  topics: [
    {
      slug: "sleep",
      title: { en: "Sleep and Recovery", mn: "Нойр ба сэргэлт" },
      summary: { en: "Adults are recommended at least 7 hours of sleep; teenagers need more. Sleep supports memory, mood and health.", mn: "Насанд хүрэгчдэд дор хаяж 7 цаг унтахыг зөвлөдөг; өсвөр насныханд илүү хэрэгтэй. Нойр санах ой, сэтгэл санаа, эрүүл мэндийг дэмждэг." },
      points: {
        en: ["Keep a regular sleep and wake time, including weekends.", "Screens and light late at night can delay sleep.", "Persistent insomnia deserves professional help."],
        mn: ["Амралтын өдрүүдэд ч тогтмол унтаж, сэрэх цагтай бай.", "Оройтсон дэлгэц ба гэрэл нойрыг хойшлуулж болно.", "Удаан үргэлжилсэн нойргүйдэлд мэргэжлийн тусламж хэрэгтэй."],
      },
      refs: ["watson2015", "hirshkowitz2015", "cain2010", "walker2004"],
    },
    {
      slug: "nutrition",
      title: { en: "Nutrition", mn: "Хооллолт" },
      summary: { en: "A varied diet rich in vegetables, fruit, legumes and whole grains supports body and brain.", mn: "Хүнсний ногоо, жимс, буурцагт ургамал, үр тариагаар баялаг олон төрлийн хоол бие ба тархийг дэмждэг." },
      points: {
        en: ["Limit free sugars and salt.", "Dietary improvement was associated with reduced depressive symptoms in one trial.", "Special diets should be planned with a qualified professional."],
        mn: ["Чөлөөт сахар ба давсыг хязгаарла.", "Нэг судалгаанд хоол хүнсээ сайжруулах нь сэтгэл гутралын шинж буурахтай холбоотой байсан.", "Тусгай хоолны дэглэмийг мэргэжилтэнтэй хамт төлөвлө."],
      },
      refs: ["whoDiet", "jacka2017"],
    },
    {
      slug: "exercise",
      title: { en: "Exercise", mn: "Дасгал хөдөлгөөн" },
      summary: { en: "WHO recommends adults get 150–300 minutes of moderate activity per week; adolescents an average of 60 minutes a day.", mn: "ДЭМБ насанд хүрэгчдэд долоо хоногт 150–300 минут дунд зэргийн хөдөлгөөн, өсвөр насныханд өдөрт дунджаар 60 минут хөдлөхийг зөвлөдөг." },
      points: {
        en: ["Any movement is better than none.", "Add muscle-strengthening activities at least twice a week.", "Exercise is linked to better mood and memory."],
        mn: ["Ямар ч хөдөлгөөн хөдлөхгүй байхаас дээр.", "Долоо хоногт дор хаяж хоёр удаа булчин чангалах дасгал нэм.", "Дасгал хөдөлгөөн сэтгэл санаа, санах ой сайжрахтай холбоотой."],
      },
      refs: ["bull2020", "whoActivity", "erickson2011"],
    },
    {
      slug: "mental-wellness",
      title: { en: "Mental Wellness", mn: "Сэтгэцийн сайн сайхан байдал" },
      summary: { en: "Mental health is more than the absence of illness — it includes coping, connection and meaning.", mn: "Сэтгэцийн эрүүл мэнд гэдэг нь өвчингүй байхаас илүү — даван туулах, холбоо, утга учрыг багтаадаг." },
      points: {
        en: ["Stay connected with people you trust.", "Notice early warning signs like withdrawal or poor sleep.", "Seeking help is a sign of strength."],
        mn: ["Итгэдэг хүмүүстэйгээ холбоотой бай.", "Тусгаарлах, муу унтах зэрэг эрт дохиог анзаар.", "Тусламж хүсэх нь хүч чадлын шинж."],
      },
      refs: ["whoAdolescent", "holtlunstad2010"],
    },
    {
      slug: "physical-health",
      title: { en: "Physical Health", mn: "Бие махбодын эрүүл мэнд" },
      summary: { en: "Body and mind are connected: physical illness affects mood, and stress affects the body.", mn: "Бие ба сэтгэл холбоотой: бие махбодын өвчин сэтгэл санаанд, стресс биед нөлөөлдөг." },
      points: {
        en: ["Regular check-ups catch problems early.", "Long sitting time is linked to health risks — break it up.", "Alcohol and smoking harm both brain and body."],
        mn: ["Тогтмол үзлэг асуудлыг эрт илрүүлдэг.", "Удаан суух нь эрүүл мэндийн эрсдэлтэй холбоотой — завсарлага ав.", "Архи, тамхи тархи болон биед аль алинд хортой."],
      },
      refs: ["bull2020", "mcewen1998"],
    },
    {
      slug: "stress-management",
      title: { en: "Stress Management", mn: "Стрессийг удирдах" },
      summary: { en: "You can't remove all stress, but you can build recovery into your day.", mn: "Бүх стрессийг арилгах боломжгүй ч өдөртөө сэргэх цаг гаргаж болно." },
      points: {
        en: ["Slow breathing can calm the stress response.", "Break big problems into the next small action.", "Talk to someone — social support buffers stress."],
        mn: ["Удаан амьсгал стрессийн хариу урвалыг тайвшруулж чадна.", "Том асуудлыг дараагийн жижиг алхам болгон хуваа.", "Хэн нэгэнтэй ярь — нийгмийн дэмжлэг стрессийг зөөлрүүлдэг."],
      },
      refs: ["zaccaro2018", "ma2017", "mcewen1998"],
    },
    {
      slug: "digital-wellness",
      title: { en: "Digital Wellness", mn: "Дижитал эрүүл мэнд" },
      summary: { en: "Technology is a tool. Healthy use means it serves your goals rather than pulling your attention.", mn: "Технологи бол хэрэгсэл. Эрүүл хэрэглээ гэдэг нь анхаарлыг тань татах биш, зорилгод тань үйлчлэх явдал." },
      points: {
        en: ["Turn off non-essential notifications.", "Keep screens out of the bedroom at night.", "Notice how specific apps make you feel."],
        mn: ["Шаардлагагүй мэдэгдлүүдийг унтраа.", "Шөнө унтлагын өрөөнд дэлгэц бүү оруул.", "Тодорхой аппууд танд ямар мэдрэмж төрүүлдгийг анзаар."],
      },
      refs: ["cain2010", "ophir2009"],
    },
    {
      slug: "hormones-emotions",
      title: { en: "Hormones and Emotions", mn: "Даавар ба сэтгэл хөдлөл" },
      summary: { en: "Hormones like cortisol and adrenaline link emotional states with body changes.", mn: "Кортизол, адреналин зэрэг даавар сэтгэл хөдлөлийн төлөвийг биеийн өөрчлөлттэй холбодог." },
      points: {
        en: ["The stress response releases adrenaline quickly and cortisol over minutes.", "Sleep loss and chronic stress disrupt hormonal rhythms.", "Hormonal conditions should be assessed by a doctor."],
        mn: ["Стрессийн хариу урвал адреналиныг хурдан, кортизолыг хэдэн минутын дотор ялгаруулдаг.", "Нойргүйдэл ба архаг стресс дааврын хэмнэлийг алдагдуулдаг.", "Дааврын эмгэгийг эмч үнэлэх ёстой."],
      },
      refs: ["mcewen1998", "sapolsky2004"],
    },
    {
      slug: "healthy-lifestyle",
      title: { en: "Healthy Lifestyle", mn: "Эрүүл амьдралын хэв маяг" },
      summary: { en: "Small, consistent choices in sleep, food, movement and connection add up over time.", mn: "Нойр, хоол, хөдөлгөөн, харилцааны жижиг, тогтмол сонголтууд цаг хугацааны явцад нэмэгддэг." },
      points: {
        en: ["Start with one change at a time.", "Make healthy options the easy default.", "Celebrate consistency, not perfection."],
        mn: ["Нэг удаад нэг өөрчлөлтөөс эхэл.", "Эрүүл сонголтыг хялбар, анхдагч болго.", "Төгс байдлыг биш, тогтвортой байдлыг тэмдэглэ."],
      },
      refs: ["lally2010", "whoActivity", "whoDiet"],
    },
    {
      slug: "work-life-balance",
      title: { en: "Work-Life Balance", mn: "Ажил ба амьдралын тэнцвэр" },
      summary: { en: "Burnout results from chronic workplace stress that has not been successfully managed.", mn: "Мэргэжлийн ядаргаа (burnout) нь амжилттай зохицуулагдаагүй архаг ажлын стрессээс үүсдэг." },
      points: {
        en: ["Signs include exhaustion, cynicism and reduced effectiveness.", "Set boundaries around work hours and messages.", "Rest is part of performance, not the opposite."],
        mn: ["Шинж тэмдэгт ядрах, хайхрамжгүй болох, үр дүн буурах орно.", "Ажлын цаг, мессежийн хил хязгаар тогтоо.", "Амралт бол гүйцэтгэлийн эсрэг биш, нэг хэсэг нь."],
      },
      refs: ["whoBurnout", "mcewen1998"],
    },
  ],
};

export const sections: Record<SectionKey, Section> = {
  "brain-science": brainScience,
  psychology,
  growth,
  wellness,
};

export const sectionList: Section[] = [brainScience, psychology, growth, wellness];

export function getTopic(section: SectionKey, slug: string) {
  return sections[section].topics.find((t) => t.slug === slug);
}
