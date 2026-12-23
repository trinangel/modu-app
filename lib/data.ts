import { VOCABULARY_DATABASE } from "./vocab-database";
import { grade3Vocab, GRADE3_CATEGORIES } from "@/data/grade3Vocab";
import {
  grade3ExtraVocab,
  grade3TextbookTagsByWord,
} from "@/data/grade3TextbookVocab";
import { grade4Vocab, GRADE4_CATEGORIES } from "@/data/grade4Vocab";
import { grade5Vocab, GRADE5_CATEGORIES } from "@/data/grade5Vocab";
import { grade6Vocab, GRADE6_CATEGORIES } from "@/data/grade6Vocab";
import {
  RAW_SUPPORT_WORDS,
  SUPPORT_GROUPS_BY_GRADE,
  getSupportWordsForGrade,
} from "@/data/supportWords";
import { GRADE3_VISUALS } from "@/data/grade3Visuals";
import { GRADE3_EXAMPLES } from "@/data/grade3Examples";
import { VOCAB_EXAMPLES } from "@/data/vocabExamples";
import { NEW_ICON_OVERRIDES } from "@/data/newIcons";
import {
  GRADE3_SENTENCE_PATTERNS,
  GRADE3_PUBLISHERS,
  GRADE3_PUBLISHER_MAP,
} from "@/data/grade3SentencePatterns";
import { GRADE4_SENTENCE_PATTERNS } from "@/data/grade4SentencePatterns";
import { GRADE5_SENTENCE_PATTERNS } from "@/data/grade5SentencePatterns";
import { GRADE6_SENTENCE_PATTERNS } from "@/data/grade6SentencePatterns";
// Import shared types for local use; re-export for backward compatibility
import type {
  Grade,
  VocabWord,
  PublisherId,
  PublisherInfo,
  TextbookLessonMatch,
  SentenceSlotOption,
  SentenceSlotPractice,
  SentencePattern,
} from "./types";
export type {
  Grade,
  VocabWord,
  PublisherId,
  PublisherInfo,
  TextbookLessonMatch,
  SentenceSlotOption,
  SentenceSlotPractice,
  SentencePattern,
} from "./types";
export { GRADE3_PUBLISHERS, GRADE3_PUBLISHER_MAP };

const VISANG_PUBLISHER: PublisherInfo = {
  id: "visang",
  nameEn: "Visang",
  nameKo: "비상",
  shortKo: "비상",
  badgeClass: "bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-100",
  activeClass: "bg-cyan-600 text-white border-cyan-700 shadow-xs",
};

/** 2022 Revised Curriculum active Grade 5 English textbook publishers (9종, incl. Visang). */
export const GRADE5_PUBLISHERS: PublisherInfo[] = [
  GRADE3_PUBLISHER_MAP.donga,
  GRADE3_PUBLISHER_MAP.mirae,
  GRADE3_PUBLISHER_MAP["cheonjae-ham"],
  GRADE3_PUBLISHER_MAP["cheonjae-lee"],
  GRADE3_PUBLISHER_MAP["cheonjae-kim"],
  GRADE3_PUBLISHER_MAP.iscream,
  VISANG_PUBLISHER,
  GRADE3_PUBLISHER_MAP["ybm-kim"],
  GRADE3_PUBLISHER_MAP["ybm-choi"],
];

export const ALL_PUBLISHER_MAP: Record<PublisherId, PublisherInfo> = {
  ...GRADE3_PUBLISHER_MAP,
  visang: VISANG_PUBLISHER,
};

export function getPublishersForGrade(grade: Grade): PublisherInfo[] {
  return grade === 5 || grade === 6 ? GRADE5_PUBLISHERS : GRADE3_PUBLISHERS;
}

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

const grade3CoreWords: VocabWord[] = grade3Vocab.map((g) => {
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
    textbookTags: grade3TextbookTagsByWord.get(g.english.toLowerCase().trim()),
  };
});

const grade3ExtraWords: VocabWord[] = grade3ExtraVocab.map((g) => {
  const key = g.english.toLowerCase().trim();
  const legacy = legacyByWord.get(key);
  const visual = GRADE3_VISUALS[g.english] ?? GRADE3_VISUALS[key];
  return {
    id: g.id,
    word: g.english,
    english: g.english,
    meaning: g.korean,
    korean: g.korean,
    phonics: "",
    grade: 3,
    category: g.category,
    theme: g.category,
    iconKey:
      NEW_ICON_OVERRIDES[key] ??
      visual?.icon ??
      legacy?.iconKey ??
      "",
    emoji: g.emoji || visual?.emoji || legacy?.emoji || "⭐",
    exampleSentence: legacy?.exampleSentence || VOCAB_EXAMPLES[key]?.en || "",
    exampleKorean: legacy?.exampleKorean || VOCAB_EXAMPLES[key]?.ko || "",
    textbookTags: g.textbookTags,
  };
});

