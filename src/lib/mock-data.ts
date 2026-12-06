import type { Activity, Material, Profile, University } from "./types";

/** Six FICTIONAL universities. Statistics styled after the Common Data Set. */
export const UNIVERSITIES: University[] = [
  {
    id: "northfield",
    name: "Northfield University",
    state: "Massachusetts",
    ownership: "private",
    p0: 0.04,
    sat25: 1500,
    sat75: 1580,
    gpaDistribution: { "3.75-4.0": 0.94, "3.5-3.74": 0.04, "3.25-3.49": 0.015, "3.0-3.24": 0.005, "<3.0": 0 },
    importance: { gpa: 3, test: 2, activities: 3, essay: 3 },
    testPolicy: "required",
    aidPolicy: "need-blind",
    deadline: "2027-01-01",
  },
  {
    id: "lakeview",
    name: "Lakeview State University",
    state: "Ohio",
    ownership: "public",
    p0: 0.65,
    sat25: 1000,
    sat75: 1200,
    gpaDistribution: { "3.75-4.0": 0.3, "3.5-3.74": 0.25, "3.25-3.49": 0.2, "3.0-3.24": 0.15, "<3.0": 0.1 },
    importance: { gpa: 3, test: 1, activities: 1, essay: 1 },
    testPolicy: "optional",
    aidPolicy: "need-aware",
    deadline: "2027-02-01",
  },
  {
    id: "harbor",
    name: "Harbor Institute of Technology",
    state: "California",
    ownership: "private",
    p0: 0.08,
    sat25: 1480,
    sat75: 1560,
    gpaDistribution: { "3.75-4.0": 0.88, "3.5-3.74": 0.08, "3.25-3.49": 0.03, "3.0-3.24": 0.01, "<3.0": 0 },
    importance: { gpa: 3, test: 3, activities: 2, essay: 2 },
    testPolicy: "required",
    aidPolicy: "need-blind",
    deadline: "2026-11-01",
  },
  {
    id: "pinecrest",
    name: "Pinecrest College",
    state: "Vermont",
    ownership: "private",
    p0: 0.25,
    sat25: 1300,
    sat75: 1450,
    gpaDistribution: { "3.75-4.0": 0.6, "3.5-3.74": 0.25, "3.25-3.49": 0.1, "3.0-3.24": 0.04, "<3.0": 0.01 },
    importance: { gpa: 3, test: 1, activities: 2, essay: 3 },
    testPolicy: "optional",
    aidPolicy: "need-aware",
    deadline: "2027-01-15",
  },
  {
    id: "redwood",
    name: "Redwood Valley University",
    state: "Oregon",
    ownership: "public",
    p0: 0.45,
    sat25: 1150,
    sat75: 1350,
    gpaDistribution: { "3.75-4.0": 0.42, "3.5-3.74": 0.28, "3.25-3.49": 0.16, "3.0-3.24": 0.09, "<3.0": 0.05 },
    importance: { gpa: 3, test: 2, activities: 1, essay: 2 },
    testPolicy: "optional",
    aidPolicy: "need-aware",
    deadline: "2027-01-15",
  },
  {
    id: "eastbrook",
    name: "Eastbrook University",
    state: "New York",
    ownership: "private",
    p0: 0.15,
    sat25: 1400,
    sat75: 1520,
    gpaDistribution: { "3.75-4.0": 0.72, "3.5-3.74": 0.18, "3.25-3.49": 0.07, "3.0-3.24": 0.03, "<3.0": 0 },
    importance: { gpa: 3, test: 2, activities: 2, essay: 3 },
    testPolicy: "optional",
    aidPolicy: "need-blind",
    deadline: "2026-11-15",
  },
];

export const getUniversity = (id: string) => UNIVERSITIES.find((u) => u.id === id);

export const IMPORTANCE_LABEL: Record<number, string> = {
  3: "Маш чухал",
  2: "Чухал",
  1: "Харгалзан үздэг",
  0: "Харгалзахгүй",
};

export const ESSAY_CRITERIA = [
  "Бүтэц ба тодорхой байдал",
  "Тодорхой жишээ",
  "Өөрийн дуу хоолой",
  "Эргэцүүлэл ба өсөлт",
  "Хэлний чанар",
] as const;

/** «Жишээ үнэлгээ» — mock criterion scores (1–5) as if returned by an LLM. */
export const MOCK_ESSAY_SCORES = [4, 2, 3, 2, 4];

