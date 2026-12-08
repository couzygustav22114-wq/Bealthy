/**
 * Central registry of scientific references.
 * Every entry is a real, published source. Add new sources here and refer to them by id.
 * Prefer DOIs; official pages for organizations (WHO, NIMH).
 */
export type Reference = { id: string; text: string; url?: string };

const doi = (d: string) => `https://doi.org/${d}`;

export const references: Record<string, Reference> = {
  kandel2021: { id: "kandel2021", text: "Kandel ER, Koester JD, Mack SH, Siegelbaum SA. Principles of Neural Science. 6th ed. McGraw Hill; 2021." },
  purves2018: { id: "purves2018", text: "Purves D, et al. Neuroscience. 6th ed. Oxford University Press; 2018." },
  azevedo2009: {
    id: "azevedo2009",
    text: "Azevedo FA, et al. Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain. J Comp Neurol. 2009;513(5):532-541.",
    url: doi("10.1002/cne.21974"),
  },
  scoville1957: {
    id: "scoville1957",
    text: "Scoville WB, Milner B. Loss of recent memory after bilateral hippocampal lesions. J Neurol Neurosurg Psychiatry. 1957;20(1):11-21.",
    url: doi("10.1136/jnnp.20.1.11"),
  },
  ledoux2000: { id: "ledoux2000", text: "LeDoux JE. Emotion circuits in the brain. Annu Rev Neurosci. 2000;23:155-184.", url: doi("10.1146/annurev.neuro.23.1.155") },
  damasio1994: {
    id: "damasio1994",
    text: "Damasio H, et al. The return of Phineas Gage: clues about the brain from the skull of a famous patient. Science. 1994;264(5162):1102-1105.",
    url: doi("10.1126/science.8178168"),
  },
  gogtay2004: {
    id: "gogtay2004",
    text: "Gogtay N, et al. Dynamic mapping of human cortical development during childhood through early adulthood. PNAS. 2004;101(21):8174-8179.",
    url: doi("10.1073/pnas.0402680101"),
  },
  bliss1973: {
    id: "bliss1973",
    text: "Bliss TV, Lømo T. Long-lasting potentiation of synaptic transmission in the dentate area of the anaesthetized rabbit following stimulation of the perforant path. J Physiol. 1973;232(2):331-356.",
    url: doi("10.1113/jphysiol.1973.sp010273"),
  },
  hebb1949: { id: "hebb1949", text: "Hebb DO. The Organization of Behavior: A Neuropsychological Theory. Wiley; 1949." },
  schultz1997: {
    id: "schultz1997",
    text: "Schultz W, Dayan P, Montague PR. A neural substrate of prediction and reward. Science. 1997;275(5306):1593-1599.",
    url: doi("10.1126/science.275.5306.1593"),
  },
  miller1956: {
    id: "miller1956",
    text: "Miller GA. The magical number seven, plus or minus two: some limits on our capacity for processing information. Psychol Rev. 1956;63(2):81-97.",
    url: doi("10.1037/h0043158"),
  },
  cowan2001: {
    id: "cowan2001",
    text: "Cowan N. The magical number 4 in short-term memory: a reconsideration of mental storage capacity. Behav Brain Sci. 2001;24(1):87-114.",
    url: doi("10.1017/S0140525X01003922"),
  },
  cepeda2006: {
    id: "cepeda2006",
    text: "Cepeda NJ, et al. Distributed practice in verbal recall tasks: a review and quantitative synthesis. Psychol Bull. 2006;132(3):354-380.",
    url: doi("10.1037/0033-2909.132.3.354"),
  },
  roediger2006: {
    id: "roediger2006",
    text: "Roediger HL, Karpicke JD. Test-enhanced learning: taking memory tests improves long-term retention. Psychol Sci. 2006;17(3):249-255.",
    url: doi("10.1111/j.1467-9280.2006.01693.x"),
  },
  neisser1996: {
    id: "neisser1996",
    text: "Neisser U, et al. Intelligence: knowns and unknowns. Am Psychol. 1996;51(2):77-101.",
    url: doi("10.1037/0003-066X.51.2.77"),
  },
  stroop1935: {
    id: "stroop1935",
    text: "Stroop JR. Studies of interference in serial verbal reactions. J Exp Psychol. 1935;18(6):643-662.",
    url: doi("10.1037/h0054651"),
  },
  ophir2009: {
    id: "ophir2009",
    text: "Ophir E, Nass C, Wagner AD. Cognitive control in media multitaskers. PNAS. 2009;106(37):15583-15587.",
    url: doi("10.1073/pnas.0903620106"),
  },
  killingsworth2010: {
    id: "killingsworth2010",
    text: "Killingsworth MA, Gilbert DT. A wandering mind is an unhappy mind. Science. 2010;330(6006):932.",
    url: doi("10.1126/science.1192439"),
  },
  walker2004: {
    id: "walker2004",
    text: "Walker MP, Stickgold R. Sleep-dependent learning and memory consolidation. Neuron. 2004;44(1):121-133.",
    url: doi("10.1016/j.neuron.2004.08.031"),
  },
  xie2013: {
    id: "xie2013",
    text: "Xie L, et al. Sleep drives metabolite clearance from the adult brain. Science. 2013;342(6156):373-377.",
    url: doi("10.1126/science.1241224"),
  },
  watson2015: {
    id: "watson2015",
    text: "Watson NF, et al. Recommended amount of sleep for a healthy adult: a joint consensus statement of the AASM and Sleep Research Society. Sleep. 2015;38(6):843-844.",
    url: doi("10.5665/sleep.4716"),
  },
  hirshkowitz2015: {
    id: "hirshkowitz2015",
    text: "Hirshkowitz M, et al. National Sleep Foundation's sleep time duration recommendations: methodology and results summary. Sleep Health. 2015;1(1):40-43.",
    url: doi("10.1016/j.sleh.2014.12.010"),
  },
  cain2010: {
    id: "cain2010",
    text: "Cain N, Gradisar M. Electronic media use and sleep in school-aged children and adolescents: a review. Sleep Med. 2010;11(8):735-742.",
    url: doi("10.1016/j.sleep.2010.02.006"),
  },
  erickson2011: {
    id: "erickson2011",
    text: "Erickson KI, et al. Exercise training increases size of hippocampus and improves memory. PNAS. 2011;108(7):3017-3022.",
    url: doi("10.1073/pnas.1015950108"),
  },
  bull2020: {
    id: "bull2020",
    text: "Bull FC, et al. World Health Organization 2020 guidelines on physical activity and sedentary behaviour. Br J Sports Med. 2020;54(24):1451-1462.",
    url: doi("10.1136/bjsports-2020-102955"),
  },
  jacka2017: {
    id: "jacka2017",
    text: "Jacka FN, et al. A randomised controlled trial of dietary improvement for adults with major depression (the 'SMILES' trial). BMC Med. 2017;15:23.",
    url: doi("10.1186/s12916-017-0791-y"),
  },
  mcewen1998: {
    id: "mcewen1998",
    text: "McEwen BS. Protective and damaging effects of stress mediators. N Engl J Med. 1998;338(3):171-179.",
    url: doi("10.1056/NEJM199801153380307"),
  },
  sapolsky2004: { id: "sapolsky2004", text: "Sapolsky RM. Why Zebras Don't Get Ulcers. 3rd ed. Henry Holt; 2004." },
  shonkoff2012: {
    id: "shonkoff2012",
    text: "Shonkoff JP, et al. The lifelong effects of early childhood adversity and toxic stress. Pediatrics. 2012;129(1):e232-e246.",
    url: doi("10.1542/peds.2011-2663"),
  },
  clark1986: { id: "clark1986", text: "Clark DM. A cognitive approach to panic. Behav Res Ther. 1986;24(4):461-470.", url: doi("10.1016/0005-7967(86)90011-2") },
  hofmann2012: {
    id: "hofmann2012",
    text: "Hofmann SG, et al. The efficacy of cognitive behavioral therapy: a review of meta-analyses. Cognit Ther Res. 2012;36(5):427-440.",
    url: doi("10.1007/s10608-012-9476-1"),
  },
  linehan1993: { id: "linehan1993", text: "Linehan MM. Cognitive-Behavioral Treatment of Borderline Personality Disorder. Guilford Press; 1993." },
  khoury2013: {
    id: "khoury2013",
    text: "Khoury B, et al. Mindfulness-based therapy: a comprehensive meta-analysis. Clin Psychol Rev. 2013;33(6):763-771.",
    url: doi("10.1016/j.cpr.2013.05.005"),
  },
  kabatzinn1990: { id: "kabatzinn1990", text: "Kabat-Zinn J. Full Catastrophe Living. Delacorte; 1990." },
  simons2016: {
    id: "simons2016",
    text: "Simons DJ, Boot WR, Charness N, et al. Do \"brain-training\" programs work? Psychol Sci Public Interest. 2016;17(3):103-186.",
    url: doi("10.1177/1529100616661983"),
  },
  segal2013: { id: "segal2013", text: "Segal ZV, Williams JMG, Teasdale JD. Mindfulness-Based Cognitive Therapy for Depression. 2nd ed. Guilford Press; 2013." },
  wampold2015: { id: "wampold2015", text: "Wampold BE, Imel ZE. The Great Psychotherapy Debate. 2nd ed. Routledge; 2015." },
  gross2015: {
    id: "gross2015",
    text: "Gross JJ. Emotion regulation: current status and future prospects. Psychol Inq. 2015;26(1):1-26.",
    url: doi("10.1080/1047840X.2014.940781"),
  },
  salovey1990: {
    id: "salovey1990",
    text: "Salovey P, Mayer JD. Emotional intelligence. Imagination, Cognition and Personality. 1990;9(3):185-211.",
    url: doi("10.2190/DUGG-P24E-52WK-6CDG"),
  },
  goldberg1990: {
    id: "goldberg1990",
    text: "Goldberg LR. An alternative \"description of personality\": the Big-Five factor structure. J Pers Soc Psychol. 1990;59(6):1216-1229.",
    url: doi("10.1037/0022-3514.59.6.1216"),
  },
  donnellan2006: {
    id: "donnellan2006",
    text: "Donnellan MB, et al. The Mini-IPIP scales: tiny-yet-effective measures of the Big Five factors of personality. Psychol Assess. 2006;18(2):192-203.",
    url: doi("10.1037/1040-3590.18.2.192"),
  },
  bowlby1969: { id: "bowlby1969", text: "Bowlby J. Attachment and Loss. Vol. 1: Attachment. Basic Books; 1969." },
  hazan1987: {
    id: "hazan1987",
    text: "Hazan C, Shaver P. Romantic love conceptualized as an attachment process. J Pers Soc Psychol. 1987;52(3):511-524.",
    url: doi("10.1037/0022-3514.52.3.511"),
  },
  holtlunstad2010: {
    id: "holtlunstad2010",
    text: "Holt-Lunstad J, Smith TB, Layton JB. Social relationships and mortality risk: a meta-analytic review. PLoS Med. 2010;7(7):e1000316.",
    url: doi("10.1371/journal.pmed.1000316"),
  },
  bandura1977: {
    id: "bandura1977",
    text: "Bandura A. Self-efficacy: toward a unifying theory of behavioral change. Psychol Rev. 1977;84(2):191-215.",
    url: doi("10.1037/0033-295X.84.2.191"),
  },
  neff2003: { id: "neff2003", text: "Neff KD. Self-compassion: an alternative conceptualization of a healthy attitude toward oneself. Self Identity. 2003;2(2):85-101.", url: doi("10.1080/15298860309032") },
  dweck2006: { id: "dweck2006", text: "Dweck CS. Mindset: The New Psychology of Success. Random House; 2006." },
  ryan2000: {
    id: "ryan2000",
    text: "Ryan RM, Deci EL. Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. Am Psychol. 2000;55(1):68-78.",
    url: doi("10.1037/0003-066X.55.1.68"),
  },
  locke2002: {
    id: "locke2002",
    text: "Locke EA, Latham GP. Building a practically useful theory of goal setting and task motivation. Am Psychol. 2002;57(9):705-717.",
    url: doi("10.1037/0003-066X.57.9.705"),
  },
  gollwitzer1999: {
    id: "gollwitzer1999",
    text: "Gollwitzer PM. Implementation intentions: strong effects of simple plans. Am Psychol. 1999;54(7):493-503.",
    url: doi("10.1037/0003-066X.54.7.493"),
  },
  lally2010: {
    id: "lally2010",
    text: "Lally P, et al. How are habits formed: modelling habit formation in the real world. Eur J Soc Psychol. 2010;40(6):998-1009.",
    url: doi("10.1002/ejsp.674"),
  },
  kahneman2011: { id: "kahneman2011", text: "Kahneman D. Thinking, Fast and Slow. Farrar, Straus and Giroux; 2011." },
  ma2017: {
    id: "ma2017",
    text: "Ma X, et al. The effect of diaphragmatic breathing on attention, negative affect and stress in healthy adults. Front Psychol. 2017;8:874.",
    url: doi("10.3389/fpsyg.2017.00874"),
  },
  zaccaro2018: {
    id: "zaccaro2018",
    text: "Zaccaro A, et al. How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing. Front Hum Neurosci. 2018;12:353.",
    url: doi("10.3389/fnhum.2018.00353"),
  },
  spitzer2006: {
    id: "spitzer2006",
    text: "Spitzer RL, Kroenke K, Williams JBW, Löwe B. A brief measure for assessing generalized anxiety disorder: the GAD-7. Arch Intern Med. 2006;166(10):1092-1097.",
    url: doi("10.1001/archinte.166.10.1092"),
  },
  kroenke2001: {
    id: "kroenke2001",
    text: "Kroenke K, Spitzer RL, Williams JB. The PHQ-9: validity of a brief depression severity measure. J Gen Intern Med. 2001;16(9):606-613.",
    url: doi("10.1046/j.1525-1497.2001.016009606.x"),
  },
  cohen1983: {
    id: "cohen1983",
    text: "Cohen S, Kamarck T, Mermelstein R. A global measure of perceived stress. J Health Soc Behav. 1983;24(4):385-396.",
    url: doi("10.2307/2136404"),
  },
  whoDepression: { id: "whoDepression", text: "World Health Organization. Depressive disorder (depression) — fact sheet.", url: "https://www.who.int/news-room/fact-sheets/detail/depression" },
  whoAnxiety: { id: "whoAnxiety", text: "World Health Organization. Anxiety disorders — fact sheet.", url: "https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders" },
  whoAdolescent: { id: "whoAdolescent", text: "World Health Organization. Mental health of adolescents — fact sheet.", url: "https://www.who.int/news-room/fact-sheets/detail/adolescent-mental-health" },
  whoActivity: { id: "whoActivity", text: "World Health Organization. Physical activity — fact sheet.", url: "https://www.who.int/news-room/fact-sheets/detail/physical-activity" },
  whoDiet: { id: "whoDiet", text: "World Health Organization. Healthy diet — fact sheet.", url: "https://www.who.int/news-room/fact-sheets/detail/healthy-diet" },
  whoBurnout: {
    id: "whoBurnout",
    text: "World Health Organization. Burn-out an \"occupational phenomenon\": International Classification of Diseases. 2019.",
    url: "https://www.who.int/news/item/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases",
  },
  nimhAnxiety: { id: "nimhAnxiety", text: "National Institute of Mental Health. Anxiety disorders.", url: "https://www.nimh.nih.gov/health/topics/anxiety-disorders" },
  nimhDepression: { id: "nimhDepression", text: "National Institute of Mental Health. Depression.", url: "https://www.nimh.nih.gov/health/topics/depression" },
};

export function getRefs(ids: string[]) {
  return ids.map((id) => references[id]).filter(Boolean);
}
