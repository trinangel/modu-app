import { VOCABULARY_DATABASE } from "./vocab-database";
import { grade3Vocab, GRADE3_CATEGORIES } from "@/data/grade3Vocab";
import { GRADE3_VISUALS } from "@/data/grade3Visuals";
import { GRADE3_EXAMPLES } from "@/data/grade3Examples";
import { NEW_ICON_OVERRIDES } from "@/data/newIcons";
// Import shared types for local use; re-export for backward compatibility
import type { Grade, VocabWord } from "./types";
export type { Grade, VocabWord } from "./types";

export interface CurriculumMeta {
  grade: Grade;
  label: string;
  emoji: string;
  themeTitle: string;
  curriculumStandard: string;
  phonicsFocus: {
    title: string;
    description: string;
    examples: string[];
  };
  keyCompetencies: string[];
}

export interface SentenceSlotOption {
  id: string;
  english: string;
  korean: string;
  emoji: string;
  /** Full Korean translation when this chip is swapped into the frame */
  fullKorean: string;
}

export interface SentencePattern {
  id: string;
  pattern: string;
  korean: string;
  grade: Grade;
  curriculumCategory: string;
  /** Guided slot-substitution builder for sample patterns (v2 expands full textbook coverage) */
  slotPractice?: {
    /** Sentence frame with `{slot}` marker, e.g. "Hello, I am {slot}." */
    templateEn: string;
    /** Base Korean frame shown before selecting a chip */
    baseKorean: string;
    slotLabelKo: string;
    slotLabelBilingual: string;
    slotLabelEn: string;
    options: SentenceSlotOption[];
  };
  examples: {
    english: string;
    korean: string;
    emoji: string;
  }[];
  teacherTip: string;
}

// ─────────────────────────────────────────────────────────────
// ── 2022 Revised Ministry Topic Categories (교육부 초등 권장 주제)
// ─────────────────────────────────────────────────────────────
export const MINISTRY_CATEGORIES = [
  "All",
  "School & Classroom",
  "Personal & Greetings",
  "Family & Home",
  "Food & Meals",
  "Feelings & Health",
  "Animals & Nature",
  "Time, Seasons & Weather",
  "Daily Life & Hobbies",
  "Places & Directions",
  "Opinions & Future",
] as const;

export type MinistryCategory = (typeof MINISTRY_CATEGORIES)[number];

export const CATEGORY_LABELS_KO: Record<string, string> = {
  All: "전체 주제",
  "School & Classroom": "학교 및 교실 (School)",
  "Personal & Greetings": "인사 및 자기소개 (Greetings)",
  "Family & Home": "가족 및 가정 (Family)",
  "Food & Meals": "음식 및 식생활 (Food)",
  "Feelings & Health": "감정 및 건강 (Health)",
  "Animals & Nature": "동물 및 자연 (Nature)",
  "Time, Seasons & Weather": "시간 및 날씨 (Weather)",
  "Daily Life & Hobbies": "일상 및 취미 (Hobbies)",
  "Places & Directions": "장소 및 길안내 (Places)",
  "Opinions & Future": "의견 및 미래 (Future)",
};

// Aliases for backwards compatibility
export const THEMES = MINISTRY_CATEGORIES;