export const ESSAY_FEEDBACK: { problem: string; direction: string }[] = [
  {
    problem: "Догол мөр хоорондын шилжилт сул, гол санаа сүүлд л тодорхой болж байна.",
    direction: "Эхний хоёр өгүүлбэрт гол санаагаа тавьж, догол мөр бүрийг нэг санаанд төвлөрүүл.",
  },
  {
    problem: "Ерөнхий үг хэллэг давамгайлж, бодит нөхцөл байдал, тоо, нэр дурдагдаагүй.",
    direction: "Нэг тодорхой мөчийг сонгож, хаана, хэзээ, юу болсныг 3–4 өгүүлбэрээр харуул.",
  },
  {
    problem: "Өгүүлбэрүүд олон эсээнд тааралддаг хэвшмэл хэллэгтэй, таны өөрийн өнгө аяс сул.",
    direction: "Зөвхөн танд тохиолдсон дэлгэрэнгүй, мэдрэмжийг өөрийн үгээр бич.",
  },
  {
    problem: "Үйл явдлыг өгүүлсэн ч түүнээс юу сурсан, хэрхэн өөрчлөгдсөн нь дутуу.",
    direction: "Төгсгөлд «өмнө нь би … гэж боддог байсан, одоо …» гэсэн бүтэцтэй эргэцүүлэл нэм.",
  },
  {
    problem: "Зарим өгүүлбэр хэт урт, давталт ихтэй.",
    direction: "30-аас дээш үгтэй өгүүлбэрийг хувааж, давтагдсан үгийг ижил утгатай үгээр соль.",
  },
];

export const ACTIVITY_TYPES = [
  "Академик",
  "Шинжлэх ухаан / олимпиад",
  "Спорт",
  "Урлаг",
  "Сайн дурын ажил",
  "Ажил / дадлага",
  "Клуб",
  "Бусад",
];

export const ROLE_LABEL: Record<string, string> = {
  founder: "Үүсгэн байгуулагч",
  leader: "Удирдагч / ерөнхийлөгч",
  organizer: "Зохион байгуулагч",
  member: "Гишүүн",
  participant: "Оролцогч",
};

export const LEVEL_LABEL: Record<string, string> = {
  school: "Сургууль",
  city: "Хот",
  national: "Үндэсний",
  international: "Олон улсын",
};

export const DEMO_ESSAY = `When the power went out in our ger district last winter, I realized how many things I took for granted. It was a difficult time for everyone. My younger brother needed to finish his math homework, and our only light was a small candle. I have always been passionate about helping others and making a difference in the world. I started teaching him by candlelight, drawing fractions on the frost of the window. Soon three neighbor kids joined us, then seven. Over two months we met every evening, and I learned that teaching is less about explaining and more about listening. This experience taught me many things and changed my life forever. Today I lead a weekend tutoring club at School No. 1 with 24 students, and I want to study education policy so that a power cut never decides whether a child learns.`;

export const DEMO_PROFILE: Profile = {
  scale: "100",
  customMax: 100,
  subjects: [
    { id: "s1", name: "Математик", score: 97, credit: 5 },
    { id: "s2", name: "Физик", score: 92, credit: 4 },
    { id: "s3", name: "Англи хэл", score: 94, credit: 4 },
    { id: "s4", name: "Монгол хэл", score: 89, credit: 3 },
    { id: "s5", name: "Хими", score: 86, credit: 3 },
    { id: "s6", name: "Түүх", score: 91, credit: 2 },
  ],
  sat: 1420,
  act: null,
  testOptional: false,
  toefl: 96,
  ielts: null,
  duolingo: null,
  needAid: true,
};

export const DEMO_ACTIVITIES: Activity[] = [
  {
    id: "a1",
    name: "Амралтын өдрийн сургалтын клуб",
    type: "Сайн дурын ажил",
    role: "founder",
    years: 2,
    hours: 6,
    level: "city",
    description: "24 сурагчид математик заадаг клуб байгуулж, 2 жилийн дотор гишүүдийн дундаж дүнг 12 оноогоор өсгөсөн.",
  },
  {
    id: "a2",
    name: "Физикийн олимпиад",
    type: "Шинжлэх ухаан / олимпиад",
    role: "participant",
    years: 3,
    hours: 5,
    level: "national",
    description: "Улсын олимпиадад хүрэл медаль.",
  },
  {
    id: "a3",
    name: "Сагсан бөмбөгийн баг",
    type: "Спорт",
    role: "member",
    years: 3,
    hours: 4,
    level: "school",
    description: "",
  },
];

export const DEMO_MATERIALS: Material[] = [
  {
    id: "m1",
    kind: "main",
    source: "text",
    text: DEMO_ESSAY,
    words: DEMO_ESSAY.trim().split(/\s+/).length,
    status: "ready",
    uploadedAt: "2026-10-28",
  },
];

/** Earlier snapshots used to build a believable evaluation history (computed with probability.ts). */
export const HISTORY_SNAPSHOTS: { date: string; sat: number | null; toefl: number; essay: number[] }[] = [
  { date: "2026-09-12", sat: 1340, toefl: 84, essay: [3, 2, 2, 2, 3] },
  { date: "2026-10-05", sat: 1380, toefl: 90, essay: [3, 2, 3, 2, 3] },
  { date: "2026-10-28", sat: 1420, toefl: 96, essay: [4, 2, 3, 2, 4] },
];

export const DEFAULT_SELECTED = ["northfield", "pinecrest", "redwood"];
