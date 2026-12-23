export type Grade = 3 | 4 | 5 | 6;
export type ModuleId = "phonics" | "vocabulary" | "sentences";
export type ViewId = "dashboard" | "vocabulary" | "myset" | "phonics" | "sentences" | "game";
export type VoiceGender = "female" | "male";

// ── Shared vocabulary word shape (used by vocab-database.ts & data.ts)
export interface VocabTextbookTag {
  publisherId: PublisherId;
  lesson: number;
  /** Optional custom lesson chip label (e.g. "Hello ABC" for lesson 0) */
  lessonLabel?: string;
}

export interface VocabWord {
  id: string;
  word: string;
  english: string;
  meaning: string;
  korean: string;
  phonics: string;
  grade: Grade;
  category: string;
  theme: string;
  iconKey: string;
  emoji: string;
  exampleSentence: string;
  exampleKorean: string;
  /** Optional textbook publisher/lesson tags for deduplicated curriculum decks (e.g. Grade 4) */
  textbookTags?: VocabTextbookTag[];
  /** Distinguishes official textbook Key Words from Support Words ("문장 필수") */
  sourceType?: "curriculum" | "support";
  /** Functional group label for Support Words (e.g. "대명사 · 관사") */
  supportGroup?: string;
  /** Optional transformation/context hint displayed on the card (e.g. "go → went") */
  supportHint?: string;
}

// ── Custom Word Collections (단어장 / 나만의 단어장)
export interface WordCollection {
  id: string;
  name: string;
  emoji: string;
  wordIds: string[];
  createdAt: number;
  updatedAt: number;
  isDefault?: boolean;
}

// ── Game-ready Word Source descriptor (for future game modes)
export type GameWordSource =
  | { type: "collection"; collectionId: string }
  | { type: "category"; grade: Grade | "all"; category?: string }
  | { type: "lesson"; grade: Grade; publisherId: PublisherId; lesson: number | "all" }
  | { type: "all-collections" };

// ── Textbook-Aligned Sentence Pattern Types ──────────────────────────────────
export type PublisherId =
  | "donga"
  | "mirae"
  | "cheonjae-ham"
  | "cheonjae-lee"
  | "cheonjae-kim"
  | "iscream"
  | "visang"
  | "ybm-kim"
  | "ybm-choi";

export interface PublisherInfo {
  id: PublisherId;
  nameEn: string;
  nameKo: string;
  shortKo: string;
  badgeClass: string;
  activeClass: string;
}

export interface TextbookLessonMatch {
  publisherId: PublisherId;
  /** Display lesson label, e.g. "L1", "Hello ABC World & L1", "Go Go! ABC & L1" */
  lesson: string;
  /** Numeric lesson order for sorting when filtered by publisher (e.g. 1..12) */
  lessonOrder: number;
  /** Exact textbook lesson title as listed in curriculum mapping */
  title: string;
  /** Normalized spoken sentence string used for deduplicated audio playback */
  spokenSentence: string;
  /** Korean gloss for this textbook phrasing */
  korean: string;
  /** True when wording/noun/form differs from the primary canonical phrasing */
  isVariant?: boolean;
  /** True for explicitly distinct curriculum variants (e.g. "Is It a Dog?", "It's Sunny", "It's Snowing", "Don't Run, Please") */
  isExplicitVariant?: boolean;
  /** Textbook-specific sentence frame displayed in the header badge when toggled active */
  patternFrame?: string;
  /** Option id inside the active slotPractice to pre-select when this textbook lesson is toggled active */
  defaultSlotId?: string;
  /** Textbook-specific interactive slot-substitution builder when structure differs from the card default */
  slotPractice?: SentenceSlotPractice;
  /** Grammar focus label (Grade 4+ textbook alignment) */
  grammarFocus?: string;
  grammarFocusKo?: string;
  /** Phonics focus label for the textbook unit (if specified) */
  phonicsFocus?: string;
  /** Cultural / Into the World / History note for the textbook unit (if specified) */
  specialNote?: string;
}

export interface SentenceSlotOption {
  id: string;
  english: string;
  korean: string;
  emoji: string;
  /** Full Korean translation when this chip is swapped into the frame */
  fullKorean: string;
}

export interface SentenceSlotPractice {
  /** Sentence frame with `{slot}` marker, e.g. "Hello, I am {slot}." */
  templateEn: string;
  /** Base Korean frame shown before selecting a chip */
  baseKorean: string;
  slotLabelKo: string;
  slotLabelBilingual: string;
  slotLabelEn: string;
  options: SentenceSlotOption[];
}

export interface SentencePattern {
  id: string;
  pattern: string;
  korean: string;
  grade: Grade;
  curriculumCategory: string;
  topicTitleEn?: string;
  grammarFocus?: string;
  grammarFocusKo?: string;
  /** Clean spoken canonical sentences without `[name]` / `___` placeholders */
  canonicalSentences?: string[];
  /** Matched Grade 3 textbook publisher/lesson entries */
  textbookMatches?: TextbookLessonMatch[];
  /** Guided slot-substitution builder for sample patterns */
  slotPractice?: SentenceSlotPractice;
  examples: {
    english: string;
    korean: string;
    emoji: string;
  }[];
  teacherTip: string;
}