export const GRADE3_WORDS: VocabWord[] = [
  ...grade3CoreWords,
  ...grade3ExtraWords,
];

const grade3ByWord = new Map<string, VocabWord>();
for (const w of GRADE3_WORDS) {
  grade3ByWord.set(w.english.toLowerCase().trim(), w);
}

export const GRADE4_WORDS: VocabWord[] = grade4Vocab.map((g) => {
  const key = g.english.toLowerCase().trim();
  const fromG3 = grade3ByWord.get(key);
  const legacy = legacyByWord.get(key);
  const visual = GRADE3_VISUALS[g.english] ?? GRADE3_VISUALS[key];
  return {
    id: g.id,
    word: g.english,
    english: g.english,
    meaning: g.korean,
    korean: g.korean,
    phonics: "",
    grade: 4,
    category: g.category,
    theme: g.category,
    iconKey:
      NEW_ICON_OVERRIDES[key] ??
      fromG3?.iconKey ??
      visual?.icon ??
      legacy?.iconKey ??
      "",
    emoji: g.emoji || fromG3?.emoji || legacy?.emoji || "⭐",
    exampleSentence:
      fromG3?.exampleSentence ||
      legacy?.exampleSentence ||
      VOCAB_EXAMPLES[key]?.en ||
      "",
    exampleKorean:
      fromG3?.exampleKorean ||
      legacy?.exampleKorean ||
      VOCAB_EXAMPLES[key]?.ko ||
      "",
    textbookTags: g.textbookTags,
  };
});

const grade4ByWord = new Map<string, VocabWord>();
for (const w of GRADE4_WORDS) {
  grade4ByWord.set(w.english.toLowerCase().trim(), w);
}

export const GRADE5_WORDS: VocabWord[] = grade5Vocab.map((g) => {
  const key = g.english.toLowerCase().trim();
  const fromG3 = grade3ByWord.get(key);
  const fromG4 = grade4ByWord.get(key);
  const legacy = legacyByWord.get(key);
  const visual = GRADE3_VISUALS[g.english] ?? GRADE3_VISUALS[key];
  return {
    id: g.id,
    word: g.english,
    english: g.english,
    meaning: g.korean,
    korean: g.korean,
    phonics: "",
    grade: 5,
    category: g.category,
    theme: g.category,
    iconKey:
      NEW_ICON_OVERRIDES[key] ??
      fromG4?.iconKey ??
      fromG3?.iconKey ??
      visual?.icon ??
      legacy?.iconKey ??
      "",
    emoji: g.emoji || fromG4?.emoji || fromG3?.emoji || legacy?.emoji || "⭐",
    exampleSentence:
      fromG4?.exampleSentence ||
      fromG3?.exampleSentence ||
      legacy?.exampleSentence ||
      VOCAB_EXAMPLES[key]?.en ||
      "",
    exampleKorean:
      fromG4?.exampleKorean ||
      fromG3?.exampleKorean ||
      legacy?.exampleKorean ||
      VOCAB_EXAMPLES[key]?.ko ||
      "",
    textbookTags: g.textbookTags,
  };
});

const grade5ByWord = new Map<string, VocabWord>();
for (const w of GRADE5_WORDS) {
  grade5ByWord.set(w.english.toLowerCase().trim(), w);
}

export const GRADE6_WORDS: VocabWord[] = grade6Vocab.map((g) => {
  const key = g.english.toLowerCase().trim();
  const fromG3 = grade3ByWord.get(key);
  const fromG4 = grade4ByWord.get(key);
  const fromG5 = grade5ByWord.get(key);
  const legacy = legacyByWord.get(key);
  const visual = GRADE3_VISUALS[g.english] ?? GRADE3_VISUALS[key];
  return {
    id: g.id,
    word: g.english,
    english: g.english,
    meaning: g.korean,
    korean: g.korean,
    phonics: "",
    grade: 6,
    category: g.category,
    theme: g.category,
    iconKey:
      NEW_ICON_OVERRIDES[key] ??
      fromG5?.iconKey ??
      fromG4?.iconKey ??
      fromG3?.iconKey ??
      visual?.icon ??
      legacy?.iconKey ??
      "",
    emoji:
      g.emoji ||
      fromG5?.emoji ||
      fromG4?.emoji ||
      fromG3?.emoji ||
      legacy?.emoji ||
      "⭐",
    exampleSentence:
      fromG5?.exampleSentence ||
      fromG4?.exampleSentence ||
      fromG3?.exampleSentence ||
      legacy?.exampleSentence ||
      VOCAB_EXAMPLES[key]?.en ||
      "",
    exampleKorean:
      fromG5?.exampleKorean ||
      fromG4?.exampleKorean ||
      fromG3?.exampleKorean ||
      legacy?.exampleKorean ||
      VOCAB_EXAMPLES[key]?.ko ||
      "",
    textbookTags: g.textbookTags,
  };
});