export const GRADE_CURRICULUM_DATA: Record<Grade, CurriculumMeta> = {
  3: {
    grade: 3,
    label: "3학년",
    emoji: "🌱",
    themeTitle: "영어 입문과 친숙화 (Introduction to EFL)",
    curriculumStandard: "2022 개정 교육과정: 영어 소리와 철자 관계(단모음·첫소리 자음) 이해 및 일상 친숙한 주변 어휘",
    phonicsFocus: {
      title: "단모음 & 기본 자음 (Short Vowels & Single Consonants)",
      description: "단모음 /a, e, i, o, u/ 와 첫소리 자음(b, c, d, f, g...)의 기본 음가를 구별하고 소리 내어 읽어요.",
      examples: ["cat /kæt/", "bed /bed/", "pig /pɪɡ/", "dog /dɔːɡ/", "sun /sʌn/"],
    },
    keyCompetencies: ["알파벳 대소문자 식별 및 인쇄체 쓰기", "친숙한 사물 및 감정 표현", "기초 인사말 듣고 말하기"],
  },
  4: {
    grade: 4,
    label: "4학년",
    emoji: "🌊",
    themeTitle: "어휘 확장 및 일상 표현 (Vocabulary Expansion & Daily Routines)",
    curriculumStandard: "2022 개정 교육과정: 장모음(Magic e), 이중자음(Digraphs) 및 가족·음식·요일 일상 소통",
    phonicsFocus: {
      title: "장모음 & 이중자음 (Long Vowels & Consonant Digraphs)",
      description: "끝소리 e가 붙는 장모음(cake, like, home)과 sh, ch, th, wh 이중자음 소리를 구별해요.",
      examples: ["cake /keɪk/", "ship /ʃɪp/", "chin /tʃɪn/", "three /θriː/", "white /waɪt/"],
    },
    keyCompetencies: ["능력(Can you~?) 묻고 답하기", "시간 및 요일 표현", "좋아하는 대상과 날씨 말하기"],
  },
  5: {
    grade: 5,
    label: "5학년",
    emoji: "🔮",
    themeTitle: "문장 구조 심화와 표현 다양화 (Sentence Structures & Expansion)",
    curriculumStandard: "2022 개정 교육과정: 이중모음(ee, ea, oa, ou), r-제어 모음(ar, er, or) 및 건강·길안내·장래희망",
    phonicsFocus: {
      title: "이중모음 & r-제어 모음 (Vowel Teams & R-Controlled Vowels)",
      description: "모음 글자 두 개가 만드는 소리(ee, ea, oa)와 r과 결합한 모음(ar, er, or, ur)을 읽어요.",
      examples: ["read /riːd/", "boat /boʊt/", "star /stɑːr/", "teacher /ˈtiːtʃər/", "fork /fɔːrk/"],
    },
    keyCompetencies: ["희망(I want to~) 표현하기", "증상 및 건강(I have a headache) 말하기", "길 찾기 및 위치 설명"],
  },
  6: {
    grade: 6,
    label: "6학년",
    emoji: "🚀",
    themeTitle: "실전 대화와 생각 표현 (Communication & Opinion Building)",
    curriculumStandard: "2022 개정 교육과정: 묵음(kn, wr, mb), 다음절어 강세 및 과거·미래 시제, 의견/감정 교환 (중학 연계)",
    phonicsFocus: {
      title: "묵음 & 다음절어 강세 (Silent Letters & Multi-syllable Stress)",
      description: "소리 나지 않는 묵음(knight, write, climb)과 2음절 이상 단어의 리듬과 강세를 익혀요.",
      examples: ["knee /niː/", "write /raɪt/", "climb /klaɪm/", "celebrate /ˈselɪbreɪt/"],
    },
    keyCompetencies: ["과거 일과 미래 계획 말하기", "자신의 의견(I think that~) 제시하기", "원인과 결과 및 제안하기"],
  },
};

// ─────────────────────────────────────────────────────────────
// ── Core Vocabulary Data
//    Grade 3 → data/grade3Vocab.ts (134 reviewed words, Korean categories, no IPA)
//    Grades 4-6 → VOCABULARY_DATABASE (vocab-database.ts)
// ─────────────────────────────────────────────────────────────
const legacyByWord = new Map<string, VocabWord>();
for (const w of VOCABULARY_DATABASE) {
  const key = (w.word || w.english).toLowerCase();
  if (!legacyByWord.has(key)) legacyByWord.set(key, w);
}

export const GRADE3_WORDS: VocabWord[] = grade3Vocab.map((g) => {
  const legacy = legacyByWord.get(g.english.toLowerCase());
  const visual = GRADE3_VISUALS[g.english];
  return {
    id: g.id,
    word: g.english,
    english: g.english,
    meaning: g.korean,
    korean: g.korean,
    phonics: "", // IPA intentionally omitted
    grade: 3,
    category: g.category,
    theme: g.category,
    iconKey:
      NEW_ICON_OVERRIDES[g.english.toLowerCase()] ??
      visual?.icon ??
      legacy?.iconKey ??
      "",
    emoji: visual?.emoji ?? legacy?.emoji ?? "⭐",
    exampleSentence: GRADE3_EXAMPLES[g.id]?.en ?? "",
    exampleKorean: GRADE3_EXAMPLES[g.id]?.ko ?? "",
  };
});