export const vocabularyData: VocabWord[] = [
  ...GRADE3_WORDS,
  ...GRADE4_WORDS,
  ...GRADE5_WORDS,
  ...GRADE6_WORDS,
];

const officialByWord = new Map<string, VocabWord>();
for (const w of vocabularyData) {
  const key = (w.word || w.english).toLowerCase().trim();
  if (!officialByWord.has(key)) officialByWord.set(key, w);
}

/**
 * Grade 3–6 "문장 이해 필수 단어 (Support Words)" enriched with matching SVG iconKeys
 * where official Key Words already have one. Kept separate from `vocabularyData`
 * so official textbook Key Word decks and counts stay untouched.
 */
export const SUPPORT_WORDS: VocabWord[] = RAW_SUPPORT_WORDS.map((w) => {
  const key = (w.english || w.word).toLowerCase().trim();
  const match = officialByWord.get(key);
  const legacy = legacyByWord.get(key);
  const visual = GRADE3_VISUALS[w.english] ?? GRADE3_VISUALS[key];
  return {
    ...w,
    iconKey: NEW_ICON_OVERRIDES[key] ?? match?.iconKey ?? visual?.icon ?? "",
    emoji: w.emoji || match?.emoji || "⭐",
    exampleSentence:
      w.exampleSentence ||
      match?.exampleSentence ||
      legacy?.exampleSentence ||
      VOCAB_EXAMPLES[key]?.en ||
      "",
    exampleKorean:
      w.exampleKorean ||
      match?.exampleKorean ||
      legacy?.exampleKorean ||
      VOCAB_EXAMPLES[key]?.ko ||
      "",
  };
});

export { SUPPORT_GROUPS_BY_GRADE, getSupportWordsForGrade };

/** Category keys for a grade, in display order (Grades 3, 4 & 5 use curated orders). */
export function getCategoriesForGrade(grade: Grade | "all"): string[] {
  const words =
    grade === "all" ? vocabularyData : vocabularyData.filter((w) => w.grade === grade);
  const present = new Set(words.map((w) => w.category || w.theme));
  const ordered: string[] = [];
  if (grade === 3 || grade === "all") {
    for (const c of GRADE3_CATEGORIES) {
      if (present.has(c.key) && !ordered.includes(c.key)) ordered.push(c.key);
    }
  }
  if (grade === 4 || grade === "all") {
    for (const c of GRADE4_CATEGORIES) {
      if (present.has(c.key) && !ordered.includes(c.key)) ordered.push(c.key);
    }
  }
  if (grade === 5 || grade === "all") {
    for (const c of GRADE5_CATEGORIES) {
      if (present.has(c.key) && !ordered.includes(c.key)) ordered.push(c.key);
    }
  }
  if (grade === 6 || grade === "all") {
    for (const c of GRADE6_CATEGORIES) {
      if (present.has(c.key) && !ordered.includes(c.key)) ordered.push(c.key);
    }
  }
  for (const c of present) if (!ordered.includes(c)) ordered.push(c);
  return ordered;
}

/** Emoji + Korean label for a category pill. */
export function getCategoryDisplay(category: string): { emoji: string; label: string } {
  const g3 = GRADE3_CATEGORIES.find((c) => c.key === category);
  if (g3) return { emoji: g3.emoji, label: category };
  const g4 = GRADE4_CATEGORIES.find((c) => c.key === category);
  if (g4) return { emoji: g4.emoji, label: category };
  const g5 = GRADE5_CATEGORIES.find((c) => c.key === category);
  if (g5) return { emoji: g5.emoji, label: category };
  const g6 = GRADE6_CATEGORIES.find((c) => c.key === category);
  if (g6) return { emoji: g6.emoji, label: category };
  return { emoji: "📌", label: CATEGORY_LABELS_KO[category] || category };
}

export const SENTENCE_PATTERNS: SentencePattern[] = [
  // ── 3학년 핵심 패턴 (2022 개정 8종 교과서 통합 매핑)
  ...GRADE3_SENTENCE_PATTERNS,

  // ── 4학년 핵심 패턴 (2022 개정 8종 교과서 90단원 통합 매핑)
  ...GRADE4_SENTENCE_PATTERNS,

  // ── 5학년 핵심 패턴 (2022 개정 9종 교과서 108단원 통합 매핑)
  ...GRADE5_SENTENCE_PATTERNS,

  // ── 6학년 핵심 패턴 (2022 개정 9종 교과서 108단원 통합 매핑)
  ...GRADE6_SENTENCE_PATTERNS,
];