const seenWords = new Set<string>(
  GRADE3_WORDS.map((w) => w.english.toLowerCase().trim())
);

export const vocabularyData: VocabWord[] = [
  ...GRADE3_WORDS,
  ...VOCABULARY_DATABASE.filter((w) => {
    if (w.grade === 3) return false;
    const key = (w.word || w.english).toLowerCase().trim();
    if (seenWords.has(key)) return false;
    seenWords.add(key);
    return true;
  }).map((w) => {
    const override = NEW_ICON_OVERRIDES[(w.word || w.english).toLowerCase().trim()];
    return override ? { ...w, iconKey: override } : w;
  }),
];

/** Category keys for a grade, in display order (Grade 3 uses the curated order). */
export function getCategoriesForGrade(grade: Grade | "all"): string[] {
  const words =
    grade === "all" ? vocabularyData : vocabularyData.filter((w) => w.grade === grade);
  const present = new Set(words.map((w) => w.category || w.theme));
  const ordered: string[] = [];
  if (grade === 3 || grade === "all") {
    for (const c of GRADE3_CATEGORIES) if (present.has(c.key)) ordered.push(c.key);
  }
  for (const c of present) if (!ordered.includes(c)) ordered.push(c);
  return ordered;
}

/** Emoji + Korean label for a category pill. */
export function getCategoryDisplay(category: string): { emoji: string; label: string } {
  const g3 = GRADE3_CATEGORIES.find((c) => c.key === category);
  if (g3) return { emoji: g3.emoji, label: category };
  return { emoji: "📌", label: CATEGORY_LABELS_KO[category] || category };
}

export const SENTENCE_PATTERNS: SentencePattern[] = [
  // ── 3학년 핵심 패턴
  {
    id: "g3-p1",
    pattern: "Hello, I am ___.",
    korean: "안녕하세요, 저는 ~이에요.",
    grade: 3,
    curriculumCategory: "인사 및 자기소개",
    slotPractice: {
      templateEn: "Hello, I am {slot}.",
      baseKorean: "안녕하세요, 저는 [ ___ ]이에요.",
      slotLabelKo: "이름이나 소개 말 고르기",
      slotLabelBilingual: "Choose a word · 단어 바꿔 넣기",
      slotLabelEn: "Choose a word to swap in",
      options: [
        { id: "minho", english: "Minho", korean: "민호", emoji: "👦", fullKorean: "안녕하세요, 저는 민호예요." },
        { id: "student", english: "a 3rd grader", korean: "3학년", emoji: "🎒", fullKorean: "안녕하세요, 저는 3학년이에요." },
        { id: "happy", english: "happy today", korean: "오늘 행복함", emoji: "😊", fullKorean: "안녕하세요, 저는 오늘 행복해요." },
        { id: "friend", english: "your friend", korean: "너의 친구", emoji: "🤝", fullKorean: "안녕하세요, 저는 너의 친구예요." },
      ],
    },
    examples: [
      { english: "Hello, I am Minho.", korean: "안녕하세요, 저는 민호예요.", emoji: "👦" },
      { english: "Hello, I am a 3rd grader.", korean: "안녕하세요, 저는 3학년이에요.", emoji: "🎒" },
      { english: "Hello, I am happy to meet you.", korean: "안녕하세요, 만나서 반가워요.", emoji: "🤝" },
    ],
    teacherTip: "이름이나 자신의 상태를 넣어 스스로를 자신 있게 소개해 보세요!",
  },
  {
    id: "g3-p2",
    pattern: "What is this? — It's ___.",
    korean: "이것은 무엇인가요? — ~이에요.",
    grade: 3,
    curriculumCategory: "사물 묻고 답하기",
    slotPractice: {
      templateEn: "What is this? — It's {slot}.",
      baseKorean: "이게 뭐예요? — [ ___ ]이에요.",
      slotLabelKo: "물건 이름 바꿔 넣기",
      slotLabelBilingual: "Swap an object · 물건 바꾸기",
      slotLabelEn: "Choose an item to swap in",
      options: [
        { id: "pencil", english: "a pencil", korean: "연필", emoji: "✏️", fullKorean: "이게 뭐예요? — 연필이에요." },
        { id: "eraser", english: "an eraser", korean: "지우개", emoji: "🧹", fullKorean: "이게 뭐예요? — 지우개예요." },
        { id: "book", english: "a blue book", korean: "파란 책", emoji: "📘", fullKorean: "이게 뭐예요? — 파란 책이에요." },
        { id: "apple", english: "an apple", korean: "사과", emoji: "🍎", fullKorean: "이게 뭐예요? — 사과예요." },
      ],
    },
    examples: [
      { english: "What is this? — It's a pencil.", korean: "이게 뭐예요? — 연필이에요.", emoji: "✏️" },
      { english: "What is this? — It's an eraser.", korean: "이게 뭐예요? — 지우개예요.", emoji: "🧹" },
      { english: "What is this? — It's a blue book.", korean: "이게 뭐예요? — 파란 책이에요.", emoji: "📚" },
    ],
    teacherTip: "모음(a, e, i, o, u)으로 시작하는 단어 앞에는 'an'을 쓰는 규칙을 익혀요!",
  },

  // ── 4학년 핵심 패턴
  {
    id: "g4-p1",
    pattern: "Can you ___? — Yes, I can.",
    korean: "~할 수 있나요? — 네, 할 수 있어요.",
    grade: 4,
    curriculumCategory: "능력 묻고 답하기",
    slotPractice: {
      templateEn: "Can you {slot}? — Yes, I can.",
      baseKorean: "[ ___ ] 할 수 있나요? — 네, 할 수 있어요.",
      slotLabelKo: "할 수 있는 동작 고르기",
      slotLabelBilingual: "Choose an action · 동작 바꾸기",
      slotLabelEn: "Choose an action to swap in",
      options: [
        { id: "swim", english: "swim", korean: "수영하다", emoji: "🏊", fullKorean: "수영할 수 있나요? — 네, 할 수 있어요." },
        { id: "bike", english: "ride a bike", korean: "자전거 타다", emoji: "🚲", fullKorean: "자전거를 탈 수 있나요? — 네, 탈 수 있어요." },
        { id: "piano", english: "play the piano", korean: "피아노 치다", emoji: "🎹", fullKorean: "피아노를 칠 수 있나요? — 네, 칠 수 있어요." },
        { id: "sing", english: "sing a song", korean: "노래 부르다", emoji: "🎤", fullKorean: "노래를 부를 수 있나요? — 네, 부를 수 있어요." },
      ],
    },
    examples: [
      { english: "Can you swim well? — Yes, I can.", korean: "수영 잘할 수 있나요? — 네, 할 수 있어요.", emoji: "🏊" },
      { english: "Can you ride a bike? — Yes, I can.", korean: "자전거 탈 수 있나요? — 네, 탈 수 있어요.", emoji: "🚲" },
      { english: "Can you play the piano? — No, I can't.", korean: "피아노 칠 수 있나요? — 아니요, 못 쳐요.", emoji: "🎹" },
    ],
    teacherTip: "조동사 'Can' 다음에는 동사 원래 모양(원형)이 온다는 점을 기억하세요!",
  },
  {
    id: "g4-p2",
    pattern: "What's your favorite ___?",
    korean: "가장 좋아하는 ~은 무엇인가요?",
    grade: 4,
    curriculumCategory: "선호 묻고 답하기",
    slotPractice: {
      templateEn: "What's your favorite {slot}?",
      baseKorean: "가장 좋아하는 [ ___ ]은(는) 무엇인가요?",
      slotLabelKo: "주제 단어 바꿔 넣기",
      slotLabelBilingual: "Swap a topic · 주제 바꾸기",
      slotLabelEn: "Choose a topic to swap in",
      options: [
        { id: "food", english: "food", korean: "음식", emoji: "🍞", fullKorean: "가장 좋아하는 음식이 무엇인가요?" },
        { id: "animal", english: "animal", korean: "동물", emoji: "🐶", fullKorean: "가장 좋아하는 동물이 무엇인가요?" },
        { id: "color", english: "color", korean: "색깔", emoji: "🎨", fullKorean: "가장 좋아하는 색깔이 무엇인가요?" },
        { id: "subject", english: "subject", korean: "과목", emoji: "📚", fullKorean: "가장 좋아하는 과목이 무엇인가요?" },
      ],
    },
    examples: [
      { english: "What's your favorite food? — I like bread.", korean: "가장 좋아하는 음식이 뭐예요? — 빵을 좋아해요.", emoji: "🍞" },
      { english: "What's your favorite animal? — I like dogs.", korean: "제일 좋아하는 동물이 뭐예요? — 강아지를 좋아해요.", emoji: "🐶" },
      { english: "What's your favorite day? — Friday!", korean: "가장 좋아하는 요일이 뭐예요? — 금요일이에요!", emoji: "🎉" },
    ],
    teacherTip: "친구의 취향과 관심사를 물어보며 친해지는 대화를 나눠보세요!",
  },

  // ── 5학년 핵심 패턴
  {
    id: "g5-p1",
    pattern: "I want to be ___.",
    korean: "저는 ~가 되고 싶어요.",
    grade: 5,
    curriculumCategory: "희망 및 장래희망",
    slotPractice: {
      templateEn: "I want to be {slot}.",
      baseKorean: "저는 [ ___ ]가 되고 싶어요.",
      slotLabelKo: "장래희망 직업 고르기",
      slotLabelBilingual: "Choose a job · 장래희망 바꾸기",
      slotLabelEn: "Choose a dream job to swap in",
      options: [
        { id: "scientist", english: "a scientist", korean: "과학자", emoji: "🔬", fullKorean: "저는 과학자가 되고 싶어요." },
        { id: "doctor", english: "a doctor", korean: "의사", emoji: "👨‍⚕️", fullKorean: "저는 의사가 되고 싶어요." },
        { id: "teacher", english: "a teacher", korean: "선생님", emoji: "👩‍🏫", fullKorean: "저는 선생님이 되고 싶어요." },
        { id: "artist", english: "an artist", korean: "화가 · 예술가", emoji: "🎨", fullKorean: "저는 화가가 되고 싶어요." },
      ],
    },
    examples: [
      { english: "I want to be a scientist.", korean: "저는 과학자가 되고 싶어요.", emoji: "🔬" },
      { english: "I want to be a kind doctor.", korean: "저는 친절한 의사가 되고 싶어요.", emoji: "👨‍⚕️" },
      { english: "I want to be a soccer player.", korean: "저는 축구 선수가 되고 싶어요.", emoji: "⚽" },
    ],
    teacherTip: "'want to be a/an + 직업명'으로 나의 꿈과 미래를 표현해보세요!",
  },
  {
    id: "g5-p2",
    pattern: "Where is the ___?",
    korean: "~가 어디에 있나요?",
    grade: 5,
    curriculumCategory: "장소 및 길 안내",
    slotPractice: {
      templateEn: "Where is the {slot}?",
      baseKorean: "[ ___ ]이(가) 어디에 있나요?",
      slotLabelKo: "장소 이름 고르기",
      slotLabelBilingual: "Choose a place · 장소 바꾸기",
      slotLabelEn: "Choose a place to swap in",
      options: [
        { id: "library", english: "library", korean: "도서관", emoji: "🏛️", fullKorean: "도서관이 어디에 있나요?" },
        { id: "post-office", english: "post office", korean: "우체국", emoji: "📮", fullKorean: "우체국이 어디에 있나요?" },
        { id: "hospital", english: "hospital", korean: "병원", emoji: "🏥", fullKorean: "병원이 어디에 있나요?" },
        { id: "park", english: "park", korean: "공원", emoji: "🌳", fullKorean: "공원이 어디에 있나요?" },
      ],
    },
    examples: [
      { english: "Where is the library? — Go straight and turn left.", korean: "도서관이 어디 있나요? — 직진해서 좌회전하세요.", emoji: "🏛️" },
      { english: "Where is the post office? — It's on your right.", korean: "우체국이 어디예요? — 오른편에 있어요.", emoji: "📮" },
    ],
    teacherTip: "학교나 동네 지도를 보며 친구에게 영어로 길을 안내해 보세요!",
  },

  // ── 6학년 핵심 패턴
  {
    id: "g6-p1",
    pattern: "What did you do yesterday? — I ___.",
    korean: "어제 무엇을 했나요? — 저는 ~을 했어요.",
    grade: 6,
    curriculumCategory: "과거 일과 경험 표현",
    slotPractice: {
      templateEn: "What did you do yesterday? — I {slot}.",
      baseKorean: "어제 무엇을 했나요? — 저는 [ ___ ].",
      slotLabelKo: "과거 행동 고르기",
      slotLabelBilingual: "Swap a past action · 과거 행동",
      slotLabelEn: "Choose a past action to swap in",
      options: [
        { id: "visited", english: "visited my grandparents", korean: "조부모님 댁에 갔다", emoji: "🏡", fullKorean: "어제 무엇을 했나요? — 조부모님 댁을 방문했어요." },
        { id: "tennis", english: "played tennis", korean: "테니스를 쳤다", emoji: "🎾", fullKorean: "어제 무엇을 했나요? — 테니스를 쳤어요." },
        { id: "book", english: "read a mystery book", korean: "추리 책을 읽었다", emoji: "📖", fullKorean: "어제 무엇을 했나요? — 추리 소설을 읽었어요." },
        { id: "movie", english: "watched a movie", korean: "영화를 봤다", emoji: "🎬", fullKorean: "어제 무엇을 했나요? — 영화를 봤어요." },
      ],
    },
    examples: [
      { english: "What did you do yesterday? — I visited my grandparents.", korean: "어제 뭐 했어요? — 조부모님 댁을 방문했어요.", emoji: "🏡" },
      { english: "What did you do yesterday? — I played tennis.", korean: "어제 뭐 했어요? — 테니스를 쳤어요.", emoji: "🎾" },
      { english: "What did you do yesterday? — I read a mystery book.", korean: "어제 뭐 했어요? — 추리 소설을 읽었어요.", emoji: "📖" },
    ],
    teacherTip: "동사 과거형(-ed 또는 불규칙 형태)을 사용하여 지나간 일을 이야기해요!",
  },
  {
    id: "g6-p2",
    pattern: "In my opinion, we should ___.",
    korean: "제 생각에는 우리가 ~해야 해요.",
    grade: 6,
    curriculumCategory: "의견 제시 및 토론",
    slotPractice: {
      templateEn: "In my opinion, we should {slot}.",
      baseKorean: "제 생각에는 우리가 [ ___ ]해야 해요.",
      slotLabelKo: "생각이나 제안 고르기",
      slotLabelBilingual: "Choose an idea · 생각 바꾸기",
      slotLabelEn: "Choose an idea to swap in",
      options: [
        { id: "nature", english: "protect the environment", korean: "환경을 보호하다", emoji: "🌿", fullKorean: "제 생각에는 우리가 환경을 보호해야 해요." },
        { id: "listen", english: "listen to each other", korean: "서로의 말을 듣다", emoji: "👂", fullKorean: "제 생각에는 우리가 서로의 말을 들어야 해요." },
        { id: "energy", english: "save energy together", korean: "함께 에너지를 아끼다", emoji: "💡", fullKorean: "제 생각에는 우리가 함께 에너지를 아껴야 해요." },
        { id: "recycle", english: "recycle paper and cans", korean: "종이와 캔을 재활용하다", emoji: "♻️", fullKorean: "제 생각에는 우리가 종이와 캔을 재활용해야 해요." },
      ],
    },
    examples: [
      { english: "In my opinion, we should protect the environment.", korean: "제 생각에는 우리가 환경을 보호해야 해요.", emoji: "🌿" },
      { english: "In my opinion, we should listen to each other.", korean: "제 생각에는 서로의 말을 경청해야 해요.", emoji: "👂" },
      { english: "In my opinion, teamwork brings the best result.", korean: "제 생각에는 협동이 최고의 결과를 만듭니다.", emoji: "🤝" },
    ],
    teacherTip: "중학교 영어 발표 및 토론에 연계되는 대표적인 논리적 의견 제시 표현입니다!",
  },
];
