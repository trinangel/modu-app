import type {
  Grade,
  PublisherId,
  SentencePattern,
  SentenceSlotOption,
  TextbookLessonMatch,
} from "@/lib/types";
import {
  findTextbookLesson,
  getLessonSlotWords,
  type SlotKind,
  type TextbookLesson,
} from "@/data/grade3Textbooks";
import {
  findGrade4Lesson,
  getGrade4LessonSlotWords,
  type Grade4SlotKind,
  type Grade4TextbookLesson,
} from "@/data/grade4Textbooks";
import {
  findGrade5Lesson,
  getGrade5LessonSlotWords,
  type Grade5SlotKind,
  type Grade5TextbookLesson,
} from "@/data/grade5Textbooks";
import {
  findGrade6Lesson,
  getGrade6LessonSlotWords,
  type Grade6SlotKind,
  type Grade6TextbookLesson,
} from "@/data/grade6Textbooks";
import { GRADE6_SUPPORT_WORD_META } from "@/data/grade6Vocab";

export interface SubPatternPractice {
  id: string;
  shortLabelEn: string;
  shortLabelKo: string;
  templateEn: string;
  emptyKorean: string;
  options: SentenceSlotOption[];
  defaultOptionId?: string | null;
}

export interface SentenceTypeBadge {
  label: string;
  badgeClass: string;
}

const BADGE_STYLE = {
  question: "bg-sky-50 text-sky-700 border-sky-200/90",
  answer: "bg-emerald-50 text-emerald-700 border-emerald-200/90",
  negative: "bg-rose-50 text-rose-700 border-rose-200/90",
  intro: "bg-violet-50 text-violet-700 border-violet-200/90",
  action: "bg-teal-50 text-teal-700 border-teal-200/90",
  warm: "bg-amber-50 text-amber-800 border-amber-200/90",
};

const SENTENCE_TYPE_BADGE_MAP: Record<string, SentenceTypeBadge> = {
  // Greetings & Introductions
  "hello-greet": { label: "인사", badgeClass: BADGE_STYLE.intro },
  "good-tod": { label: "인사", badgeClass: BADGE_STYLE.intro },
  "intro-im": { label: "자기소개", badgeClass: BADGE_STYLE.intro },
  "my-name-is": { label: "자기소개", badgeClass: BADGE_STYLE.intro },
  "this-is-my": { label: "소개", badgeClass: BADGE_STYLE.intro },
  "hes-my": { label: "가족 소개", badgeClass: BADGE_STYLE.intro },
  "shes-my": { label: "가족 소개", badgeClass: BADGE_STYLE.intro },
  "he-she-trait": { label: "특징 묘사", badgeClass: BADGE_STYLE.intro },
  "she-trait": { label: "특징 묘사", badgeClass: BADGE_STYLE.intro },
  "im-job": { label: "직업 소개", badgeClass: BADGE_STYLE.intro },
  "hes-job": { label: "직업 소개", badgeClass: BADGE_STYLE.intro },
  "shes-job": { label: "직업 소개", badgeClass: BADGE_STYLE.intro },

  // Questions
  "whats-this": { label: "질문", badgeClass: BADGE_STYLE.question },
  "is-it-thing": { label: "확인 질문", badgeClass: BADGE_STYLE.question },
  "is-it-animal": { label: "확인 질문", badgeClass: BADGE_STYLE.question },
  "how-many": { label: "개수 질문", badgeClass: BADGE_STYLE.question },
  "do-you-like": { label: "질문", badgeClass: BADGE_STYLE.question },
  "do-you-have": { label: "질문", badgeClass: BADGE_STYLE.question },
  "can-you": { label: "질문", badgeClass: BADGE_STYLE.question },
  "are-you-feeling": { label: "질문", badgeClass: BADGE_STYLE.question },
  "are-you": { label: "질문", badgeClass: BADGE_STYLE.question },
  "who-is": { label: "질문", badgeClass: BADGE_STYLE.question },
  "want-some-q": { label: "권유 질문", badgeClass: BADGE_STYLE.question },
  "where-is-item": { label: "위치 질문", badgeClass: BADGE_STYLE.question },
  "is-this-your": { label: "주인 확인", badgeClass: BADGE_STYLE.question },
  "how-much-this": { label: "가격 질문", badgeClass: BADGE_STYLE.question },
  "how-old-3rd": { label: "나이 질문", badgeClass: BADGE_STYLE.question },

  // Affirmative Answers & Statements
  "its-thing": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "count-answer": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "i-like": { label: "긍정", badgeClass: BADGE_STYLE.answer },
  "its-color": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "i-have": { label: "긍정", badgeClass: BADGE_STYLE.answer },
  "i-can": { label: "긍정", badgeClass: BADGE_STYLE.answer },
  "its-size": { label: "묘사", badgeClass: BADGE_STYLE.warm },
  "im-feeling": { label: "감정", badgeClass: BADGE_STYLE.warm },
  "im-adj": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "im-age": { label: "나이", badgeClass: BADGE_STYLE.warm },
  "hes-age": { label: "나이", badgeClass: BADGE_STYLE.warm },
  "shes-age": { label: "나이", badgeClass: BADGE_STYLE.warm },
  "its-weather": { label: "날씨", badgeClass: BADGE_STYLE.answer },
  "i-want-food": { label: "대답", badgeClass: BADGE_STYLE.answer },
  "prep-location": { label: "위치 대답", badgeClass: BADGE_STYLE.answer },
  "mine-is": { label: "특징", badgeClass: BADGE_STYLE.warm },
  "its-time-for": { label: "일과 시간", badgeClass: BADGE_STYLE.warm },
  "its-clock": { label: "시각", badgeClass: BADGE_STYLE.answer },
  "its-day": { label: "요일", badgeClass: BADGE_STYLE.answer },
  "have-class": { label: "수업", badgeClass: BADGE_STYLE.warm },
  "im-doing": { label: "현재진행", badgeClass: BADGE_STYLE.answer },
  "shes-doing": { label: "현재진행", badgeClass: BADGE_STYLE.warm },
  "want-this": { label: "구매 표현", badgeClass: BADGE_STYLE.warm },
  "its-won": { label: "가격", badgeClass: BADGE_STYLE.answer },
  "on-weekends-i": { label: "주말 일과", badgeClass: BADGE_STYLE.answer },
  "i-routine": { label: "습관", badgeClass: BADGE_STYLE.warm },

  // Negatives & Prohibitions
  "i-dont-like": { label: "부정", badgeClass: BADGE_STYLE.negative },
  "i-dont-have": { label: "부정", badgeClass: BADGE_STYLE.negative },
  "i-cant": { label: "부정", badgeClass: BADGE_STYLE.negative },
  "cmd-neg": { label: "부정 명령", badgeClass: BADGE_STYLE.negative },
  "dont-please": { label: "부정 명령", badgeClass: BADGE_STYLE.negative },
  "dont-plain": { label: "부정 명령", badgeClass: BADGE_STYLE.negative },
  "im-busy-reason": { label: "거절", badgeClass: BADGE_STYLE.negative },

  // Commands & Suggestions
  "cmd-pos": { label: "지시·부탁", badgeClass: BADGE_STYLE.action },
  "lets-play": { label: "제안", badgeClass: BADGE_STYLE.action },

  // Grade 5 Sentence Type Badges
  "g5-from": { label: "출신", badgeClass: BADGE_STYLE.intro },
  "g5-from-feeling": { label: "안부·출신", badgeClass: BADGE_STYLE.intro },
  "g5-can-i": { label: "허락 질문", badgeClass: BADGE_STYLE.question },
  "g5-may-i": { label: "요청 질문", badgeClass: BADGE_STYLE.question },
  "g5-whose": { label: "소유 질문", badgeClass: BADGE_STYLE.question },
  "g5-its-owner": { label: "소유 대답", badgeClass: BADGE_STYLE.answer },
  "g5-what-are": { label: "복수 질문", badgeClass: BADGE_STYLE.question },
  "g5-theyre-items": { label: "복수 대답", badgeClass: BADGE_STYLE.answer },
  "g5-what-time-do": { label: "일과 질문", badgeClass: BADGE_STYLE.question },
  "g5-routine-at": { label: "일과 대답", badgeClass: BADGE_STYLE.answer },
  "g5-fav-subject": { label: "과목", badgeClass: BADGE_STYLE.answer },
  "g5-like-doing": { label: "선호 이유", badgeClass: BADGE_STYLE.warm },
  "g5-like-season": { label: "계절", badgeClass: BADGE_STYLE.answer },
  "g5-id-like": { label: "주문", badgeClass: BADGE_STYLE.answer },
  "g5-offer-some": { label: "권유 질문", badgeClass: BADGE_STYLE.question },
  "g5-its-taste": { label: "맛 묘사", badgeClass: BADGE_STYLE.warm },
  "g5-ill-future": { label: "미래 계획", badgeClass: BADGE_STYLE.answer },
  "g5-i-will-future": { label: "미래 계획", badgeClass: BADGE_STYLE.answer },
  "g5-past-did": { label: "과거 경험", badgeClass: BADGE_STYLE.answer },
  "g5-it-was": { label: "소감", badgeClass: BADGE_STYLE.warm },
  "g5-has-look": { label: "외모 묘사", badgeClass: BADGE_STYLE.intro },
  "g5-wearing": { label: "옷차림", badgeClass: BADGE_STYLE.warm },
  "g5-how-much-are": { label: "가격 질문", badgeClass: BADGE_STYLE.question },
  "g5-theyre-won": { label: "가격 대답", badgeClass: BADGE_STYLE.answer },
  "g5-there-is": { label: "집 구조", badgeClass: BADGE_STYLE.answer },
  "g5-whats-in": { label: "위치 질문", badgeClass: BADGE_STYLE.question },
  "g5-where-is": { label: "길 질문", badgeClass: BADGE_STYLE.question },
  "g5-next-to": { label: "길 안내", badgeClass: BADGE_STYLE.answer },
  "g5-want-be": { label: "장래희망", badgeClass: BADGE_STYLE.intro },
  "g5-want-do": { label: "희망 활동", badgeClass: BADGE_STYLE.answer },
  "g5-lets-go": { label: "제안", badgeClass: BADGE_STYLE.action },
  "g5-free-time": { label: "자유시간", badgeClass: BADGE_STYLE.answer },
  "g5-have-symptom": { label: "건강·증상", badgeClass: BADGE_STYLE.negative },
};

/** Returns a short semantic Korean badge label and style for a split sentence card. */
export function getSentenceTypeBadge(sub: SubPatternPractice): SentenceTypeBadge {
  if (SENTENCE_TYPE_BADGE_MAP[sub.id]) {
    return SENTENCE_TYPE_BADGE_MAP[sub.id];
  }
  if (sub.templateEn.trim().endsWith("?")) {
    return { label: "질문", badgeClass: BADGE_STYLE.question };
  }
  if (/\b(don't|can't|not)\b/i.test(sub.templateEn)) {
    return { label: "부정", badgeClass: BADGE_STYLE.negative };
  }
  return { label: "표현 연습", badgeClass: BADGE_STYLE.answer };
}

export type VocabMetaLookup = Map<string, { korean: string; emoji: string }>;

// ── Korean Hangul Batchim & Josa Helpers ──────────────────────────────────────
const DIGIT_HAS_BATCHIM = new Set(["0", "1", "3", "6", "7", "8"]);

/** Returns true if the final spoken syllable of `korean` has a batchim (받침). */
export function hasBatchim(korean: string): boolean {
  const cleaned = korean
    .trim()
    .replace(/\([^)]*\)/g, "")
    .replace(/[~.?!,\s]+$/g, "");
  if (!cleaned) return false;
  const ch = cleaned[cleaned.length - 1];
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0;
  }
  if (DIGIT_HAS_BATCHIM.has(ch)) return true;
  if (/^[2459]$/.test(ch)) return false;
  return false;
}

function isRieulBatchim(korean: string): boolean {
  const cleaned = korean
    .trim()
    .replace(/\([^)]*\)/g, "")
    .replace(/[~.?!,\s]+$/g, "");
  if (!cleaned) return false;
  const code = cleaned.charCodeAt(cleaned.length - 1);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 === 8;
  }
  return cleaned.endsWith("1") || cleaned.endsWith("7") || cleaned.endsWith("8");
}

export type JosaType =
  | "은/는"
  | "이/가"
  | "을/를"
  | "이에요/예요"
  | "이야/야"
  | "와/과"
  | "으로/로";

export function josa(korean: string, type: JosaType): string {
  const batchim = hasBatchim(korean);
  switch (type) {
    case "은/는":
      return batchim ? "은" : "는";
    case "이/가":
      return batchim ? "이" : "가";
    case "을/를":
      return batchim ? "을" : "를";
    case "이에요/예요":
      return batchim ? "이에요" : "예요";
    case "이야/야":
      return batchim ? "이야" : "야";
    case "와/과":
      return batchim ? "과" : "와";
    case "으로/로":
      if (!batchim || isRieulBatchim(korean)) return "로";
      return "으로";
  }
}

export function withJosa(korean: string, type: JosaType): string {
  return `${korean}${josa(korean, type)}`;
}

export interface KoreanTranslationParts {
  before: string;
  slot: string | null;
  after: string;
}

const KOREAN_BOUNDARY_SUFFIXES = [
  "이 ",
  "가 ",
  "을 ",
  "를 ",
  "은 ",
  "는 ",
  "이에요.",
  "예요.",
  "이야.",
  "야.",
  "지 마세요.",
  "지 마세요",
  "고 있어요.",
  "고 있어요",
  " 수 있어요.",
  " 수 없어요.",
  " 수 있나요?",
  " 거예요.",
  "어요.",
  "아요.",
  "해요.",
  "요.",
  "요?",
  "나요?",
  "인가요?",
  ".",
  "?",
  "!",
];

function trimSlotWhitespace(
  before: string,
  slot: string,
  after: string
): KoreanTranslationParts {
  const leadMatch = slot.match(/^(\s+)/);
  const trailMatch = slot.match(/(\s+)$/);
  const lead = leadMatch ? leadMatch[1] : "";
  const trail = trailMatch ? trailMatch[1] : "";
  const trimmed = slot.trim();
  return {
    before: before + lead,
    slot: trimmed.length > 0 ? trimmed : null,
    after: trail + after,
  };
}

/**
 * Splits a Korean translation line into fixed grammar frame (`before` / `after`,
 * including attached Korean particles like 이/가, 을/를, 은/는, 이에요/예요) and
 * the swappable word/phrase (`slot`, or `null` in the blank state).
 */
export function splitKoreanTranslation(
  sub: SubPatternPractice,
  activeOption: SentenceSlotOption | null
): KoreanTranslationParts {
  const rawEmpty = cleanKoreanDisplay(sub.emptyKorean || "");
  const hasBlank = rawEmpty.includes("___");
  const hasTilde = !hasBlank && rawEmpty.includes("~");
  let emptyBefore = "";
  let emptyAfter = "";
  let hasEmptyAnchor = false;
  if (hasBlank) {
    const idx = rawEmpty.indexOf("___");
    emptyBefore = rawEmpty.slice(0, idx);
    emptyAfter = rawEmpty.slice(idx + 3);
    hasEmptyAnchor = true;
  } else if (hasTilde) {
    const idx = rawEmpty.indexOf("~");
    emptyBefore = rawEmpty.slice(0, idx);
    emptyAfter = rawEmpty.slice(idx + 1);
    hasEmptyAnchor = true;
  }

  // 1. Blank state: no chip selected yet
  if (!activeOption) {
    if (hasEmptyAnchor) {
      return { before: emptyBefore, slot: null, after: emptyAfter };
    }
    return { before: rawEmpty, slot: null, after: "" };
  }

  const full = cleanKoreanDisplay(activeOption.fullKorean || "");
  if (!full) {
    return { before: emptyBefore, slot: null, after: emptyAfter };
  }

  // 2. Priority 1: Direct match of `activeOption.korean` (keeps attached particles in `after`)
  const optKo = (activeOption.korean || "").trim();
  const optKoNoParen = optKo.replace(/\([^)]*\)/g, "").trim();
  const needles: string[] = [];
  if (optKo) needles.push(optKo);
  if (optKoNoParen && optKoNoParen !== optKo) needles.push(optKoNoParen);

  for (const needle of needles) {
    let idx = -1;
    if (emptyBefore && full.startsWith(emptyBefore)) {
      idx = full.indexOf(needle, emptyBefore.length);
    }
    if (idx < 0) idx = full.indexOf(needle);
    if (idx >= 0) {
      return trimSlotWhitespace(
        full.slice(0, idx),
        full.slice(idx, idx + needle.length),
        full.slice(idx + needle.length)
      );
    }
  }

  // 3. Priority 2: Exact prefix + suffix match from `emptyKorean` anchors
  if (hasEmptyAnchor && (emptyBefore.length > 0 || emptyAfter.length > 0)) {
    const prefixOk = !emptyBefore || full.startsWith(emptyBefore);
    const suffixOk = !emptyAfter || full.endsWith(emptyAfter);
    if (prefixOk && suffixOk && emptyBefore.length + emptyAfter.length < full.length) {
      const mid = full.slice(emptyBefore.length, full.length - emptyAfter.length);
      if (mid.trim().length > 0) {
        return trimSlotWhitespace(emptyBefore, mid, emptyAfter);
      }
    }
  }

  // 4. Priority 3: Longest common prefix & suffix across `sub.options` `fullKorean`
  const list = Array.from(
    new Set(
      sub.options
        .map((o) => cleanKoreanDisplay(o.fullKorean || ""))
        .filter(Boolean)
    )
  );
  if (list.length >= 2) {
    let minLen = list[0].length;
    for (const s of list) if (s.length < minLen) minLen = s.length;

    let lcp = 0;
    while (lcp < minLen && list.every((s) => s[lcp] === list[0][lcp])) {
      lcp++;
    }
    // Snap LCP back to last space boundary (or emptyBefore.length) so words aren't clipped
    if (hasEmptyAnchor && emptyBefore && full.startsWith(emptyBefore) && lcp >= emptyBefore.length) {
      lcp = emptyBefore.length;
    } else if (lcp > 0 && lcp < minLen && list[0][lcp - 1] !== " ") {
      const lastSpace = list[0].slice(0, lcp).lastIndexOf(" ");
      lcp = lastSpace >= 0 ? lastSpace + 1 : 0;
    }

    let maxTail = Infinity;
    for (const s of list) maxTail = Math.min(maxTail, s.length - lcp);
    let lcs = 0;
    while (
      lcs < maxTail &&
      list.every(
        (s) => s[s.length - 1 - lcs] === list[0][list[0].length - 1 - lcs]
      )
    ) {
      lcs++;
    }

    // Snap LCS to a space boundary or a recognized Korean grammatical ending/particle
    let snappedLcs = 0;
    if (lcs > 0) {
      const suffix = full.slice(full.length - lcs);
      if (suffix.startsWith(" ")) {
        snappedLcs = lcs;
      } else {
        for (const end of KOREAN_BOUNDARY_SUFFIXES) {
          if (suffix === end || suffix.startsWith(end)) {
            snappedLcs = lcs;
            break;
          }
        }
        if (snappedLcs === 0) {
          const sp = suffix.indexOf(" ");
          if (sp >= 0) {
            snappedLcs = suffix.length - sp;
          } else {
            for (const end of KOREAN_BOUNDARY_SUFFIXES) {
              const pos = suffix.indexOf(end);
              if (pos >= 0 && suffix.length - pos > snappedLcs) {
                snappedLcs = suffix.length - pos;
              }
            }
          }
        }
      }
    }

    if (
      lcp + snappedLcs < full.length &&
      (lcp > 0 || snappedLcs > 0)
    ) {
      const before = full.slice(0, lcp);
      const after = snappedLcs > 0 ? full.slice(full.length - snappedLcs) : "";
      const slot = full.slice(lcp, full.length - snappedLcs);
      if (slot.trim().length > 0) {
        return trimSlotWhitespace(before, slot, after);
      }
    }
  }

  // 5. Priority 4: Graceful fallback — keep trailing sentence punctuation in teal frame
  const punctMatch = full.match(/^([\s\S]*?)([.?!]+)$/);
  if (punctMatch && punctMatch[1].trim().length > 0) {
    return trimSlotWhitespace("", punctMatch[1], punctMatch[2]);
  }
  return { before: "", slot: full, after: "" };
}

/**
 * Cleans raw bracket placeholders and fallback parenthesized particles
 * (used for display clarity on Grade 5–6 or generic fallback Korean lines).
 */
export function cleanKoreanDisplay(text: string): string {
  if (!text) return "";
  return text
    .replace(/\[\s*___\s*\]/g, "___")
    .replace(/을\(를\)/g, "를")
    .replace(/이\(가\)/g, "가")
    .replace(/은\(는\)/g, "는")
    .replace(/와\(과\)/g, "와")
    .replace(/\(이\)에요/g, "예요")
    .replace(/\(이\)야/g, "야")
    .replace(/\s+/g, " ")
    .trim();
}

/** Splits a teacher tip into concise, scannable lines. */
export function formatTeacherTipLines(tip: string): string[] {
  const trimmed = tip.trim();
  if (!trimmed) return [];
  const parts = trimmed
    .split(/(?<=[.!])\s+(?=[가-힣A-Z0-9'"])/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [trimmed];
}

// ── Complete Korean Word & Phrase Dictionary for Grade 3 & Grade 4 ───────────
const WORD_META_KO: Record<string, { korean: string; emoji: string }> = {
  // Names & greeting targets
  abc: { korean: "알파벳", emoji: "🔤" },
  everyone: { korean: "여러분", emoji: "🙌" },
  olly: { korean: "올리", emoji: "🦉" },
  momo: { korean: "모모", emoji: "🐵" },
  mina: { korean: "미나", emoji: "👧" },
  minho: { korean: "민호", emoji: "👦" },
  suho: { korean: "수호", emoji: "👦" },
  coco: { korean: "코코", emoji: "🐵" },
  mo: { korean: "모", emoji: "🌟" },
  leo: { korean: "레오", emoji: "🦁" },
  hana: { korean: "하나", emoji: "👧" },
  zico: { korean: "지코", emoji: "🧢" },
  siyun: { korean: "시윤", emoji: "👧" },
  yeji: { korean: "예지", emoji: "👧" },
  dito: { korean: "디토", emoji: "🤖" },
  bruno: { korean: "브루노", emoji: "🧑" },
  siwu: { korean: "시우", emoji: "👦" },
  camila: { korean: "카밀라", emoji: "👧" },
  sally: { korean: "샐리", emoji: "👧" },
  amy: { korean: "에이미", emoji: "👩" },
  hani: { korean: "하니", emoji: "🌟" },
  kaya: { korean: "카야", emoji: "👧" },
  andy: { korean: "앤디", emoji: "👦" },

  // Demonstratives & Pronouns
  this: { korean: "이것", emoji: "👉" },
  that: { korean: "저것", emoji: "👈" },
  it: { korean: "그것", emoji: "🐾" },
  he: { korean: "그", emoji: "🙋‍♂️" },
  she: { korean: "그녀", emoji: "🙋‍♀️" },

  // Time of day
  morning: { korean: "아침", emoji: "🌅" },
  afternoon: { korean: "오후", emoji: "☀️" },
  evening: { korean: "저녁", emoji: "🌇" },
  night: { korean: "밤", emoji: "🌙" },

  // Greeting / feeling / trait adjectives
  good: { korean: "좋은", emoji: "😊" },
  great: { korean: "아주 좋은", emoji: "🤩" },
  fine: { korean: "괜찮은", emoji: "👍" },
  "not bad": { korean: "그럭저럭인", emoji: "🙂" },
  sleepy: { korean: "졸린", emoji: "😪" },
  happy: { korean: "행복한", emoji: "😊" },
  sad: { korean: "슬픈", emoji: "😢" },
  angry: { korean: "화난", emoji: "😠" },
  hungry: { korean: "배고픈", emoji: "😋" },
  thirsty: { korean: "목마른", emoji: "🥤" },
  tired: { korean: "피곤한", emoji: "🥱" },
  full: { korean: "배부른", emoji: "😌" },
  busy: { korean: "바쁜", emoji: "🏃" },
  sick: { korean: "아픈", emoji: "🤒" },
  okay: { korean: "괜찮은", emoji: "👌" },
  big: { korean: "큰", emoji: "🐘" },
  small: { korean: "작은", emoji: "🐭" },
  long: { korean: "긴", emoji: "📏" },
  short: { korean: "짧은", emoji: "📐" },
  tall: { korean: "키가 큰", emoji: "🦒" },
  cute: { korean: "귀여운", emoji: "🐱" },
  pretty: { korean: "예쁜", emoji: "🌸" },
  cool: { korean: "멋진", emoji: "😎" },
  strong: { korean: "힘센", emoji: "💪" },
  beautiful: { korean: "아름다운", emoji: "✨" },
  nice: { korean: "멋진", emoji: "✨" },

  // Colors
  red: { korean: "빨간색", emoji: "🔴" },
  orange: { korean: "주황색", emoji: "🟠" },
  yellow: { korean: "노란색", emoji: "🟡" },
  green: { korean: "초록색", emoji: "🟢" },
  blue: { korean: "파란색", emoji: "🔵" },
  black: { korean: "검정색", emoji: "⚫" },
  white: { korean: "하얀색", emoji: "⚪" },
  purple: { korean: "보라색", emoji: "🟣" },
  pink: { korean: "분홍색", emoji: "🩷" },
  brown: { korean: "갈색", emoji: "🤎" },
  gray: { korean: "회색", emoji: "🩶" },

  // Family & people
  mom: { korean: "엄마", emoji: "👩" },
  mother: { korean: "어머니", emoji: "👩" },
  dad: { korean: "아빠", emoji: "👨" },
  father: { korean: "아버지", emoji: "👨" },
  sister: { korean: "여자 형제", emoji: "👧" },
  brother: { korean: "남자 형제", emoji: "👦" },
  grandma: { korean: "할머니", emoji: "👵" },
  grandmother: { korean: "할머니", emoji: "👵" },
  grandpa: { korean: "할아버지", emoji: "👴" },
  grandfather: { korean: "할아버지", emoji: "👴" },
  friend: { korean: "친구", emoji: "🤝" },
  teacher: { korean: "선생님", emoji: "👩‍🏫" },
  aunt: { korean: "이모·고모", emoji: "👩" },
  uncle: { korean: "삼촌", emoji: "👨" },

  // School & classroom items / things
  bag: { korean: "가방", emoji: "🎒" },
  ball: { korean: "공", emoji: "⚽" },
  book: { korean: "책", emoji: "📘" },
  chair: { korean: "의자", emoji: "🪑" },
  cup: { korean: "컵", emoji: "🥤" },
  pencil: { korean: "연필", emoji: "✏️" },
  pen: { korean: "펜", emoji: "🖊️" },
  eraser: { korean: "지우개", emoji: "🧹" },
  brush: { korean: "붓", emoji: "🖌️" },
  "glue stick": { korean: "딱풀", emoji: "🧴" },
  ruler: { korean: "자", emoji: "📏" },
  scissors: { korean: "가위", emoji: "✂️" },
  crayon: { korean: "크레용", emoji: "🖍️" },
  notebook: { korean: "공책", emoji: "📓" },
  "pencil case": { korean: "필통", emoji: "✏️" },
  tape: { korean: "테이프", emoji: "🩹" },
  camera: { korean: "카메라", emoji: "📷" },
  toy: { korean: "장난감", emoji: "🧸" },
  doll: { korean: "인형", emoji: "🪆" },
  umbrella: { korean: "우산", emoji: "☂️" },
  hat: { korean: "모자", emoji: "👒" },
  cap: { korean: "야구모자", emoji: "🧢" },
  clock: { korean: "시계", emoji: "🕒" },
  watch: { korean: "손목시계", emoji: "⌚" },
  car: { korean: "자동차", emoji: "🚗" },
  bike: { korean: "자전거", emoji: "🚲" },
  robot: { korean: "로봇", emoji: "🤖" },
  door: { korean: "문", emoji: "🚪" },
  window: { korean: "창문", emoji: "🪟" },
  box: { korean: "상자", emoji: "📦" },
  fan: { korean: "선풍기", emoji: "🌀" },
  map: { korean: "지도", emoji: "🗺️" },
  egg: { korean: "달걀", emoji: "🥚" },
  boat: { korean: "배", emoji: "⛵" },
  drone: { korean: "드론", emoji: "🛸" },
  piano: { korean: "피아노", emoji: "🎹" },
  violin: { korean: "바이올린", emoji: "🎻" },
  kite: { korean: "연", emoji: "🪁" },
  phone: { korean: "휴대폰", emoji: "📱" },
  scarf: { korean: "목도리", emoji: "🧣" },
  bat: { korean: "야구방망이", emoji: "🏏" },
  bed: { korean: "침대", emoji: "🛏️" },
  shoe: { korean: "신발", emoji: "👟" },
  glove: { korean: "장갑", emoji: "🧤" },
  case: { korean: "필통·케이스", emoji: "💼" },
  coat: { korean: "코트", emoji: "🧥" },
  dress: { korean: "드레스", emoji: "👗" },
  shirt: { korean: "셔츠", emoji: "👕" },
  skirt: { korean: "치마", emoji: "👗" },
  jacket: { korean: "재킷", emoji: "🧥" },
  "t-shirt": { korean: "티셔츠", emoji: "👕" },
  bottle: { korean: "물병", emoji: "🍼" },
  belt: { korean: "벨트", emoji: "🪢" },
  ribbon: { korean: "리본", emoji: "🎀" },
  sweater: { korean: "스웨터", emoji: "🧶" },
  comic: { korean: "만화책", emoji: "📖" },
  "comic book": { korean: "만화책", emoji: "📖" },
  helmet: { korean: "헬멧", emoji: "🪖" },
  "jump rope": { korean: "줄넘기", emoji: "🤸" },
  "toy car": { korean: "장난감 자동차", emoji: "🏎️" },
  "soccer ball": { korean: "축구공", emoji: "⚽" },
  hairpin: { korean: "머리핀", emoji: "🎀" },
  key: { korean: "열쇠", emoji: "🔑" },
  ring: { korean: "반지", emoji: "💍" },
  desk: { korean: "책상", emoji: "🪑" },
  table: { korean: "식탁", emoji: "🪑" },
  glasses: { korean: "안경", emoji: "👓" },

  // Animals
  bear: { korean: "곰", emoji: "🐻" },
  cat: { korean: "고양이", emoji: "🐱" },
  dog: { korean: "강아지", emoji: "🐶" },
  monkey: { korean: "원숭이", emoji: "🐵" },
  rabbit: { korean: "토끼", emoji: "🐰" },
  bird: { korean: "새", emoji: "🐦" },
  cow: { korean: "소", emoji: "🐮" },
  duck: { korean: "오리", emoji: "🦆" },
  pig: { korean: "돼지", emoji: "🐷" },
  lion: { korean: "사자", emoji: "🦁" },
  tiger: { korean: "호랑이", emoji: "🐯" },
  zebra: { korean: "얼룩말", emoji: "🦓" },
  panda: { korean: "판다", emoji: "🐼" },
  horse: { korean: "말", emoji: "🐴" },
  fox: { korean: "여우", emoji: "🦊" },
  shark: { korean: "상어", emoji: "🦈" },
  kangaroo: { korean: "캥거루", emoji: "🦘" },
  elephant: { korean: "코끼리", emoji: "🐘" },
  frog: { korean: "개구리", emoji: "🐸" },
  iguana: { korean: "이구아나", emoji: "🦎" },
  bee: { korean: "꿀벌", emoji: "🐝" },

  // Food & Drinks
  apple: { korean: "사과", emoji: "🍎" },
  banana: { korean: "바나나", emoji: "🍌" },
  kiwi: { korean: "키위", emoji: "🥝" },
  tomato: { korean: "토마토", emoji: "🍅" },
  potato: { korean: "감자", emoji: "🥔" },
  carrot: { korean: "당근", emoji: "🥕" },
  lemon: { korean: "레몬", emoji: "🍋" },
  melon: { korean: "멜론", emoji: "🍈" },
  oranges: { korean: "오렌지", emoji: "🍊" },
  "an orange": { korean: "오렌지", emoji: "🍊" },
  fig: { korean: "무화과", emoji: "🫐" },
  doughnut: { korean: "도넛", emoji: "🍩" },
  cookie: { korean: "쿠키", emoji: "🍪" },
  grapes: { korean: "포도", emoji: "🍇" },
  bean: { korean: "콩", emoji: "🫘" },
  chip: { korean: "감자칩", emoji: "🍟" },
  macaron: { korean: "마카롱", emoji: "🧁" },
  vegetable: { korean: "채소", emoji: "🥬" },
  hamburger: { korean: "햄버거", emoji: "🍔" },
  sandwich: { korean: "샌드위치", emoji: "🥪" },
  pizza: { korean: "피자", emoji: "🍕" },
  salad: { korean: "샐러드", emoji: "🥗" },
  chicken: { korean: "치킨", emoji: "🍗" },
  fish: { korean: "생선", emoji: "🐟" },
  steak: { korean: "스테이크", emoji: "🥩" },
  bread: { korean: "빵", emoji: "🍞" },
  cheese: { korean: "치즈", emoji: "🧀" },
  cake: { korean: "케이크", emoji: "🍰" },
  milk: { korean: "우유", emoji: "🥛" },
  juice: { korean: "주스", emoji: "🧃" },
  curry: { korean: "카레", emoji: "🍛" },
  soup: { korean: "수프", emoji: "🥣" },
  "ice cream": { korean: "아이스크림", emoji: "🍦" },
  candy: { korean: "사탕", emoji: "🍬" },
  noodles: { korean: "국수", emoji: "🍜" },
  rice: { korean: "밥", emoji: "🍚" },
  spaghetti: { korean: "스파게티", emoji: "🍝" },
  water: { korean: "물", emoji: "💧" },
  beef: { korean: "소고기", emoji: "🥩" },

  // Actions / Commands
  "sit down": { korean: "앉아 주세요", emoji: "🪑" },
  "stand up": { korean: "일어서 주세요", emoji: "🧍" },
  "come here": { korean: "이리 오세요", emoji: "👋" },
  "open the door": { korean: "문을 열어 주세요", emoji: "🚪" },
  "close the door": { korean: "문을 닫아 주세요", emoji: "🚪" },
  "don't run": { korean: "뛰지 마세요", emoji: "🚫" },
  "don't touch": { korean: "만지지 마세요", emoji: "✋" },
  "don't push": { korean: "밀지 마세요", emoji: "🙌" },
  "don't talk": { korean: "떠들지 마세요", emoji: "🤫" },
  "don't eat": { korean: "먹지 마세요", emoji: "🍽️" },
  run: { korean: "뛰다", emoji: "🏃" },
  push: { korean: "밀다", emoji: "🙌" },
  touch: { korean: "만지다", emoji: "✋" },
  talk: { korean: "떠들다", emoji: "🤫" },
  eat: { korean: "먹다", emoji: "🍽️" },
  enter: { korean: "들어가다", emoji: "🚪" },
  kick: { korean: "발로 차다", emoji: "⚽" },
  sit: { korean: "앉다", emoji: "🪑" },
  "sit here": { korean: "여기 앉다", emoji: "🪑" },
  swim: { korean: "수영하다", emoji: "🏊" },
  jump: { korean: "점프하다", emoji: "🦘" },
  dance: { korean: "춤추다", emoji: "💃" },
  sing: { korean: "노래하다", emoji: "🎤" },
  skate: { korean: "스케이트 타다", emoji: "⛸️" },
  ski: { korean: "스키 타다", emoji: "🎿" },
  climb: { korean: "오르다", emoji: "🧗" },
  dive: { korean: "다이빙하다", emoji: "🤿" },
  fly: { korean: "날다", emoji: "🕊️" },
  catch: { korean: "잡다", emoji: "🧤" },
  slide: { korean: "미끄러지다", emoji: "🛝" },
  walk: { korean: "걷다", emoji: "🚶" },

  // Numbers & Prices
  one: { korean: "1", emoji: "1️⃣" },
  two: { korean: "2", emoji: "2️⃣" },
  three: { korean: "3", emoji: "3️⃣" },
  four: { korean: "4", emoji: "4️⃣" },
  five: { korean: "5", emoji: "5️⃣" },
  six: { korean: "6", emoji: "6️⃣" },
  seven: { korean: "7", emoji: "7️⃣" },
  eight: { korean: "8", emoji: "8️⃣" },
  nine: { korean: "9", emoji: "9️⃣" },
  ten: { korean: "10", emoji: "🔟" },
  eleven: { korean: "11", emoji: "🎂" },
  twelve: { korean: "12", emoji: "🕛" },
  "two hundred": { korean: "200", emoji: "🪙" },
  "three hundred": { korean: "300", emoji: "🪙" },
  "500": { korean: "500", emoji: "🪙" },
  "five hundred": { korean: "500", emoji: "🪙" },
  "700": { korean: "700", emoji: "🪙" },
  "seven hundred": { korean: "700", emoji: "🪙" },
  "nine hundred": { korean: "900", emoji: "🪙" },
  "three thousand": { korean: "3,000", emoji: "💵" },
  "six thousand": { korean: "6,000", emoji: "💵" },

  // Weather
  sunny: { korean: "맑음", emoji: "☀️" },
  cloudy: { korean: "흐림", emoji: "☁️" },
  raining: { korean: "비 오는 중", emoji: "🌧️" },
  rainy: { korean: "비", emoji: "🌧️" },
  snowing: { korean: "눈 오는 중", emoji: "❄️" },
  snowy: { korean: "눈", emoji: "❄️" },
  windy: { korean: "바람 부는 날", emoji: "💨" },
  cold: { korean: "추움", emoji: "🥶" },
  hot: { korean: "더움", emoji: "🥵" },

  // Sports
  soccer: { korean: "축구", emoji: "⚽" },
  baseball: { korean: "야구", emoji: "⚾" },
  basketball: { korean: "농구", emoji: "🏀" },
  badminton: { korean: "배드민턴", emoji: "🏸" },
  tennis: { korean: "테니스", emoji: "🎾" },
  dodgeball: { korean: "피구", emoji: "🏐" },

  // Place prepositions
  in: { korean: "안", emoji: "📦" },
  on: { korean: "위", emoji: "⬆️" },
  under: { korean: "아래", emoji: "⬇️" },
  over: { korean: "위쪽", emoji: "〰️" },

  // Clock time & daily activities
  "8 o'clock": { korean: "8시 정각", emoji: "🕗" },
  "10 o'clock": { korean: "10시 정각", emoji: "🕙" },
  "one o'clock": { korean: "1시 정각", emoji: "🕐" },
  "seven thirty": { korean: "7시 30분", emoji: "🕢" },
  "eight twenty": { korean: "8시 20분", emoji: "🕗" },
  "ten thirty": { korean: "10시 30분", emoji: "🕥" },
  "eleven twenty": { korean: "11시 20분", emoji: "🕚" },
  "twelve thirty": { korean: "12시 30분", emoji: "🕧" },
  school: { korean: "학교", emoji: "🏫" },
  breakfast: { korean: "아침 식사", emoji: "🥐" },
  lunch: { korean: "점심 식사", emoji: "🍱" },
  dinner: { korean: "저녁 식사", emoji: "🍽️" },
  class: { korean: "수업", emoji: "📚" },
  art: { korean: "미술", emoji: "🎨" },

  // Months of the year
  january: { korean: "1월", emoji: "❄️" },
  february: { korean: "2월", emoji: "⛄" },
  march: { korean: "3월", emoji: "🌱" },
  april: { korean: "4월", emoji: "🌸" },
  may: { korean: "5월", emoji: "🌿" },
  june: { korean: "6월", emoji: "☀️" },
  july: { korean: "7월", emoji: "🍉" },
  august: { korean: "8월", emoji: "🏖️" },
  september: { korean: "9월", emoji: "🍁" },
  october: { korean: "10월", emoji: "🎃" },
  november: { korean: "11월", emoji: "🍂" },
  december: { korean: "12월", emoji: "🎄" },

  // Days of the week & class subjects
  monday: { korean: "월요일", emoji: "📅" },
  tuesday: { korean: "화요일", emoji: "📅" },
  wednesday: { korean: "수요일", emoji: "📅" },
  thursday: { korean: "목요일", emoji: "📅" },
  friday: { korean: "금요일", emoji: "🎉" },
  saturday: { korean: "토요일", emoji: "🌤️" },
  sunday: { korean: "일요일", emoji: "☀️" },
  cooking: { korean: "요리", emoji: "🍳" },
  computer: { korean: "컴퓨터", emoji: "💻" },
  music: { korean: "음악", emoji: "🎵" },
  sport: { korean: "체육", emoji: "⚽" },

  // Present continuous (-ing)
  cleaning: { korean: "청소", emoji: "🧹" },
  "cleaning the park": { korean: "공원 청소", emoji: "🌳" },
  "drawing a picture": { korean: "그림 그리기", emoji: "🎨" },
  "reading a book": { korean: "책 읽기", emoji: "📖" },
  dancing: { korean: "춤추기", emoji: "💃" },
  "drinking water": { korean: "물 마시기", emoji: "💧" },
  "making a card": { korean: "카드 만들기", emoji: "💌" },
  "listening to music": { korean: "음악 듣기", emoji: "🎧" },
  sleeping: { korean: "잠자기", emoji: "😴" },
  baking: { korean: "빵 굽기", emoji: "🥐" },
  "watering the flowers": { korean: "꽃에 물 주기", emoji: "🌸" },
  "doing my homework": { korean: "숙제하기", emoji: "📝" },
  "doing homework": { korean: "숙제하기", emoji: "📝" },
  "flying a drone": { korean: "드론 날리기", emoji: "🛸" },
  "picking up trash": { korean: "쓰레기 줍기", emoji: "♻️" },
  "watching tv": { korean: "TV 보기", emoji: "📺" },
  "playing soccer": { korean: "축구하기", emoji: "⚽" },
  "playing a game": { korean: "게임하기", emoji: "🎮" },
  "playing the violin": { korean: "바이올린 연주", emoji: "🎻" },

  // Jobs
  doctor: { korean: "의사", emoji: "👩‍⚕️" },
  pilot: { korean: "조종사", emoji: "🧑‍✈️" },
  farmer: { korean: "농부", emoji: "👨‍🌾" },
  cook: { korean: "요리사", emoji: "👩‍🍳" },
  firefighter: { korean: "소방관", emoji: "🧑‍🚒" },
  model: { korean: "모델", emoji: "🕺" },
  nurse: { korean: "간호사", emoji: "🧑‍⚕️" },
  painter: { korean: "화가", emoji: "🎨" },
  writer: { korean: "작가", emoji: "✍️" },
  singer: { korean: "가수", emoji: "🎤" },
  scientist: { korean: "과학자", emoji: "🔬" },

  // Weekend routines
  "play the piano": { korean: "피아노 치기", emoji: "🎹" },
  "ride my bike": { korean: "자전거 타기", emoji: "🚲" },
  "walk my dog": { korean: "강아지 산책", emoji: "🐶" },
  "watch movies": { korean: "영화 보기", emoji: "🎬" },
};

// Plural nouns -> Korean singular noun + appropriate counter for "How many?"
const ANIMAL_NOUNS = new Set([
  "bear", "cat", "dog", "monkey", "rabbit", "bird", "cow", "duck",
  "pig", "lion", "tiger", "zebra", "panda", "horse", "fox", "shark",
  "kangaroo", "elephant", "frog", "iguana", "bee",
]);

function baseFromDisplay(english: string): string {
  const lower = english.trim().toLowerCase();
  if (WORD_META_KO[lower]) return lower;
  const noArticle = lower.replace(/^(an?|the)\s+/i, "");
  if (WORD_META_KO[noArticle]) return noArticle;
  // Naive singularize for plurals like carrots -> carrot, tomatoes -> tomato, boxes -> box
  if (noArticle.endsWith("ies")) {
    const cand = noArticle.slice(0, -3) + "y";
    if (WORD_META_KO[cand]) return cand;
  }
  if (noArticle.endsWith("es")) {
    const cand = noArticle.slice(0, -2);
    if (WORD_META_KO[cand]) return cand;
  }
  if (noArticle.endsWith("s") && !noArticle.endsWith("ss")) {
    const cand = noArticle.slice(0, -1);
    if (WORD_META_KO[cand]) return cand;
  }
  return noArticle;
}

function resolveWordMeta(
  baseWord: string,
  englishDisplay: string,
  vocabLookup: VocabMetaLookup
): { korean: string; emoji: string } {
  const exact = WORD_META_KO[englishDisplay.trim().toLowerCase()];
  if (exact) return exact;
  const byBase = WORD_META_KO[baseWord.trim().toLowerCase()];
  if (byBase) return byBase;
  const inferred = baseFromDisplay(englishDisplay);
  if (WORD_META_KO[inferred]) return WORD_META_KO[inferred];
  const fromVocab =
    vocabLookup.get(baseWord.toLowerCase()) ?? vocabLookup.get(inferred);
  if (fromVocab && !/^[a-z\s]+$/i.test(fromVocab.korean)) {
    return fromVocab;
  }
  return { korean: "단어", emoji: "💬" };
}

// ── Natural Korean Predicates ────────────────────────────────────────────────
const ACTION_VERB_STEM_KO: Record<string, string> = {
  swim: "수영할",
  jump: "점프할",
  run: "달릴",
  dance: "춤출",
  sing: "노래할",
  skate: "스케이트 탈",
  ski: "스키 탈",
  climb: "오를",
  dive: "다이빙할",
  fly: "날",
  catch: "잡을",
  kick: "찰",
  slide: "미끄러질",
  walk: "걸을",
};

const DONT_ACTION_KO: Record<string, string> = {
  run: "뛰지 마세요",
  push: "밀지 마세요",
  touch: "만지지 마세요",
  talk: "떠들지 마세요",
  eat: "먹지 마세요",
  enter: "들어가지 마세요",
  kick: "차지 마세요",
  sit: "앉지 마세요",
  "sit here": "여기에 앉지 마세요",
};

const FEELING_STATEMENT_KO: Record<string, string> = {
  happy: "나는 행복해요.",
  sad: "나는 슬퍼요.",
  angry: "나는 화가 나요.",
  hungry: "나는 배고파요.",
  thirsty: "나는 목말라요.",
  tired: "나는 피곤해요.",
  full: "나는 배불러요.",
  sleepy: "나는 졸려요.",
  busy: "나는 바빠요.",
  sick: "나는 아파요.",
  okay: "나는 괜찮아요.",
  good: "나는 좋아요.",
  great: "나는 아주 좋아요.",
  fine: "나는 잘 지내요.",
};

const FEELING_QUESTION_KO: Record<string, string> = {
  happy: "행복한가요?",
  sad: "슬픈가요?",
  angry: "화났나요?",
  hungry: "배고픈가요?",
  thirsty: "목마른가요?",
  tired: "피곤한가요?",
  full: "배부른가요?",
  sleepy: "졸린가요?",
  busy: "바쁜가요?",
  sick: "아픈가요?",
  okay: "괜찮나요?",
};

const TRAIT_STATEMENT_KO: Record<string, string> = {
  big: "커요",
  small: "작아요",
  tall: "키가 커요",
  cute: "귀여워요",
  pretty: "예뻐요",
  cool: "멋져요",
  strong: "힘이 세요",
  beautiful: "아름다워요",
  nice: "멋져요",
  long: "길어요",
  short: "짧아요",
};

const WEATHER_STATEMENT_KO: Record<string, string> = {
  sunny: "날씨가 맑아요.",
  cloudy: "날씨가 흐려요.",
  raining: "비가 오고 있어요.",
  rainy: "비가 와요.",
  snowing: "눈이 오고 있어요.",
  snowy: "눈이 와요.",
  windy: "바람이 불어요.",
  cold: "날씨가 추워요.",
  hot: "날씨가 더워요.",
};

const TIME_FOR_FULL_KO: Record<string, string> = {
  school: "학교 갈 시간이에요.",
  breakfast: "아침 먹을 시간이에요.",
  lunch: "점심 먹을 시간이에요.",
  dinner: "저녁 먹을 시간이에요.",
  bed: "잠잘 시간이에요.",
  class: "수업할 시간이에요.",
  art: "미술 수업 시간이에요.",
};

const ING_CLAUSE_KO: Record<string, string> = {
  cooking: "요리하고 있어요",
  cleaning: "청소하고 있어요",
  "cleaning the park": "공원을 청소하고 있어요",
  "drawing a picture": "그림을 그리고 있어요",
  "reading a book": "책을 읽고 있어요",
  dancing: "춤추고 있어요",
  "drinking water": "물을 마시고 있어요",
  "making a card": "카드를 만들고 있어요",
  "listening to music": "음악을 듣고 있어요",
  sleeping: "잠자고 있어요",
  baking: "빵을 굽고 있어요",
  "watering the flowers": "꽃에 물 주고 있어요",
  "doing my homework": "숙제하고 있어요",
  "doing homework": "숙제하고 있어요",
  "flying a drone": "드론을 날리고 있어요",
  "picking up trash": "쓰레기를 줍고 있어요",
  "watching tv": "TV를 보고 있어요",
  "playing soccer": "축구 하고 있어요",
  "playing a game": "게임하고 있어요",
  "playing the violin": "바이올린을 연주하고 있어요",
};

const ROUTINE_CLAUSE_KO: Record<string, string> = {
  "play the piano": "피아노를 쳐요",
  "ride my bike": "자전거를 타요",
  "walk my dog": "강아지를 산책시켜요",
  "watch movies": "영화를 봐요",
};

const DRINK_NOUNS = new Set(["milk", "juice", "water", "soup"]);

const NUMBER_NATIVE_COUNT: Record<string, string> = {
  one: "한",
  two: "두",
  three: "세",
  four: "네",
  five: "다섯",
  six: "여섯",
  seven: "일곱",
  eight: "여덟",
  nine: "아홉",
  ten: "열",
};

// ── Option Builder Helper ────────────────────────────────────────────────────
function makeOption(
  baseWord: string,
  english: string,
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  overrideId?: string
): SentenceSlotOption {
  const meta = resolveWordMeta(baseWord, english, vocabLookup);
  return {
    id: (overrideId ?? baseWord).toLowerCase(),
    english,
    korean: meta.korean,
    emoji: meta.emoji,
    fullKorean: buildFullKorean(meta.korean, english, baseWord.toLowerCase()),
  };
}

function dedupeAndCap(options: SentenceSlotOption[], max = 6): SentenceSlotOption[] {
  const seen = new Set<string>();
  const out: SentenceSlotOption[] = [];
  for (const opt of options) {
    const key = opt.english.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(opt);
    if (out.length >= max) break;
  }
  return out;
}

function fromG3Kind(
  lesson: TextbookLesson | null,
  kind: SlotKind,
  fallback: { word: string; english: string }[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  max = 6
): SentenceSlotOption[] {
  const extracted = lesson ? getLessonSlotWords(kind, lesson, max) : [];
  const raw = extracted.length >= 2 ? extracted : fallback;
  return dedupeAndCap(
    raw.map((w) => makeOption(w.word, w.english, vocabLookup, buildFullKorean)),
    max
  );
}

function fromG4Kind(
  lesson: Grade4TextbookLesson | null,
  kind: Grade4SlotKind,
  fallback: { word: string; english: string }[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  max = 6
): SentenceSlotOption[] {
  const extracted = lesson ? getGrade4LessonSlotWords(kind, lesson, max) : [];
  const raw = extracted.length >= 2 ? extracted : fallback;
  return dedupeAndCap(
    raw.map((w) => makeOption(w.word, w.english, vocabLookup, buildFullKorean)),
    max
  );
}

function optionsFromWords(
  words: string[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string,
  max = 6
): SentenceSlotOption[] {
  return dedupeAndCap(
    words.map((w) => makeOption(w, w, vocabLookup, buildFullKorean)),
    max
  );
}

function pickFromKeyWords(
  keyWords: string[] | undefined,
  allowed: string[],
  fallback: string[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string, base: string) => string
): SentenceSlotOption[] {
  const kws = new Set((keyWords ?? []).map((w) => w.toLowerCase()));
  const matched = allowed.filter((w) => kws.has(w.toLowerCase()));
  const finalList = matched.length >= 2 ? matched : fallback;
  return optionsFromWords(finalList, vocabLookup, buildFullKorean);
}

// ── Grade 3 Sub-Pattern Builder ──────────────────────────────────────────────
function buildGrade3SubPatterns(
  pattern: SentencePattern,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  const lesson: TextbookLesson | null = activeMatch
    ? findTextbookLesson(activeMatch.publisherId, activeMatch.lessonOrder)
    : null;

  const pair = (word: string, english = word) => ({ word, english });

  switch (pattern.id) {
    case "g3-p1": {
      const helloTargets = fromG3Kind(
        lesson,
        "greeting",
        [pair("ABC"), pair("everyone"), pair("Mina"), pair("Minho")],
        vocabLookup,
        (ko) => `안녕, ${ko}!`
      );
      const nameOpts = fromG3Kind(
        lesson,
        "name",
        [pair("Olly"), pair("Momo"), pair("Suho"), pair("Mina")],
        vocabLookup,
        (ko) => `안녕, 나는 ${withJosa(ko, "이야/야")}.`
      );
      const myNameOpts = fromG3Kind(
        lesson,
        "name",
        [pair("Hana"), pair("Suho"), pair("Yeji"), pair("Mina")],
        vocabLookup,
        (ko) => `제 이름은 ${withJosa(ko, "이에요/예요")}.`
      );

      const subHello: SubPatternPractice = {
        id: "hello-greet",
        shortLabelEn: "Hello, ___!",
        shortLabelKo: "인사하기",
        templateEn: "Hello, {slot}!",
        emptyKorean: "안녕, ___!",
        options: helloTargets,
        defaultOptionId: activeMatch?.defaultSlotId === "abc" ? "abc" : null,
      };
      const imTpl =
        activeMatch?.publisherId === "iscream"
          ? "Hello, I'm {slot}."
          : activeMatch?.publisherId === "ybm-kim"
          ? "Hello! I'm {slot}."
          : "Hi, I'm {slot}.";
      const subIm: SubPatternPractice = {
        id: "intro-im",
        shortLabelEn: imTpl.replace("{slot}", "___"),
        shortLabelKo: "내 이름 말하기",
        templateEn: imTpl,
        emptyKorean: "안녕, 나는 ___.",
        options: nameOpts,
        defaultOptionId:
          activeMatch?.defaultSlotId && activeMatch.defaultSlotId !== "abc"
            ? activeMatch.defaultSlotId
            : null,
      };
      const subMyName: SubPatternPractice = {
        id: "my-name-is",
        shortLabelEn: "My name is ___.",
        shortLabelKo: "제 이름은 ~예요",
        templateEn: "My name is {slot}.",
        emptyKorean: "제 이름은 ___예요.",
        options: myNameOpts,
      };

      if (!activeMatch) return [subIm, subHello, subMyName];
      const pub = activeMatch.publisherId;
      if (pub === "iscream" || pub === "ybm-kim" || pub === "ybm-choi") {
        return activeMatch.spokenSentence.startsWith("Hello, ABC")
          ? [subHello, subIm, subMyName]
          : [subIm, subHello, subMyName];
      }
      if (pub === "mirae" || (pub === "cheonjae-ham" && activeMatch.lessonOrder === 2)) {
        return [subIm];
      }
      return [subHello, subIm];
    }

    case "g3-p2": {
      const thingFallback = [
        pair("pencil", "a pencil"),
        pair("eraser", "an eraser"),
        pair("book", "a book"),
        pair("dog", "a dog"),
      ];
      const thingOpts = fromG3Kind(
        lesson,
        "thing",
        thingFallback,
        vocabLookup,
        (ko) => `${withJosa(ko, "이에요/예요")}.`
      );
      const isItOpts = fromG3Kind(
        lesson,
        "thing",
        thingFallback,
        vocabLookup,
        (ko) => `그것은 ${withJosa(ko, "이에요/예요")}?`.replace(/예요\?$/, "인가요?").replace(/이에요\?$/, "인가요?")
      );
      const whatsOpts = optionsFromWords(["this", "that"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 무엇인가요?`
      );

      const subWhats: SubPatternPractice = {
        id: "whats-this",
        shortLabelEn: "What's ___?",
        shortLabelKo: "물어보기",
        templateEn: "What's {slot}?",
        emptyKorean: "___ 무엇인가요?",
        options: whatsOpts,
        defaultOptionId: "this",
      };
      const subIts: SubPatternPractice = {
        id: "its-thing",
        shortLabelEn: "It's ___.",
        shortLabelKo: "대답하기",
        templateEn: "It's {slot}.",
        emptyKorean: "그것은 ___예요.",
        options: thingOpts,
      };
      const subIsIt: SubPatternPractice = {
        id: "is-it-thing",
        shortLabelEn: "Is it ___?",
        shortLabelKo: "맞혀보기",
        templateEn: "Is it {slot}?",
        emptyKorean: "그것은 ___인가요?",
        options: isItOpts,
        defaultOptionId: activeMatch?.defaultSlotId ?? "dog",
      };

      if (activeMatch?.publisherId === "cheonjae-kim" && activeMatch.lessonOrder === 7) {
        return [subIsIt, subIts];
      }
      return [subIts, subWhats, subIsIt];
    }

    case "g3-p3": {
      const posFallback = [
        pair("sit", "Sit down"),
        pair("stand", "Stand up"),
        pair("come", "Come here"),
        pair("open", "Open the door"),
      ];
      const negFallback = [
        pair("run", "run"),
        pair("push", "push"),
        pair("touch", "touch"),
        pair("talk", "talk"),
      ];
      const lessonPos = (lesson ? getLessonSlotWords("command", lesson, 6) : []).filter(
        (w) => !w.english.startsWith("Don't")
      );
      const posOpts = dedupeAndCap(
        (lessonPos.length >= 2 ? lessonPos : posFallback).map((w) =>
          makeOption(w.word, w.english, vocabLookup, (ko) => `${ko}.`)
        ),
        6
      );

      const negVerbsFromKw = (lesson?.keyWords ?? []).filter((w) => Boolean(DONT_ACTION_KO[w]));
      const negOpts = dedupeAndCap(
        (negVerbsFromKw.length >= 2 ? negVerbsFromKw.map((w) => pair(w, w)) : negFallback).map(
          (w) =>
            makeOption(
              w.word,
              w.english,
              vocabLookup,
              (_ko, _en, base) => `${DONT_ACTION_KO[base] ?? "하지 마세요"}.`
            )
        ),
        6
      );

      const subPos: SubPatternPractice = {
        id: "cmd-pos",
        shortLabelEn: "___, please.",
        shortLabelKo: "부탁·지시",
        templateEn: "{slot}, please.",
        emptyKorean: "___ 주세요.",
        options: posOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "cmd-neg",
        shortLabelEn: "Don't ___, please.",
        shortLabelKo: "금지 표현",
        templateEn: "Don't {slot}, please.",
        emptyKorean: "___ 말아 주세요.",
        options: negOpts,
      };

      if (activeMatch?.publisherId === "iscream" && activeMatch.lessonOrder === 10) {
        return [subNeg, subPos];
      }
      const hasNeg =
        !activeMatch ||
        (activeMatch.publisherId === "ybm-choi" && activeMatch.lessonOrder === 3);
      return hasNeg ? [subPos, subNeg] : [subPos];
    }

    case "g3-p4": {
      const pluralOpts = fromG3Kind(
        lesson,
        "plural",
        [
          pair("carrot", "carrots"),
          pair("dog", "dogs"),
          pair("cow", "cows"),
          pair("apple", "apples"),
        ],
        vocabLookup,
        (ko, _en, base) => {
          const counter = ANIMAL_NOUNS.has(base) ? "마리" : "개";
          return `${withJosa(ko, "이/가")} 몇 ${counter} 있나요?`;
        }
      );
      const targetNoun = pluralOpts[0] ?? {
        id: "dog",
        english: "dogs",
        korean: "강아지",
        emoji: "🐶",
        fullKorean: "",
      };
      const capFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
      const numberWords = ["two", "three", "four", "five"];
      const matchedNums = (lesson?.keyWords ?? []).filter((w) =>
        ["two", "three", "four", "five", "six", "seven", "eight"].includes(w)
      );
      const numList = matchedNums.length >= 2 ? matchedNums.slice(0, 5) : numberWords;
      const countCounter = ANIMAL_NOUNS.has(baseFromDisplay(targetNoun.english)) ? "마리" : "개";
      const countOpts = dedupeAndCap(
        numList.map((n) =>
          makeOption(
            n,
            capFirst(n),
            vocabLookup,
            () => `${targetNoun.korean} ${NUMBER_NATIVE_COUNT[n] ?? n} ${countCounter}.`,
            n
          )
        ),
        5
      );

      return [
        {
          id: "how-many",
          shortLabelEn: "How many ___?",
          shortLabelKo: "개수·마리 묻기",
          templateEn: "How many {slot}?",
          emptyKorean: "___ 몇 개(마리) 있나요?",
          options: pluralOpts,
        },
        {
          id: "count-answer",
          shortLabelEn: `___ ${targetNoun.english}.`,
          shortLabelKo: "개수·마리 답하기",
          templateEn: `{slot} ${targetNoun.english}.`,
          emptyKorean: `${targetNoun.korean} ___ ${countCounter}.`,
          options: countOpts,
        },
      ];
    }

    case "g3-p5": {
      const likeFallback = [
        pair("pizza", "pizza"),
        pair("salad", "salad"),
        pair("apple", "apples"),
        pair("panda", "pandas"),
      ];
      const qOpts = fromG3Kind(
        lesson,
        "like",
        likeFallback,
        vocabLookup,
        (ko) => `${withJosa(ko, "을/를")} 좋아하나요?`
      );
      const posOpts = fromG3Kind(
        lesson,
        "like",
        likeFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "을/를")} 좋아해요.`
      );
      const negOpts = fromG3Kind(
        lesson,
        "like",
        likeFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "을/를")} 좋아하지 않아요.`
      );

      const subQ: SubPatternPractice = {
        id: "do-you-like",
        shortLabelEn: "Do you like ___?",
        shortLabelKo: "선호 묻기",
        templateEn: "Do you like {slot}?",
        emptyKorean: "___ 좋아하나요?",
        options: qOpts,
      };
      const subPos: SubPatternPractice = {
        id: "i-like",
        shortLabelEn: "I like ___.",
        shortLabelKo: "좋아함 말하기",
        templateEn: "I like {slot}.",
        emptyKorean: "나는 ___ 좋아해요.",
        options: posOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "i-dont-like",
        shortLabelEn: "I don't like ___.",
        shortLabelKo: "싫어함 말하기",
        templateEn: "I don't like {slot}.",
        emptyKorean: "나는 ___ 좋아하지 않아요.",
        options: negOpts,
      };

      const prefersQuestion = Boolean(activeMatch?.spokenSentence.startsWith("Do you like"));
      return prefersQuestion ? [subQ, subPos, subNeg] : [subPos, subQ, subNeg];
    }

    case "g3-p6": {
      const colorOpts = fromG3Kind(
        lesson,
        "color",
        [pair("red"), pair("blue"), pair("yellow"), pair("green")],
        vocabLookup,
        (ko) => `${withJosa(ko, "이에요/예요")}.`
      );
      return [
        {
          id: "its-color",
          shortLabelEn: "It's ___.",
          shortLabelKo: "색깔 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "___이에요.",
          options: colorOpts,
        },
      ];
    }

    case "g3-p7": {
      const itemFallback = [
        pair("pencil", "a pencil"),
        pair("eraser", "an eraser"),
        pair("ruler", "a ruler"),
        pair("book", "a book"),
      ];
      const qOpts = fromG3Kind(
        lesson,
        "item",
        itemFallback,
        vocabLookup,
        (ko) => `${withJosa(ko, "이/가")} 있나요?`
      );
      const posOpts = fromG3Kind(
        lesson,
        "item",
        itemFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "이/가")} 있어요.`
      );
      const negOpts = fromG3Kind(
        lesson,
        "item",
        itemFallback,
        vocabLookup,
        (ko) => `나는 ${withJosa(ko, "이/가")} 없어요.`
      );

      const subPos: SubPatternPractice = {
        id: "i-have",
        shortLabelEn: "I have ___.",
        shortLabelKo: "가지고 있어요",
        templateEn: "I have {slot}.",
        emptyKorean: "나는 ___ 있어요.",
        options: posOpts,
      };
      const subQ: SubPatternPractice = {
        id: "do-you-have",
        shortLabelEn: "Do you have ___?",
        shortLabelKo: "가지고 있나요?",
        templateEn: "Do you have {slot}?",
        emptyKorean: "___ 있나요?",
        options: qOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "i-dont-have",
        shortLabelEn: "I don't have ___.",
        shortLabelKo: "없어요",
        templateEn: "I don't have {slot}.",
        emptyKorean: "나는 ___ 없어요.",
        options: negOpts,
      };
      return activeMatch?.spokenSentence.startsWith("Do you have")
        ? [subQ, subPos, subNeg]
        : [subPos, subQ, subNeg];
    }

    case "g3-p8": {
      const actFallback = [pair("swim"), pair("jump"), pair("skate"), pair("dance")];
      const qOpts = fromG3Kind(
        lesson,
        "action",
        actFallback,
        vocabLookup,
        (_ko, _en, base) => `${ACTION_VERB_STEM_KO[base] ?? "할"} 수 있나요?`
      );
      const posOpts = fromG3Kind(
        lesson,
        "action",
        actFallback,
        vocabLookup,
        (_ko, _en, base) => `나는 ${ACTION_VERB_STEM_KO[base] ?? "할"} 수 있어요.`
      );
      const negOpts = fromG3Kind(
        lesson,
        "action",
        actFallback,
        vocabLookup,
        (_ko, _en, base) => `나는 ${ACTION_VERB_STEM_KO[base] ?? "할"} 수 없어요.`
      );

      const subQ: SubPatternPractice = {
        id: "can-you",
        shortLabelEn: "Can you ___?",
        shortLabelKo: "가능 여부 묻기",
        templateEn: "Can you {slot}?",
        emptyKorean: "___ 수 있나요?",
        options: qOpts,
      };
      const subPos: SubPatternPractice = {
        id: "i-can",
        shortLabelEn: "I can ___.",
        shortLabelKo: "할 수 있어요",
        templateEn: "I can {slot}.",
        emptyKorean: "나는 ___ 수 있어요.",
        options: posOpts,
      };
      const subNeg: SubPatternPractice = {
        id: "i-cant",
        shortLabelEn: "I can't ___.",
        shortLabelKo: "할 수 없어요",
        templateEn: "I can't {slot}.",
        emptyKorean: "나는 ___ 수 없어요.",
        options: negOpts,
      };
      return activeMatch?.spokenSentence.startsWith("I can")
        ? [subPos, subQ, subNeg]
        : [subQ, subPos, subNeg];
    }

    case "g3-p9": {
      const sizeOpts = fromG3Kind(
        lesson,
        "size",
        [pair("big"), pair("small"), pair("tall"), pair("cute")],
        vocabLookup,
        (_ko, _en, base) => `${TRAIT_STATEMENT_KO[base] ?? "특징이 있어요"}!`
      );
      const wowTpl =
        activeMatch?.publisherId === "cheonjae-ham" ? "Wow, it's {slot}!" : "It's {slot}!";
      const subSize: SubPatternPractice = {
        id: "its-size",
        shortLabelEn: wowTpl.replace("{slot}", "___"),
        shortLabelKo: "크기·모습 말하기",
        templateEn: wowTpl,
        emptyKorean: activeMatch?.publisherId === "cheonjae-ham" ? "와, ___!" : "그것은 ___!",
        options: sizeOpts.map((o) => ({
          ...o,
          fullKorean:
            activeMatch?.publisherId === "cheonjae-ham" ? `와, ${o.fullKorean}` : o.fullKorean,
        })),
      };

      const animalOpts = fromG3Kind(
        lesson,
        "thing",
        [pair("bear", "a bear"), pair("bird", "a bird"), pair("lion", "a lion"), pair("duck", "a duck")],
        vocabLookup,
        (ko) => `그것은 ${ko}인가요?`
      );
      const subIsItAnimal: SubPatternPractice = {
        id: "is-it-animal",
        shortLabelEn: "Is it ___?",
        shortLabelKo: "동물 맞혀보기",
        templateEn: "Is it {slot}?",
        emptyKorean: "그것은 ___인가요?",
        options: animalOpts,
      };

      const feelOpts = fromG3Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("sad"), pair("hungry"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_STATEMENT_KO[base] ?? "나는 기분이 그래요."
      );
      const feelQOpts = fromG3Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("sad"), pair("hungry"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_QUESTION_KO[base] ?? "기분이 어떤가요?"
      );
      const subFeelIm: SubPatternPractice = {
        id: "im-feeling",
        shortLabelEn: "I'm ___.",
        shortLabelKo: "기분·상태 말하기",
        templateEn: "I'm {slot}.",
        emptyKorean: "나는 ___해요.",
        options: feelOpts,
      };
      const subFeelQ: SubPatternPractice = {
        id: "are-you-feeling",
        shortLabelEn: "Are you ___?",
        shortLabelKo: "기분·상태 묻기",
        templateEn: "Are you {slot}?",
        emptyKorean: "___한가요?",
        options: feelQOpts,
      };

      const ageOpts = fromG3Kind(
        lesson,
        "age",
        [pair("eight"), pair("nine"), pair("ten"), pair("six")],
        vocabLookup,
        (ko) => `나는 ${ko}살이에요.`
      );
      const subAge: SubPatternPractice = {
        id: "im-age",
        shortLabelEn: "I'm ___ years old.",
        shortLabelKo: "나이 답하기",
        templateEn: "I'm {slot} years old.",
        emptyKorean: "나는 ___살이에요.",
        options: ageOpts,
      };

      if (!activeMatch) return [subSize, subFeelIm, subFeelQ, subAge];
      const pub = activeMatch.publisherId;
      const lo = activeMatch.lessonOrder;
      if ((pub === "donga" || pub === "cheonjae-ham") && lo === 9) {
        return [subSize, subIsItAnimal];
      }
      if (pub === "mirae" && lo === 7) return [subAge];
      if ((pub === "iscream" && lo === 11) || (pub === "ybm-kim" && lo === 9)) return [subAge];
      if (pub === "ybm-choi" && lo === 8) return [subFeelIm, subAge];
      if (pub === "cheonjae-lee" && lo === 8) return [subFeelQ, subFeelIm];
      return [subFeelIm, subFeelQ];
    }

    case "g3-p10": {
      const whoTpl =
        activeMatch &&
        (activeMatch.publisherId === "cheonjae-ham" ||
          activeMatch.publisherId === "cheonjae-lee")
          ? "Who's {slot}?"
          : "Who is {slot}?";
      const whoOpts = optionsFromWords(["he", "she", "this", "that"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 누구인가요?`
      );
      const maleOpts = fromG3Kind(
        lesson,
        "family-m",
        [pair("dad"), pair("brother"), pair("grandfather")],
        vocabLookup,
        (ko) => `그는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const femaleOpts = fromG3Kind(
        lesson,
        "family-f",
        [pair("mom"), pair("sister"), pair("grandmother")],
        vocabLookup,
        (ko) => `그녀는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const traitWords = pickFromKeyWords(
        lesson?.keyWords,
        ["tall", "cute", "pretty", "strong", "cool", "beautiful"],
        ["tall", "cute", "pretty", "strong"],
        vocabLookup,
        (_ko, _en, base) =>
          `${activeMatch?.spokenSentence.startsWith("She") ? "그녀는" : "그는"} ${
            TRAIT_STATEMENT_KO[base] ?? "멋져요"
          }.`
      );
      const traitSubject =
        activeMatch?.spokenSentence.startsWith("She") ? "She's" : "He's";

      const subWho: SubPatternPractice = {
        id: "who-is",
        shortLabelEn: whoTpl.replace("{slot}", "___"),
        shortLabelKo: "누구인지 묻기",
        templateEn: whoTpl,
        emptyKorean: "___ 누구인가요?",
        options: whoOpts,
        defaultOptionId: activeMatch?.defaultSlotId === "she" ? "she" : "he",
      };
      const subHeMy: SubPatternPractice = {
        id: "hes-my",
        shortLabelEn: "He's my ___.",
        shortLabelKo: "남자 가족 소개",
        templateEn: "He's my {slot}.",
        emptyKorean: "그는 우리 ___예요.",
        options: maleOpts,
        defaultOptionId: activeMatch?.defaultSlotId === "dad" ? "dad" : null,
      };
      const subSheMy: SubPatternPractice = {
        id: "shes-my",
        shortLabelEn: "She's my ___.",
        shortLabelKo: "여자 가족 소개",
        templateEn: "She's my {slot}.",
        emptyKorean: "그녀는 우리 ___예요.",
        options: femaleOpts,
        defaultOptionId: activeMatch?.defaultSlotId === "mom" ? "mom" : null,
      };
      const subTrait: SubPatternPractice = {
        id: "he-she-trait",
        shortLabelEn: `${traitSubject} ___.`,
        shortLabelKo: "특징 말하기",
        templateEn: `${traitSubject} {slot}.`,
        emptyKorean: `${traitSubject === "She's" ? "그녀는" : "그는"} ___해요.`,
        options: traitWords,
      };

      if (activeMatch) {
        if (activeMatch.spokenSentence.startsWith("He's my")) {
          return [subHeMy, subSheMy, subWho, subTrait];
        }
        if (activeMatch.spokenSentence.startsWith("She's my")) {
          return [subSheMy, subHeMy, subWho, subTrait];
        }
        if (activeMatch.spokenSentence.startsWith("Who's she") || activeMatch.spokenSentence.startsWith("Who is she")) {
          return [subWho, subSheMy, subHeMy, subTrait];
        }
      }
      return [subWho, subHeMy, subSheMy, subTrait];
    }

    case "g3-p11": {
      const weatherOpts = fromG3Kind(
        lesson,
        "weather",
        [pair("sunny"), pair("cloudy"), pair("raining"), pair("snowing"), pair("windy")],
        vocabLookup,
        (_ko, _en, base) => WEATHER_STATEMENT_KO[base] ?? "날씨가 좋아요."
      );
      return [
        {
          id: "its-weather",
          shortLabelEn: "It's ___.",
          shortLabelKo: "날씨 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "날씨가 ___.",
          options: weatherOpts,
        },
      ];
    }

    default:
      return [];
  }
}

// ── Grade 4 Sub-Pattern Builder (shared by Sentence Patterns & Grammar) ──────
function buildGrade4SubPatternsForLesson(
  patternId: string,
  lesson: Grade4TextbookLesson | null,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  const pair = (word: string, english = word) => ({ word, english });
  const kws = lesson?.keyWords;

  switch (patternId) {
    case "g4-p1": {
      const adjOpts = pickFromKeyWords(
        kws,
        ["good", "great", "fine", "sleepy"],
        ["good", "great", "fine", "sleepy"],
        vocabLookup,
        (_ko, _en, base) => FEELING_STATEMENT_KO[base] ?? "저는 잘 지내요."
      );
      const todOpts = fromG4Kind(
        lesson,
        "time-of-day",
        [pair("morning"), pair("afternoon"), pair("evening"), pair("night")],
        vocabLookup,
        (ko, _en, base) =>
          base === "night" ? "안녕히 주무세요." : `좋은 ${ko}이에요.`
      );
      const subIm: SubPatternPractice = {
        id: "im-adj",
        shortLabelEn: "I'm ___.",
        shortLabelKo: "안부 답하기",
        templateEn: "I'm {slot}.",
        emptyKorean: "저는 ___해요.",
        options: adjOpts,
      };
      const subTod: SubPatternPractice = {
        id: "good-tod",
        shortLabelEn: "Good ___.",
        shortLabelKo: "시간대별 인사",
        templateEn: "Good {slot}.",
        emptyKorean: "좋은 ___이에요.",
        options: todOpts,
      };
      if (lesson?.publisherId === "ybm-kim") {
        const friendOpts = fromG4Kind(
          lesson,
          "intro-person",
          [pair("friend"), pair("aunt"), pair("uncle"), pair("teacher")],
          vocabLookup,
          (ko) => `이분은 내 ${withJosa(ko, "이에요/예요")}.`
        );
        return [
          subIm,
          {
            id: "this-is-my",
            shortLabelEn: "This is my ___.",
            shortLabelKo: "친구·가족 소개",
            templateEn: "This is my {slot}.",
            emptyKorean: "이분은 내 ___예요.",
            options: friendOpts,
          },
        ];
      }
      if (lesson?.publisherId === "iscream") return [subTod, subIm];
      return [subIm, subTod];
    }

    case "g4-p2": {
      const nameOpts = fromG4Kind(
        lesson,
        "name",
        [pair("Bruno"), pair("Sally"), pair("Amy"), pair("Hani")],
        vocabLookup,
        (ko) => `제 이름은 ${withJosa(ko, "이에요/예요")}.`
      );
      const introOpts = fromG4Kind(
        lesson,
        "intro-person",
        [pair("friend"), pair("dad"), pair("mom"), pair("teacher")],
        vocabLookup,
        (ko) => `이분은 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const whoOpts = optionsFromWords(["he", "she", "this", "that"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 누구인가요?`
      );
      const maleOpts = pickFromKeyWords(
        kws,
        ["dad", "brother", "grandpa", "grandfather", "uncle"],
        ["dad", "brother", "grandfather"],
        vocabLookup,
        (ko) => `그는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const femaleOpts = pickFromKeyWords(
        kws,
        ["mom", "sister", "grandma", "grandmother", "aunt"],
        ["mom", "sister", "grandmother"],
        vocabLookup,
        (ko) => `그녀는 우리 ${withJosa(ko, "이에요/예요")}.`
      );
      const traitOpts = pickFromKeyWords(
        kws,
        ["tall", "cute", "cool"],
        ["tall", "cute", "cool"],
        vocabLookup,
        (_ko, _en, base) => `그녀는 ${TRAIT_STATEMENT_KO[base] ?? "멋져요"}.`
      );

      const subMyName: SubPatternPractice = {
        id: "my-name-is",
        shortLabelEn: "My name is ___.",
        shortLabelKo: "이름 말하기",
        templateEn: "My name is {slot}.",
        emptyKorean: "제 이름은 ___예요.",
        options: nameOpts,
      };
      const subThisIs: SubPatternPractice = {
        id: "this-is-my",
        shortLabelEn: "This is my ___.",
        shortLabelKo: "가족·친구 소개",
        templateEn: "This is my {slot}.",
        emptyKorean: "이분은 우리 ___예요.",
        options: introOpts,
      };
      const subWho: SubPatternPractice = {
        id: "who-is",
        shortLabelEn: "Who is ___?",
        shortLabelKo: "누구인지 묻기",
        templateEn: "Who is {slot}?",
        emptyKorean: "___ 누구인가요?",
        options: whoOpts,
      };
      const subHesMy: SubPatternPractice = {
        id: "hes-my",
        shortLabelEn: "He's my ___.",
        shortLabelKo: "남자 가족 소개",
        templateEn: "He's my {slot}.",
        emptyKorean: "그는 우리 ___예요.",
        options: maleOpts,
      };
      const subShesMy: SubPatternPractice = {
        id: "shes-my",
        shortLabelEn: "She's my ___.",
        shortLabelKo: "여자 가족 소개",
        templateEn: "She's my {slot}.",
        emptyKorean: "그녀는 우리 ___예요.",
        options: femaleOpts,
      };
      const subTrait: SubPatternPractice = {
        id: "she-trait",
        shortLabelEn: "She's ___.",
        shortLabelKo: "특징 말하기",
        templateEn: "She's {slot}.",
        emptyKorean: "그녀는 ___해요.",
        options: traitOpts,
      };

      if (!lesson) return [subThisIs, subMyName, subWho, subShesMy, subTrait];
      const p = lesson.publisherId;
      const n = lesson.lesson;
      if ((p === "mirae" && n === 3) || (p === "ybm-choi" && n === 2)) {
        return [subWho, subShesMy, subHesMy, subTrait];
      }
      if ((p === "donga" && n === 1) || (p === "cheonjae-ham" && n === 1)) {
        return [subMyName];
      }
      if (p === "cheonjae-lee" && n === 1) {
        return [subMyName, subThisIs];
      }
      if (p === "mirae" && n === 2) {
        return [subThisIs, subMyName];
      }
      return [subThisIs, subMyName];
    }

    case "g4-p3": {
      const cmdFallback = [pair("push"), pair("run"), pair("touch"), pair("talk")];
      const politeOpts = fromG4Kind(
        lesson,
        "dont-cmd",
        cmdFallback,
        vocabLookup,
        (_ko, _en, base) => `${DONT_ACTION_KO[base] ?? "하지 마세요"}.`
      );
      const plainOpts = fromG4Kind(
        lesson,
        "dont-cmd",
        [pair("run"), pair("push"), pair("sit", "sit here"), pair("touch")],
        vocabLookup,
        (_ko, _en, base) => `${DONT_ACTION_KO[base] ?? "하지 마세요"}.`
      );
      const subPolite: SubPatternPractice = {
        id: "dont-please",
        shortLabelEn: "Don't ___, please.",
        shortLabelKo: "공손한 금지",
        templateEn: "Don't {slot}, please.",
        emptyKorean: "___ 말아 주세요.",
        options: politeOpts,
      };
      const subPlain: SubPatternPractice = {
        id: "dont-plain",
        shortLabelEn: "Don't ___.",
        shortLabelKo: "짧은 금지",
        templateEn: "Don't {slot}.",
        emptyKorean: "___ 마세요.",
        options: plainOpts,
      };
      const usesPlain =
        lesson &&
        (lesson.publisherId === "donga" ||
          lesson.publisherId === "cheonjae-ham" ||
          lesson.publisherId === "cheonjae-kim");
      return usesPlain ? [subPlain, subPolite] : [subPolite, subPlain];
    }

    case "g4-p4": {
      const feelQOpts = fromG4Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("hungry"), pair("thirsty"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_QUESTION_KO[base] ?? "기분이 어떤가요?"
      );
      const feelImOpts = fromG4Kind(
        lesson,
        "feeling",
        [pair("happy"), pair("thirsty"), pair("sad"), pair("tired")],
        vocabLookup,
        (_ko, _en, base) => FEELING_STATEMENT_KO[base] ?? "나는 기분이 그래요."
      );
      const subQ: SubPatternPractice = {
        id: "are-you",
        shortLabelEn: "Are you ___?",
        shortLabelKo: "기분 묻기",
        templateEn: "Are you {slot}?",
        emptyKorean: "___한가요?",
        options: feelQOpts,
      };
      const subIm: SubPatternPractice = {
        id: "im-feeling",
        shortLabelEn: "I'm ___.",
        shortLabelKo: "기분 답하기",
        templateEn: "I'm {slot}.",
        emptyKorean: "나는 ___해요.",
        options: feelImOpts,
      };
      return activeMatch?.spokenSentence.startsWith("I'm")
        ? [subIm, subQ]
        : [subQ, subIm];
    }

    case "g4-p5": {
      const sportOpts = fromG4Kind(
        lesson,
        "sport",
        [pair("soccer"), pair("baseball"), pair("basketball"), pair("badminton")],
        vocabLookup,
        (ko, _en, base) =>
          base === "badminton" || base === "tennis"
            ? `${ko} 치자.`
            : `${ko} 하자.`
      );
      const reasonOpts = pickFromKeyWords(
        kws,
        ["busy", "sick", "tired"],
        ["busy", "sick", "tired"],
        vocabLookup,
        (_ko, _en, base) =>
          `미안해, 나 ${base === "sick" ? "아파" : base === "tired" ? "피곤해" : "바빠"}.`
      );
      return [
        {
          id: "lets-play",
          shortLabelEn: "Let's play ___.",
          shortLabelKo: "운동 제안하기",
          templateEn: "Let's play {slot}.",
          emptyKorean: "우리 함께 ___하자.",
          options: sportOpts,
        },
        {
          id: "im-busy-reason",
          shortLabelEn: "Sorry, I can't. I'm ___.",
          shortLabelKo: "거절 이유 말하기",
          templateEn: "Sorry, I can't. I'm {slot}.",
          emptyKorean: "미안해, 나 ___.",
          options: reasonOpts,
        },
      ];
    }

    case "g4-p6": {
      const foodFallback = [
        pair("pizza"),
        pair("chicken"),
        pair("bread"),
        pair("juice"),
      ];
      const offerOpts = fromG4Kind(
        lesson,
        "food-want",
        foodFallback,
        vocabLookup,
        (ko, _en, base) =>
          DRINK_NOUNS.has(base)
            ? `${ko} 좀 마실래요?`
            : `${ko} 좀 먹을래요?`
      );
      const wantTpl =
        lesson?.publisherId === "cheonjae-ham" ? "I want {slot}." : "I want some {slot}.";
      const wantOpts = fromG4Kind(
        lesson,
        "food-want",
        foodFallback,
        vocabLookup,
        (ko, _en, base) =>
          DRINK_NOUNS.has(base)
            ? `나는 ${withJosa(ko, "을/를")} 마시고 싶어요.`
            : `나는 ${withJosa(ko, "을/를")} 먹고 싶어요.`
      );

      const subOffer: SubPatternPractice = {
        id: "want-some-q",
        shortLabelEn: "Do you want some ___?",
        shortLabelKo: "음식 권하기",
        templateEn: "Do you want some {slot}?",
        emptyKorean: "___ 좀 드실래요?",
        options: offerOpts,
      };
      const subWant: SubPatternPractice = {
        id: "i-want-food",
        shortLabelEn: wantTpl.replace("{slot}", "___"),
        shortLabelKo: "원하는 것 말하기",
        templateEn: wantTpl,
        emptyKorean: "나는 ___ 먹고 싶어요.",
        options: wantOpts,
      };
      return lesson?.publisherId === "cheonjae-ham"
        ? [subWant, subOffer]
        : [subOffer, subWant];
    }

    case "g4-p7": {
      const whereTpl =
        lesson?.publisherId === "cheonjae-ham" ? "Where's my {slot}?" : "Where is my {slot}?";
      const itemOpts = fromG4Kind(
        lesson,
        "where-item",
        [pair("bag"), pair("watch"), pair("cap"), pair("shoe")],
        vocabLookup,
        (ko) => `내 ${withJosa(ko, "이/가")} 어디에 있나요?`
      );
      const prepOpts = fromG4Kind(
        lesson,
        "place-prep",
        [pair("in"), pair("on"), pair("under")],
        vocabLookup,
        (ko) => `책상 ${ko}에 있어요.`
      );
      const subWhere: SubPatternPractice = {
        id: "where-is-item",
        shortLabelEn: whereTpl.replace("{slot}", "___"),
        shortLabelKo: "물건 위치 묻기",
        templateEn: whereTpl,
        emptyKorean: "내 ___ 어디에 있나요?",
        options: itemOpts,
      };
      const subPrep: SubPatternPractice = {
        id: "prep-location",
        shortLabelEn: "It's ___ the desk.",
        shortLabelKo: "장소 전치사로 답하기",
        templateEn: "It's {slot} the desk.",
        emptyKorean: "책상 ___에 있어요.",
        options: prepOpts,
      };
      const prepFirst =
        lesson &&
        ((lesson.publisherId === "cheonjae-lee" && lesson.lesson === 4) ||
          lesson.publisherId === "mirae" ||
          lesson.publisherId === "cheonjae-kim");
      return prepFirst ? [subPrep, subWhere] : [subWhere, subPrep];
    }

    case "g4-p8": {
      const ownerOpts = fromG4Kind(
        lesson,
        "owner-item",
        [pair("bag"), pair("watch"), pair("cap"), pair("jacket")],
        vocabLookup,
        (ko) => `이것은 네 ${withJosa(ko, "이에요/예요")}?`.replace(/예요\?$/, "이니?").replace(/이에요\?$/, "이니?")
      );
      const colorSizeOpts = pickFromKeyWords(
        kws,
        ["brown", "yellow", "gray", "blue", "red", "black", "green", "pink", "long", "short"],
        ["red", "blue", "yellow", "long"],
        vocabLookup,
        (ko, _en, base) =>
          base === "long" || base === "short"
            ? `내 것은 ${TRAIT_STATEMENT_KO[base]}.`
            : `내 것은 ${withJosa(ko, "이에요/예요")}.`
      );
      return [
        {
          id: "is-this-your",
          shortLabelEn: "Is this your ___?",
          shortLabelKo: "주인 확인하기",
          templateEn: "Is this your {slot}?",
          emptyKorean: "이것은 네 ___이니?",
          options: ownerOpts,
        },
        {
          id: "mine-is",
          shortLabelEn: "Mine is ___.",
          shortLabelKo: "내 물건 특징",
          templateEn: "Mine is {slot}.",
          emptyKorean: "내 것은 ___.",
          options: colorSizeOpts,
        },
      ];
    }

    case "g4-p9": {
      const timeForOpts = fromG4Kind(
        lesson,
        "time-for",
        [pair("school"), pair("breakfast"), pair("lunch"), pair("dinner")],
        vocabLookup,
        (_ko, _en, base) => TIME_FOR_FULL_KO[base] ?? "할 시간이에요."
      );
      const clockTimes = [
        "eight twenty",
        "10 o'clock",
        "seven thirty",
        "ten thirty",
      ];
      const clockOpts = optionsFromWords(clockTimes, vocabLookup, (ko) =>
        `${ko}이에요.`
      );
      return [
        {
          id: "its-time-for",
          shortLabelEn: "It's time for ___.",
          shortLabelKo: "일과 시간 말하기",
          templateEn: "It's time for {slot}.",
          emptyKorean: "___할 시간이에요.",
          options: timeForOpts,
        },
        {
          id: "its-clock",
          shortLabelEn: "What time is it? — It's ___.",
          shortLabelKo: "시각 말하기",
          templateEn: "It's {slot}.",
          emptyKorean: "지금은 ___이에요.",
          options: clockOpts,
        },
      ];
    }

    case "g4-p10": {
      const dayOpts = fromG4Kind(
        lesson,
        "day",
        [
          pair("Monday"),
          pair("Tuesday"),
          pair("Wednesday"),
          pair("Thursday"),
          pair("Friday"),
          pair("Saturday"),
          pair("Sunday"),
        ],
        vocabLookup,
        (ko) => `오늘은 ${ko}이에요.`,
        7
      );
      const classWords = pickFromKeyWords(
        kws,
        ["cooking", "computer", "dance", "music", "art", "piano"],
        ["cooking", "computer", "dance", "music"],
        vocabLookup,
        (ko, _en, base) => `나는 ${base === "dance" ? "댄스" : ko} 수업이 있어요.`
      ).map((opt) =>
        opt.id === "dance" ? { ...opt, korean: "댄스" } : opt
      );
      return [
        {
          id: "its-day",
          shortLabelEn: "It's ___.",
          shortLabelKo: "요일 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "오늘은 ___이에요.",
          options: dayOpts,
        },
        {
          id: "have-class",
          shortLabelEn: "I have ___ class.",
          shortLabelKo: "수업·일정 말하기",
          templateEn: "I have {slot} class.",
          emptyKorean: "나는 ___ 수업이 있어요.",
          options: classWords,
        },
      ];
    }

    case "g4-p11": {
      const ingFallback = [
        pair("cook", "cooking"),
        pair("draw", "drawing a picture"),
        pair("read", "reading a book"),
        pair("clean", "cleaning"),
      ];
      const imOpts = fromG4Kind(
        lesson,
        "activity-ing",
        ingFallback,
        vocabLookup,
        (_ko, en) => `저는 ${ING_CLAUSE_KO[en.toLowerCase()] ?? "활동하고 있어요"}.`
      );
      const sheOpts = fromG4Kind(
        lesson,
        "activity-ing",
        ingFallback,
        vocabLookup,
        (_ko, en) =>
          `그녀는 ${
            ING_CLAUSE_KO[
              en.toLowerCase() === "doing my homework"
                ? "doing homework"
                : en.toLowerCase()
            ] ?? "활동하고 있어요"
          }.`
      ).map((opt) =>
        opt.english === "doing my homework"
          ? { ...opt, english: "doing homework" }
          : opt
      );
      return [
        {
          id: "im-doing",
          shortLabelEn: "I'm ___.",
          shortLabelKo: "내 행동 말하기",
          templateEn: "I'm {slot}.",
          emptyKorean: "저는 ___하고 있어요.",
          options: imOpts,
        },
        {
          id: "shes-doing",
          shortLabelEn: "She's ___.",
          shortLabelKo: "다른 사람 행동",
          templateEn: "She's {slot}.",
          emptyKorean: "그녀는 ___하고 있어요.",
          options: sheOpts,
        },
      ];
    }

    case "g4-p12": {
      const shopFallback = [
        pair("watch"),
        pair("scarf"),
        pair("coat"),
        pair("hat"),
      ];
      const priceOpts = optionsFromWords(
        ["two hundred", "five hundred", "seven hundred", "nine hundred", "three thousand"],
        vocabLookup,
        (ko) => `${ko}원이에요.`
      );
      const howMuchOpts = fromG4Kind(
        lesson,
        "shop-item",
        shopFallback,
        vocabLookup,
        (ko) => `이 ${withJosa(ko, "은/는")} 얼마인가요?`
      );
      const wantThisOpts = fromG4Kind(
        lesson,
        "shop-item",
        shopFallback,
        vocabLookup,
        (ko) => `이 ${withJosa(ko, "을/를")} 사고 싶어요.`
      );

      const subWantThis: SubPatternPractice = {
        id: "want-this",
        shortLabelEn: "I want this ___.",
        shortLabelKo: "사고 싶은 물건",
        templateEn: "I want this {slot}.",
        emptyKorean: "이 ___ 사고 싶어요.",
        options: wantThisOpts,
      };
      const subHowMuchThis: SubPatternPractice = {
        id: "how-much-this",
        shortLabelEn: "How much is this ___?",
        shortLabelKo: "물건 가격 묻기",
        templateEn: "How much is this {slot}?",
        emptyKorean: "이 ___ 얼마인가요?",
        options: howMuchOpts,
      };
      const subPriceWon: SubPatternPractice = {
        id: "its-won",
        shortLabelEn: "It's ___ won.",
        shortLabelKo: "가격 답하기",
        templateEn: "It's {slot} won.",
        emptyKorean: "___원이에요.",
        options: priceOpts,
      };

      if (
        lesson?.publisherId === "cheonjae-kim" ||
        lesson?.publisherId === "ybm-kim"
      ) {
        return [subHowMuchThis, subPriceWon, subWantThis];
      }
      return [subWantThis, subHowMuchThis, subPriceWon];
    }

    case "g4-p13": {
      const jobFallback = [pair("doctor"), pair("pilot"), pair("farmer"), pair("cook")];
      const imOpts = fromG4Kind(
        lesson,
        "job",
        jobFallback,
        vocabLookup,
        (ko) => `저는 ${withJosa(ko, "이에요/예요")}.`
      );
      const heOpts = fromG4Kind(
        lesson,
        "job",
        jobFallback,
        vocabLookup,
        (ko) => `그는 ${withJosa(ko, "이에요/예요")}.`
      );
      const sheOpts = fromG4Kind(
        lesson,
        "job",
        jobFallback,
        vocabLookup,
        (ko) => `그녀는 ${withJosa(ko, "이에요/예요")}.`
      );
      return [
        {
          id: "im-job",
          shortLabelEn: "I'm a ___.",
          shortLabelKo: "내 직업 말하기",
          templateEn: "I'm a {slot}.",
          emptyKorean: "저는 ___예요.",
          options: imOpts,
        },
        {
          id: "hes-job",
          shortLabelEn: "He's a ___.",
          shortLabelKo: "그의 직업",
          templateEn: "He's a {slot}.",
          emptyKorean: "그는 ___예요.",
          options: heOpts,
        },
        {
          id: "shes-job",
          shortLabelEn: "She's a ___.",
          shortLabelKo: "그녀의 직업",
          templateEn: "She's a {slot}.",
          emptyKorean: "그녀는 ___예요.",
          options: sheOpts,
        },
      ];
    }

    case "g4-p14": {
      const whoOpts = optionsFromWords(["he", "she", "it"], vocabLookup, (ko) =>
        `${withJosa(ko, "은/는")} 몇 살인가요?`
      );
      const ageNums = optionsFromWords(["six", "seven", "eight", "ten"], vocabLookup, (ko) =>
        `그는 ${ko}살이에요.`
      );
      const sheAgeNums = optionsFromWords(["six", "seven", "eight", "ten"], vocabLookup, (ko) =>
        `그녀는 ${ko}살이에요.`
      );
      return [
        {
          id: "hes-age",
          shortLabelEn: "He's ___ years old.",
          shortLabelKo: "나이 말하기 (그)",
          templateEn: "He's {slot} years old.",
          emptyKorean: "그는 ___살이에요.",
          options: ageNums,
        },
        {
          id: "shes-age",
          shortLabelEn: "She's ___ years old.",
          shortLabelKo: "나이 말하기 (그녀)",
          templateEn: "She's {slot} years old.",
          emptyKorean: "그녀는 ___살이에요.",
          options: sheAgeNums,
        },
        {
          id: "how-old-3rd",
          shortLabelEn: "How old is ___?",
          shortLabelKo: "3인칭 나이 묻기",
          templateEn: "How old is {slot}?",
          emptyKorean: "___ 몇 살인가요?",
          options: whoOpts,
        },
      ];
    }

    case "g4-p15": {
      const routineFallback = [
        pair("ride my bike"),
        pair("play the piano"),
        pair("walk my dog"),
        pair("watch movies"),
      ];
      const plainOpts = fromG4Kind(
        lesson,
        "weekend-routine",
        routineFallback,
        vocabLookup,
        (_ko, _en, base) => `저는 ${ROUTINE_CLAUSE_KO[base] ?? "활동해요"}.`
      );
      const weekendOpts = fromG4Kind(
        lesson,
        "weekend-routine",
        routineFallback,
        vocabLookup,
        (_ko, _en, base) => `주말에 저는 ${ROUTINE_CLAUSE_KO[base] ?? "활동해요"}.`
      );
      return [
        {
          id: "on-weekends-i",
          shortLabelEn: "On weekends, I ___.",
          shortLabelKo: "주말 일과 말하기",
          templateEn: "On weekends, I {slot}.",
          emptyKorean: "주말에 저는 ___해요.",
          options: weekendOpts,
        },
        {
          id: "i-routine",
          shortLabelEn: "I ___.",
          shortLabelKo: "습관 말하기",
          templateEn: "I {slot}.",
          emptyKorean: "저는 ___해요.",
          options: plainOpts,
        },
      ];
    }

    default:
      return [];
  }
}

/**
 * Returns split, grammatically pure sub-patterns for Sentence Patterns cards
 * (Grades 3, 4 & 5 use structured sub-patterns; Grade 6 converts its single slot cleanly).
 */
export function getSubPatternsForCard(
  pattern: SentencePattern,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  if (pattern.grade === 3) {
    return buildGrade3SubPatterns(pattern, activeMatch, vocabLookup);
  }
  if (pattern.grade === 4) {
    const lesson = activeMatch
      ? findGrade4Lesson(activeMatch.publisherId, activeMatch.lessonOrder)
      : null;
    return buildGrade4SubPatternsForLesson(pattern.id, lesson, activeMatch, vocabLookup);
  }
  if (pattern.grade === 5) {
    const lesson = activeMatch
      ? findGrade5Lesson(activeMatch.publisherId, activeMatch.lessonOrder)
      : null;
    return buildGrade5SubPatternsForLesson(pattern.id, lesson, activeMatch, vocabLookup);
  }
  if (pattern.grade === 6) {
    const lesson = activeMatch
      ? findGrade6Lesson(activeMatch.publisherId, activeMatch.lessonOrder)
      : null;
    return buildGrade6SubPatternsForLesson(pattern.id, lesson, activeMatch, vocabLookup);
  }
  if (!pattern.slotPractice) return [];
  return [
    {
      id: "default",
      shortLabelEn: pattern.slotPractice.templateEn.replace("{slot}", "___"),
      shortLabelKo: "표현 바꾸기",
      templateEn: pattern.slotPractice.templateEn,
      emptyKorean: cleanKoreanDisplay(pattern.slotPractice.baseKorean),
      options: pattern.slotPractice.options.map((o) => ({
        ...o,
        fullKorean: cleanKoreanDisplay(o.fullKorean),
      })),
    },
  ];
}

/**
 * Returns split, grammatically pure sub-patterns for a Grade 4 Grammar lesson card.
 */
export function getSubPatternsForGrade4GrammarLesson(
  lesson: Grade4TextbookLesson,
  linkedPatternId: string | undefined,
  activeMatch: TextbookLessonMatch | undefined,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  if (linkedPatternId) {
    const list = buildGrade4SubPatternsForLesson(
      linkedPatternId,
      lesson,
      activeMatch ?? null,
      vocabLookup
    );
    if (list.length > 0) return list;
  }
  return [];
}

/**
 * Returns split, grammatically pure sub-patterns for a Grade 5 Grammar lesson card.
 */
export function getSubPatternsForGrade5GrammarLesson(
  lesson: Grade5TextbookLesson,
  linkedPatternId: string | undefined,
  activeMatch: TextbookLessonMatch | undefined,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  if (linkedPatternId) {
    const list = buildGrade5SubPatternsForLesson(
      linkedPatternId,
      lesson,
      activeMatch ?? null,
      vocabLookup
    );
    if (list.length > 0) return list;
  }
  return [];
}

/**
 * Returns split, grammatically pure sub-patterns for a Grade 6 Grammar lesson card.
 */
export function getSubPatternsForGrade6GrammarLesson(
  lesson: Grade6TextbookLesson,
  linkedPatternId: string | undefined,
  activeMatch: TextbookLessonMatch | undefined,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  if (linkedPatternId) {
    const list = buildGrade6SubPatternsForLesson(
      linkedPatternId,
      lesson,
      activeMatch ?? null,
      vocabLookup
    );
    if (list.length > 0) return list;
  }
  return [];
}

const G6_OPTION_META: Record<string, { korean: string; emoji: string }> = {
  ...Object.fromEntries(
    Object.entries(GRADE6_SUPPORT_WORD_META).map(([k, v]) => [k, v])
  ),
  "march 14th": { korean: "3월 14일", emoji: "📅" },
  "april 22nd": { korean: "4월 22일", emoji: "🌍" },
  "may 7th": { korean: "5월 7일", emoji: "📅" },
  "may 22nd": { korean: "5월 22일", emoji: "📅" },
  "october 30th": { korean: "10월 30일", emoji: "🎃" },
  "november 12th": { korean: "11월 12일", emoji: "📅" },
  "meet my friends": { korean: "친구들을 만나다", emoji: "🤝" },
  "once a day": { korean: "하루에 한 번", emoji: "1️⃣" },
  "twice a week": { korean: "일주일에 두 번", emoji: "2️⃣" },
  "three times a week": { korean: "일주일에 세 번", emoji: "3️⃣" },
  "four times a week": { korean: "일주일에 네 번", emoji: "4️⃣" },
  "i won the game": { korean: "게임에서 이겼다", emoji: "🏆" },
  "i got a black belt": { korean: "검은 띠를 땄다", emoji: "🥋" },
  "i can't find my dog": { korean: "강아지를 못 찾았다", emoji: "🐶" },
  "i won the soccer game": { korean: "축구 경기에서 이겼다", emoji: "⚽" },
  "save energy": { korean: "에너지를 아끼다", emoji: "⚡" },
  "save water": { korean: "물을 아끼다", emoji: "💧" },
  "planting trees": { korean: "나무 심기", emoji: "🌳" },
  "picking up trash": { korean: "쓰레기 줍기", emoji: "🗑️" },
  "recycling cans and bottles": { korean: "캔과 병 재활용하기", emoji: "♻️" },
  "turning off the water": { korean: "물 잠그기", emoji: "🚰" },
  "using the stairs": { korean: "계단 이용하기", emoji: "🪜" },
  "van gogh": { korean: "반 고흐", emoji: "🎨" },
  "yi sunsin": { korean: "이순신 장군", emoji: "🚢" },
  "sin saimdang": { korean: "신사임당", emoji: "🖌️" },
  hana: { korean: "하나", emoji: "👧" },
  tuho: { korean: "투호", emoji: "🏺" },
  hanok: { korean: "한옥", emoji: "🏯" },
  yakgwa: { korean: "약과", emoji: "🍪" },
  songpyeon: { korean: "송편", emoji: "🍡" },
  "non la": { korean: "논라(베트남 모자)", emoji: "👒" },
  "the space station": { korean: "우주 정거장", emoji: "🛰️" },
  jige: { korean: "지게", emoji: "🪵" },
  "a cold": { korean: "감기", emoji: "🤧" },
  "a fever": { korean: "열", emoji: "🤒" },
  "a headache": { korean: "두통", emoji: "🤕" },
  "a runny nose": { korean: "콧물", emoji: "🤧" },
  "a stomachache": { korean: "복통", emoji: "🤢" },
  "a toothache": { korean: "치통", emoji: "😣" },
  "fruit salad": { korean: "과일 샐러드", emoji: "🥗" },
  "cheese spaghetti": { korean: "치즈 스파게티", emoji: "🍝" },
  "potato pizza": { korean: "감자 피자", emoji: "🍕" },
  "short curly hair": { korean: "짧은 곱슬머리", emoji: "〰️" },
  "long straight hair": { korean: "긴 생머리", emoji: "💇" },
  "long curly hair": { korean: "긴 곱슬머리", emoji: "〰️" },
  "blue eyes": { korean: "파란 눈", emoji: "👀" },
  "a yellow shirt": { korean: "노란 셔츠", emoji: "👕" },
  "a blue jacket": { korean: "파란 재킷", emoji: "🧥" },
  "a blue shirt": { korean: "파란 셔츠", emoji: "👕" },
  "blue pants": { korean: "파란 바지", emoji: "👖" },
  "a red dress": { korean: "빨간 드레스", emoji: "👗" },
};

function makeG6Option(
  en: string,
  vocabLookup: VocabMetaLookup,
  buildFullKo: (ko: string, en: string) => string
): SentenceSlotOption {
  const cleanId = en
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const key = en.toLowerCase();
  const meta = G6_OPTION_META[key] ?? vocabLookup.get(key);
  const korean = meta?.korean ?? en;
  const emoji = meta?.emoji ?? "💬";
  return {
    id: cleanId || key,
    english: en,
    korean,
    emoji,
    fullKorean: buildFullKo(korean, en),
  };
}

function fromG6Kind(
  lesson: Grade6TextbookLesson | null,
  kind: Grade6SlotKind,
  fallback: string[],
  vocabLookup: VocabMetaLookup,
  buildFullKo: (ko: string, en: string) => string
): SentenceSlotOption[] {
  const list = lesson
    ? getGrade6LessonSlotWords(kind, lesson, 6).map((o) => o.english)
    : [];
  const merged = list.length >= 2 ? list : fallback;
  return merged.map((en) => makeG6Option(en, vocabLookup, buildFullKo));
}

function buildGrade6SubPatternsForLesson(
  patternId: string,
  lesson: Grade6TextbookLesson | null,
  _activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  switch (patternId) {
    case "g6-p1": {
      const ordOpts = fromG6Kind(
        lesson,
        "ordinal",
        ["first", "second", "third", "fourth", "fifth", "sixth"],
        vocabLookup,
        (ko) => `저는 ${ko} 학년이에요.`
      );
      return [
        {
          id: "g6-grade",
          shortLabelEn: "I'm in the ___ grade.",
          shortLabelKo: "학년 말하기",
          templateEn: "I'm in the {slot} grade.",
          emptyKorean: "저는 ___ 학년이에요.",
          options: ordOpts,
        },
        {
          id: "g6-floor",
          shortLabelEn: "It's on the ___ floor.",
          shortLabelKo: "층수 말하기",
          templateEn: "It's on the {slot} floor.",
          emptyKorean: "___ 층에 있어요.",
          options: ordOpts.map((o) => ({
            ...o,
            fullKorean: `${o.korean} 층에 있어요.`,
          })),
        },
      ];
    }
    case "g6-p2":
      return [
        {
          id: "g6-date-on",
          shortLabelEn: "It's on ___.",
          shortLabelKo: "날짜 답하기",
          templateEn: "It's on {slot}.",
          emptyKorean: "___이에요.",
          options: fromG6Kind(
            lesson,
            "month-date",
            ["March 14th", "April 22nd", "May 7th", "May 22nd", "October 30th", "November 12th"],
            vocabLookup,
            (ko) => `${ko}이에요.`
          ),
        },
        {
          id: "g6-month-in",
          shortLabelEn: "My birthday is in ___.",
          shortLabelKo: "태어난 달 말하기",
          templateEn: "My birthday is in {slot}.",
          emptyKorean: "내 생일은 ___에 있어요.",
          options: optionsFromWords(
            [
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December",
            ],
            vocabLookup,
            (ko) => `내 생일은 ${ko}에 있어요.`,
            12
          ),
        },
      ];
    case "g6-p3":
      return [
        {
          id: "g6-comp-which",
          shortLabelEn: "It's ___ than the ball.",
          shortLabelKo: "비교급 문장",
          templateEn: "It's {slot} than the ball.",
          emptyKorean: "공보다 ___.",
          options: fromG6Kind(
            lesson,
            "comparative",
            ["bigger", "faster", "heavier", "longer", "stronger", "taller"],
            vocabLookup,
            (ko) => `공보다 ${ko}요.`
          ),
        },
      ];
    case "g6-p4":
      return [
        {
          id: "g6-going-to",
          shortLabelEn: "I'm going to ___.",
          shortLabelKo: "미래 계획",
          templateEn: "I'm going to {slot}.",
          emptyKorean: "저는 ___ 예정이에요.",
          options: fromG6Kind(
            lesson,
            "future-plan",
            ["stay home", "bake cookies", "play soccer", "go swimming", "go camping", "meet my friends"],
            vocabLookup,
            (ko) => `저는 ${ko} 예정이에요.`
          ),
        },
      ];
    case "g6-p5":
      return [
        {
          id: "g6-freq",
          shortLabelEn: "I exercise ___.",
          shortLabelKo: "빈도 말하기",
          templateEn: "I exercise {slot}.",
          emptyKorean: "저는 ___ 운동해요.",
          options: fromG6Kind(
            lesson,
            "frequency",
            ["once a day", "twice a week", "three times a week", "four times a week"],
            vocabLookup,
            (ko) => `저는 ${ko} 운동해요.`
          ),
        },
      ];
    case "g6-p6":
      return [
        {
          id: "g6-because",
          shortLabelEn: "Because ___.",
          shortLabelKo: "이유 답하기",
          templateEn: "Because {slot}.",
          emptyKorean: "___ 때문이에요.",
          options: fromG6Kind(
            lesson,
            "reason-clause",
            ["I won the game", "I got a black belt", "I can't find my dog", "I won the soccer game"],
            vocabLookup,
            (ko) => `${ko} 때문이에요.`
          ),
        },
      ];
    case "g6-p7":
      return [
        {
          id: "g6-season",
          shortLabelEn: "I like ___.",
          shortLabelKo: "좋아하는 계절",
          templateEn: "I like {slot}.",
          emptyKorean: "저는 ___ 좋아해요.",
          options: fromG6Kind(
            lesson,
            "season",
            ["spring", "summer", "fall", "winter"],
            vocabLookup,
            (ko) => `저는 ${withJosa(ko, "을/를")} 좋아해요.`
          ),
        },
      ];
    case "g6-p8":
      return [
        {
          id: "g6-should",
          shortLabelEn: "We should ___.",
          shortLabelKo: "의무 표현",
          templateEn: "We should {slot}.",
          emptyKorean: "우리는 ___ 해야 해요.",
          options: fromG6Kind(
            lesson,
            "eco-action",
            ["save energy", "save water", "recycle cans and bottles", "use a cup"],
            vocabLookup,
            (ko) => `우리는 ${ko} 해야 해요.`
          ),
        },
        {
          id: "g6-how-about-eco",
          shortLabelEn: "How about ___?",
          shortLabelKo: "제안하기 (-ing)",
          templateEn: "How about {slot}?",
          emptyKorean: "___ 어때요?",
          options: fromG6Kind(
            lesson,
            "eco-ing",
            ["planting trees", "picking up trash", "recycling cans and bottles", "using the stairs"],
            vocabLookup,
            (ko) => `${ko} 어때요?`
          ),
        },
      ];
    case "g6-p9":
      return [
        {
          id: "g6-who-did",
          shortLabelEn: "___ did.",
          shortLabelKo: "과거 행위자",
          templateEn: "{slot} did.",
          emptyKorean: "___가 했어요.",
          options: fromG6Kind(
            lesson,
            "past-who",
            ["Van Gogh", "Yi Sunsin", "Sin Saimdang", "Hana"],
            vocabLookup,
            (ko) => `${withJosa(ko, "이/가")} 했어요.`
          ),
        },
      ];
    case "g6-p10":
      return [
        {
          id: "g6-get-to",
          shortLabelEn: "How can I get to the ___?",
          shortLabelKo: "길 묻기",
          templateEn: "How can I get to the {slot}?",
          emptyKorean: "___에 어떻게 가나요?",
          options: fromG6Kind(
            lesson,
            "place",
            ["library", "bank", "hospital", "museum", "market", "police station"],
            vocabLookup,
            (ko) => `${ko}에 어떻게 가나요?`
          ),
        },
        {
          id: "g6-by-transit",
          shortLabelEn: "You can get there ___.",
          shortLabelKo: "교통수단 안내",
          templateEn: "You can get there {slot}.",
          emptyKorean: "거기에 ___ 갈 수 있어요.",
          options: fromG6Kind(
            lesson,
            "transit",
            ["by subway", "by bus", "by taxi", "by train", "on foot"],
            vocabLookup,
            (ko) => `거기에 ${ko} 갈 수 있어요.`
          ),
        },
      ];
    case "g6-p11":
      return [
        {
          id: "g6-know-about",
          shortLabelEn: "Do you know anything about ___?",
          shortLabelKo: "지식 묻기",
          templateEn: "Do you know anything about {slot}?",
          emptyKorean: "___에 대해 알고 있나요?",
          options: fromG6Kind(
            lesson,
            "culture-item",
            ["Tuho", "hanok", "yakgwa", "songpyeon", "Jupiter", "jige"],
            vocabLookup,
            (ko) => `${ko}에 대해 알고 있나요?`
          ),
        },
      ];
    case "g6-p12":
      return [
        {
          id: "g6-i-think",
          shortLabelEn: "I think it's ___.",
          shortLabelKo: "의견 말하기",
          templateEn: "I think it's {slot}.",
          emptyKorean: "___ 것 같아요.",
          options: fromG6Kind(
            lesson,
            "opinion-adj",
            ["fun", "boring", "easy", "difficult", "cheap", "expensive"],
            vocabLookup,
            (ko) => `${ko} 것 같아요.`
          ),
        },
      ];
    case "g6-p13":
      return [
        {
          id: "g6-want-be",
          shortLabelEn: "I want to be a ___.",
          shortLabelKo: "장래희망",
          templateEn: "I want to be a {slot}.",
          emptyKorean: "저는 ___이 되고 싶어요.",
          options: fromG6Kind(
            lesson,
            "job",
            ["cook", "scientist", "designer", "writer", "pilot", "gardener"],
            vocabLookup,
            (ko) => `저는 ${withJosa(ko, "이/가")} 되고 싶어요.`
          ),
        },
      ];
    case "g6-p14":
      return [
        {
          id: "g6-health",
          shortLabelEn: "I have ___.",
          shortLabelKo: "건강 증상",
          templateEn: "I have {slot}.",
          emptyKorean: "저는 ___ 있어요.",
          options: fromG6Kind(
            lesson,
            "symptom",
            ["a cold", "a fever", "a headache", "a runny nose", "a stomachache", "a toothache"],
            vocabLookup,
            (ko) => `저는 ${withJosa(ko, "이/가")} 있어요.`
          ),
        },
      ];
    case "g6-p15":
      return [
        {
          id: "g6-id-like",
          shortLabelEn: "I'd like to have ___.",
          shortLabelKo: "음식 주문",
          templateEn: "I'd like to have {slot}.",
          emptyKorean: "저는 ___을 먹고 싶어요.",
          options: fromG6Kind(
            lesson,
            "food-item",
            ["fruit salad", "cheese spaghetti", "potato pizza", "spaghetti", "steak"],
            vocabLookup,
            (ko) => `저는 ${withJosa(ko, "을/를")} 먹고 싶어요.`
          ),
        },
        {
          id: "g6-taste",
          shortLabelEn: "It's ___.",
          shortLabelKo: "맛 표현하기",
          templateEn: "It's {slot}.",
          emptyKorean: "맛이 ___.",
          options: fromG6Kind(
            lesson,
            "taste-adj",
            ["sweet", "salty", "sour", "spicy", "delicious"],
            vocabLookup,
            (ko) => `${ko} 맛이에요.`
          ),
        },
      ];
    case "g6-p16":
      return [
        {
          id: "g6-look",
          shortLabelEn: "She has ___.",
          shortLabelKo: "외모 묘사",
          templateEn: "She has {slot}.",
          emptyKorean: "그녀는 ___을 가지고 있어요.",
          options: fromG6Kind(
            lesson,
            "appearance-hair",
            ["short curly hair", "long straight hair", "long curly hair", "blue eyes"],
            vocabLookup,
            (ko) => `그녀는 ${ko}예요.`
          ),
        },
        {
          id: "g6-wear-g6",
          shortLabelEn: "He is wearing ___.",
          shortLabelKo: "옷차림 묘사",
          templateEn: "He is wearing {slot}.",
          emptyKorean: "그는 ___을 입고 있어요.",
          options: fromG6Kind(
            lesson,
            "clothing-item",
            ["a yellow shirt", "a blue jacket", "a blue shirt", "blue pants"],
            vocabLookup,
            (ko) => `그는 ${withJosa(ko, "을/를")} 입고 있어요.`
          ),
        },
      ];
    case "g6-p17":
      return [
        {
          id: "g6-invite",
          shortLabelEn: "Can you come to my ___?",
          shortLabelKo: "초대하기",
          templateEn: "Can you come to my {slot}?",
          emptyKorean: "내 ___에 올 수 있나요?",
          options: ["birthday party", "movie festival", "graduation"].map((en) =>
            makeG6Option(
              en,
              vocabLookup,
              (_ko, raw) =>
                raw === "birthday party"
                  ? "내 생일 파티에 올 수 있나요?"
                  : raw === "movie festival"
                  ? "내 영화 축제에 올 수 있나요?"
                  : "내 졸업식에 올 수 있나요?"
            )
          ),
        },
      ];
    case "g6-p18":
      return [
        {
          id: "g6-price-plural",
          shortLabelEn: "How much are these ___?",
          shortLabelKo: "복수 물건 가격",
          templateEn: "How much are these {slot}?",
          emptyKorean: "이 ___은 얼마인가요?",
          options: fromG6Kind(
            lesson,
            "plural-shop-item",
            ["shoes", "socks", "gloves", "sunglasses"],
            vocabLookup,
            (ko) => `이 ${withJosa(ko, "은/는")} 얼마인가요?`
          ),
        },
      ];
    default:
      return [];
  }
}

// ── Grade 5 Phrase Metadata & Sub-Pattern Builder ───────────────────────────
const G5_EXTRA_META: Record<string, { korean: string; emoji: string }> = {
  "spain": { korean: "스페인", emoji: "🇪🇸" },
  "new zealand": { korean: "뉴질랜드", emoji: "🇳🇿" },
  "borrow your pen": { korean: "펜을 빌리다", emoji: "✏️" },
  "bring my bag": { korean: "가방을 가져오다", emoji: "🎒" },
  "use your camera": { korean: "카메라를 쓰다", emoji: "📷" },
  "touch this": { korean: "이것을 만지다", emoji: "✋" },
  "drink some water": { korean: "물을 좀 마시다", emoji: "💧" },
  "try this": { korean: "이것을 해보다", emoji: "💪" },
  "take a picture": { korean: "사진을 찍다", emoji: "📸" },
  "take pictures": { korean: "사진을 찍다", emoji: "📸" },
  "sit here": { korean: "여기에 앉다", emoji: "🪑" },
  "come in": { korean: "들어오다", emoji: "🚪" },
  "ride a bike": { korean: "자전거를 타다", emoji: "🚲" },
  "have some juice": { korean: "주스를 좀 마시다", emoji: "🧃" },
  "amy's": { korean: "에이미의 것", emoji: "👧" },
  "paul's": { korean: "폴의 것", emoji: "👦" },
  "lena's": { korean: "레나의 것", emoji: "👧" },
  "jay's": { korean: "제이의 것", emoji: "👦" },
  "eric's": { korean: "에릭의 것", emoji: "👦" },
  "rani's": { korean: "라니의 것", emoji: "👧" },
  "inho's": { korean: "인호의 것", emoji: "👦" },
  "amber's": { korean: "앰버의 것", emoji: "👧" },
  "ella's": { korean: "엘라의 것", emoji: "👧" },
  "mine": { korean: "제 것", emoji: "🙋" },
  "buttons": { korean: "단추들", emoji: "🔘" },
  "these": { korean: "이것들", emoji: "👇" },
  "those": { korean: "저것들", emoji: "👉" },
  "boots": { korean: "부츠·장화", emoji: "🥾" },
  "forks": { korean: "포크들", emoji: "🍴" },
  "spoons": { korean: "숟가락들", emoji: "🥄" },
  "albums": { korean: "앨범들", emoji: "📔" },
  "maps": { korean: "지도들", emoji: "🗺️" },
  "keys": { korean: "열쇠들", emoji: "🔑" },
  "6:00": { korean: "6시", emoji: "🕕" },
  "7:00": { korean: "7시", emoji: "🕖" },
  "7:30": { korean: "7시 30분", emoji: "🕢" },
  "8:00": { korean: "8시", emoji: "🕗" },
  "4:20": { korean: "4시 20분", emoji: "🕓" },
  "2:30": { korean: "2시 30분", emoji: "🕝" },
  "drawing pictures": { korean: "그림 그리기", emoji: "🎨" },
  "playing sports": { korean: "운동하기", emoji: "⚽" },
  "reading science books": { korean: "과학 책 읽기", emoji: "🔬" },
  "singing songs": { korean: "노래 부르기", emoji: "🎶" },
  "doing science projects": { korean: "과학 프로젝트 하기", emoji: "🧪" },
  "look at the stars": { korean: "별 보기", emoji: "⭐" },
  "do math problems": { korean: "수학 문제 풀기", emoji: "➗" },
  "play sports": { korean: "운동하기", emoji: "🏅" },
  "a fruit salad": { korean: "과일 샐러드", emoji: "🥗" },
  "a chicken sandwich": { korean: "치킨 샌드위치", emoji: "🥪" },
  "a steak": { korean: "스테이크", emoji: "🥩" },
  "join a science camp": { korean: "과학 캠프에 참여하다", emoji: "🧪" },
  "join a ski camp": { korean: "스키 캠프에 참여하다", emoji: "🎿" },
  "visit my cousins": { korean: "사촌들을 방문하다", emoji: "🧑‍🤝‍🧑" },
  "visit my uncle": { korean: "삼촌 댁을 방문하다", emoji: "👨" },
  "learn taekwondo": { korean: "태권도를 배우다", emoji: "🥋" },
  "take a robot class": { korean: "로봇 수업을 듣다", emoji: "🤖" },
  "went to the beach": { korean: "해변에 갔다", emoji: "🏖️" },
  "swam in the sea": { korean: "바다에서 수영했다", emoji: "🏊" },
  "rode in a boat": { korean: "보트를 탔다", emoji: "🚣" },
  "went on a trip": { korean: "여행을 갔다", emoji: "✈️" },
  "went to jeju-do": { korean: "제주도에 갔다", emoji: "🍊" },
  "long straight hair": { korean: "긴 생머리", emoji: "💇" },
  "short straight hair": { korean: "짧은 생머리", emoji: "💇‍♂️" },
  "long curly hair": { korean: "긴 곱슬머리", emoji: "🦱" },
  "short curly hair": { korean: "짧은 곱슬머리", emoji: "🦱" },
  "a red t-shirt": { korean: "빨간 티셔츠", emoji: "👕" },
  "a green t-shirt": { korean: "초록 티셔츠", emoji: "👕" },
  "a yellow t-shirt": { korean: "노란 티셔츠", emoji: "👕" },
  "a yellow skirt": { korean: "노란 치마", emoji: "👗" },
  "a yellow jacket": { korean: "노란 재킷", emoji: "🧥" },
  "a yellow shirt": { korean: "노란 셔츠", emoji: "👔" },
  "green pants": { korean: "초록 바지", emoji: "👖" },
  "white pants": { korean: "하얀 바지", emoji: "👖" },
  "blue jeans": { korean: "청바지", emoji: "👖" },
  "rain boots": { korean: "장화", emoji: "🥾" },
  "two thousand": { korean: "2,000", emoji: "💵" },
  "ten thousand": { korean: "10,000", emoji: "💵" },
  "twenty thousand": { korean: "20,000", emoji: "💵" },
  "thirty thousand": { korean: "30,000", emoji: "💵" },
  "forty thousand": { korean: "40,000", emoji: "💵" },
  "tv": { korean: "텔레비전", emoji: "📺" },
  "bookshelf": { korean: "책장", emoji: "📚" },
  "ice cream shop": { korean: "아이스크림 가게", emoji: "🍦" },
  "bookstore": { korean: "서점", emoji: "📚" },
  "fun park": { korean: "펀 파크", emoji: "🎡" },
  "water the flowers": { korean: "꽃에 물을 주다", emoji: "🌷" },
  "grow vegetables": { korean: "채소를 기르다", emoji: "🥕" },
  "bake cookies": { korean: "쿠키를 굽다", emoji: "🍪" },
  "fly a drone": { korean: "드론을 날리다", emoji: "🛸" },
  "go shopping": { korean: "쇼핑하러 가다", emoji: "🛍️" },
  "play soccer": { korean: "축구하다", emoji: "⚽" },
  "play basketball": { korean: "농구하다", emoji: "🏀" },
  "a cold": { korean: "감기", emoji: "🤧" },
  "a fever": { korean: "열", emoji: "🤒" },
  "a headache": { korean: "두통", emoji: "🤕" },
  "a stomachache": { korean: "복통", emoji: "🤢" },
  "a toothache": { korean: "치통", emoji: "🦷" },
  "a runny nose": { korean: "콧물", emoji: "🤧" },
  "robot engineer": { korean: "로봇 엔지니어", emoji: "🤖" },
  "great": { korean: "아주 좋았어요", emoji: "🤩" },
  "fun": { korean: "재미있었어요", emoji: "😄" },
  "good": { korean: "좋았어요", emoji: "👍" },
  "boring": { korean: "지루했어요", emoji: "🥱" },
  "small": { korean: "작은", emoji: "📏" },
  "go home": { korean: "집에 가다", emoji: "🏠" },
};

function makeG5Option(
  english: string,
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string) => string
): SentenceSlotOption {
  const key = english.trim().toLowerCase();
  const extra = G5_EXTRA_META[key];
  const fromVocab = vocabLookup.get(key);
  const fromWordMeta = WORD_META_KO[key];
  const korean = extra?.korean ?? fromVocab?.korean ?? fromWordMeta?.korean ?? english;
  const emoji = extra?.emoji ?? fromVocab?.emoji ?? fromWordMeta?.emoji ?? "⭐";
  return {
    id: key.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    english,
    korean,
    emoji,
    fullKorean: buildFullKorean(korean, english),
  };
}

function fromG5Kind(
  lesson: Grade5TextbookLesson | null,
  kind: Grade5SlotKind,
  fallback: string[],
  vocabLookup: VocabMetaLookup,
  buildFullKorean: (korean: string, english: string) => string,
  max = 5
): SentenceSlotOption[] {
  const extracted = lesson
    ? getGrade5LessonSlotWords(kind, lesson, max).map((x) => x.english)
    : [];
  const raw = extracted.length >= 2 ? extracted : fallback;
  return dedupeAndCap(
    raw.map((en) => makeG5Option(en, vocabLookup, buildFullKorean)),
    max
  );
}

const G5_TASTE_KO: Record<string, string> = {
  spicy: "매워요.",
  salty: "짜요.",
  sweet: "달아요.",
  sour: "셔요.",
  delicious: "맛있어요.",
  tasty: "맛있어요.",
  fresh: "신선해요.",
};

const G5_FUTURE_KO: Record<string, string> = {
  "go camping": "캠핑을 갈 거예요.",
  "go to the beach": "해변에 갈 거예요.",
  "go hiking": "등산을 갈 거예요.",
  "join a science camp": "과학 캠프에 참여할 거예요.",
  "join a ski camp": "스키 캠프에 참여할 거예요.",
  "learn Chinese": "중국어를 배울 거예요.",
  "learn taekwondo": "태권도를 배울 거예요.",
  "ride a boat": "보트를 탈 거예요.",
  "take a piano class": "피아노 수업을 들을 거예요.",
  "visit my uncle": "삼촌 댁을 방문할 거예요.",
  "visit my cousins": "사촌들을 방문할 거예요.",
  "pick up trash": "쓰레기를 주울 거예요.",
  "save energy": "에너지를 아낄 거예요.",
};

const G5_PAST_KO: Record<string, string> = {
  "went camping": "캠핑을 갔어요.",
  "visited my grandpa": "할아버지 댁을 방문했어요.",
  "played basketball": "농구를 했어요.",
  "took many pictures": "사진을 많이 찍었어요.",
  "ate chicken": "치킨을 먹었어요.",
  "made a car": "자동차를 만들었어요.",
  "went to the beach": "해변에 갔어요.",
  "swam in the sea": "바다에서 수영했어요.",
  "rode in a boat": "보트를 탔어요.",
  "went on a trip": "여행을 갔어요.",
};

const G5_WISH_KO: Record<string, string> = {
  "go hiking": "등산하러 가고 싶어요.",
  "go camping": "캠핑하러 가고 싶어요.",
  "go fishing": "낚시하러 가고 싶어요.",
  "go iceskating": "스케이트 타러 가고 싶어요.",
  "learn the guitar": "기타를 배우고 싶어요.",
  "make a video": "동영상을 만들고 싶어요.",
  "take a walk": "산책하고 싶어요.",
  "fly a drone": "드론을 날리고 싶어요.",
  "water the flowers": "꽃에 물을 주고 싶어요.",
  "grow vegetables": "채소를 기르고 싶어요.",
  "bake cookies": "쿠키를 굽고 싶어요.",
  travel: "여행하고 싶어요.",
};

const G5_PERMISSION_KO: Record<string, string> = {
  "borrow your pen": "펜을 빌려도 될까요?",
  "bring my bag": "가방을 가져와도 될까요?",
  "use your camera": "카메라를 써도 될까요?",
  "touch this": "이것을 만져도 될까요?",
  "drink some water": "물을 좀 마셔도 될까요?",
  "try this": "이것을 해봐도 될까요?",
  "take a picture": "사진을 찍어도 될까요?",
  "take pictures": "사진을 찍어도 될까요?",
  "sit here": "여기에 앉아도 될까요?",
  "come in": "들어와도 될까요?",
  "ride a bike": "자전거를 타도 될까요?",
  "have some juice": "주스를 좀 마셔도 될까요?",
};

const G5_ROUTINE_KO: Record<string, string> = {
  "get up": "일어나",
  "go to school": "학교에 가",
  "have lunch": "점심을 먹어",
  "go home": "집에 가",
  "get home": "집에 돌아와",
  "do my homework": "숙제를 해",
  "have dinner": "저녁을 먹어",
  "take a bath": "목욕을 해",
  "walk the dog": "강아지를 산책시켜",
  exercise: "운동해",
  "go to bed": "잠자리에 들어",
};

function buildGrade5SubPatternsForLesson(
  patternId: string,
  lesson: Grade5TextbookLesson | null,
  activeMatch: TextbookLessonMatch | null,
  vocabLookup: VocabMetaLookup
): SubPatternPractice[] {
  const pub = lesson?.publisherId ?? activeMatch?.publisherId;
  const lno = lesson?.lesson ?? activeMatch?.lessonOrder;

  switch (patternId) {
    case "g5-p1": {
      const countryOpts = fromG5Kind(
        lesson,
        "country",
        ["Korea", "Canada", "Australia", "France", "Brazil"],
        vocabLookup,
        (ko) => `저는 ${ko}에서 왔어요.`
      );
      return [
        {
          id: "g5-from",
          shortLabelEn: "I'm from ___.",
          shortLabelKo: "출신 나라 말하기",
          templateEn: "I'm from {slot}.",
          emptyKorean: "저는 ___에서 왔어요.",
          options: countryOpts,
        },
        {
          id: "g5-from-feeling",
          shortLabelEn: "I'm ___.",
          shortLabelKo: "안부 · 출신 말하기",
          templateEn: "I'm {slot}.",
          emptyKorean: "저는 ___예요.",
          options: dedupeAndCap([
            makeG5Option("from Korea", vocabLookup, () => "저는 한국에서 왔어요."),
            makeG5Option("fine", vocabLookup, () => "잘 지내요."),
            makeG5Option("well", vocabLookup, () => "아주 잘 지내요."),
          ]).map((o) =>
            o.english === "from Korea"
              ? { ...o, korean: "한국 출신", emoji: "🇰🇷" }
              : o
          ),
        },
      ];
    }

    case "g5-p2": {
      const permOpts = fromG5Kind(
        lesson,
        "permission-action",
        ["borrow your pen", "take a picture", "sit here", "use your camera", "drink some water"],
        vocabLookup,
        (_ko, en) => G5_PERMISSION_KO[en] ?? `${_ko}해도 될까요?`
      );
      return [
        {
          id: "g5-can-i",
          shortLabelEn: "Can I ___?",
          shortLabelKo: "허락 구하기",
          templateEn: "Can I {slot}?",
          emptyKorean: "___해도 될까요?",
          options: permOpts,
        },
      ];
    }

    case "g5-p3": {
      // Explicit Cheonjae Ham L2 variant: What are these/those? — They're buttons.
      if (pub === "cheonjae-ham" && lno === 2) {
        const pluralOpts = fromG5Kind(
          lesson,
          "plural-item",
          ["buttons", "forks", "spoons", "albums", "maps"],
          vocabLookup,
          (ko) => `그것들은 ${withJosa(ko, "이에요/예요")}.`
        );
        return [
          {
            id: "g5-what-are",
            shortLabelEn: "What are ___?",
            shortLabelKo: "복수 지시 질문",
            templateEn: "What are {slot}?",
            emptyKorean: "___ 무엇인가요?",
            options: [
              makeG5Option("these", vocabLookup, () => "이것들은 무엇인가요?"),
              makeG5Option("those", vocabLookup, () => "저것들은 무엇인가요?"),
            ],
          },
          {
            id: "g5-theyre-items",
            shortLabelEn: "They're ___.",
            shortLabelKo: "복수 사물 대답",
            templateEn: "They're {slot}.",
            emptyKorean: "그것들은 ___예요.",
            options: pluralOpts,
          },
        ];
      }

      const itemOpts = fromG5Kind(
        lesson,
        "possessive-item",
        ["bottle", "cap", "pen", "helmet", "phone", "sock"],
        vocabLookup,
        (ko) => `이 ${withJosa(ko, "은/는")} 누구의 것인가요?`
      );
      const ownerOpts = dedupeAndCap(
        ["Amy's", "Paul's", "Lena's", "Jay's", "mine"].map((en) =>
          makeG5Option(en, vocabLookup, (ko) => `${withJosa(ko, "이에요/예요")}.`)
        )
      );
      return [
        {
          id: "g5-whose",
          shortLabelEn: "Whose ___ is this?",
          shortLabelKo: "주인 묻기",
          templateEn: "Whose {slot} is this?",
          emptyKorean: "이 ___ 누구의 것인가요?",
          options: itemOpts,
        },
        {
          id: "g5-its-owner",
          shortLabelEn: "It's ___.",
          shortLabelKo: "주인 답하기",
          templateEn: "It's {slot}.",
          emptyKorean: "___예요.",
          options: ownerOpts,
        },
      ];
    }

    case "g5-p4": {
      const routineOpts = fromG5Kind(
        lesson,
        "routine-action",
        ["get up", "go to school", "go home", "have dinner", "go to bed"],
        vocabLookup,
        (_ko, en) => `몇 시에 ${G5_ROUTINE_KO[en] ?? _ko}요?`
      );
      const timeOpts = ["6:00", "7:00", "7:30", "8:00", "2:30"].map((t) =>
        makeG5Option(t, vocabLookup, (ko) => `저는 ${ko}에 일어나요.`)
      );
      const clockOpts = optionsFromWords(
        ["eight twenty", "10 o'clock", "seven thirty", "ten thirty"],
        vocabLookup,
        (ko) => `${ko}이에요.`
      );
      return [
        {
          id: "g5-what-time-do",
          shortLabelEn: "What time do you ___?",
          shortLabelKo: "일과 시각 묻기",
          templateEn: "What time do you {slot}?",
          emptyKorean: "몇 시에 ___하나요?",
          options: routineOpts,
        },
        {
          id: "g5-routine-at",
          shortLabelEn: "I get up at ___.",
          shortLabelKo: "일과 시각 답하기",
          templateEn: "I get up at {slot}.",
          emptyKorean: "저는 ___에 일어나요.",
          options: timeOpts,
        },
        {
          id: "its-clock",
          shortLabelEn: "What time is it? — It's ___.",
          shortLabelKo: "시각 말하기",
          templateEn: "It's {slot}.",
          emptyKorean: "지금은 ___이에요.",
          options: clockOpts,
        },
      ];
    }

    case "g5-p5": {
      // Explicit Mirae L12 variant: What season do you like?
      if (pub === "mirae" && lno === 12) {
        const seasonOpts = fromG5Kind(
          lesson,
          "season",
          ["spring", "summer", "fall", "winter"],
          vocabLookup,
          (ko) => `저는 ${withJosa(ko, "을/를")} 좋아해요.`
        );
        return [
          {
            id: "g5-like-season",
            shortLabelEn: "I like ___.",
            shortLabelKo: "좋아하는 계절",
            templateEn: "I like {slot}.",
            emptyKorean: "저는 ___ 좋아해요.",
            options: seasonOpts,
          },
        ];
      }

      const subjOpts = fromG5Kind(
        lesson,
        "subject",
        ["English", "Korean", "math", "science", "art", "music", "P.E."],
        vocabLookup,
        (ko) => `제가 가장 좋아하는 과목은 ${withJosa(ko, "이에요/예요")}.`
      );
      const reasonOpts = [
        "drawing pictures",
        "playing sports",
        "singing songs",
        "reading science books",
      ].map((en) =>
        makeG5Option(en, vocabLookup, (ko) => `저는 ${ko}를 좋아해요.`)
      );
      return [
        {
          id: "g5-fav-subject",
          shortLabelEn: "My favorite subject is ___.",
          shortLabelKo: "좋아하는 과목",
          templateEn: "My favorite subject is {slot}.",
          emptyKorean: "제가 가장 좋아하는 과목은 ___이에요.",
          options: subjOpts,
        },
        {
          id: "g5-like-doing",
          shortLabelEn: "I like ___.",
          shortLabelKo: "좋아하는 활동",
          templateEn: "I like {slot}.",
          emptyKorean: "저는 ___를 좋아해요.",
          options: reasonOpts,
        },
      ];
    }

    case "g5-p6": {
      const foodOpts = fromG5Kind(
        lesson,
        "food-item",
        ["curry", "steak", "spaghetti", "soup", "salad", "pizza"],
        vocabLookup,
        (ko) => `${withJosa(ko, "을/를")} 먹고 싶어요.`
      );
      const tasteOpts = fromG5Kind(
        lesson,
        "taste-adj",
        ["spicy", "salty", "sweet", "sour", "delicious"],
        vocabLookup,
        (_ko, en) => G5_TASTE_KO[en] ?? `${_ko}해요.`
      );
      const offerTpl =
        pub === "cheonjae-kim"
          ? "Do you want some {slot}?"
          : "Would you like some {slot}?";
      const offerCard: SubPatternPractice = {
        id: "g5-offer-some",
        shortLabelEn: offerTpl.replace("{slot}", "___"),
        shortLabelKo: "음식 권하기",
        templateEn: offerTpl,
        emptyKorean: "___ 좀 드실래요?",
        options: fromG5Kind(
          lesson,
          "food-item",
          ["soup", "spaghetti", "salad", "pizza"],
          vocabLookup,
          (ko) => `${ko} 좀 드실래요?`
        ),
      };
      const orderCard: SubPatternPractice = {
        id: "g5-id-like",
        shortLabelEn: "I'd like ___.",
        shortLabelKo: "음식 주문하기",
        templateEn: "I'd like {slot}.",
        emptyKorean: "___ 먹고 싶어요.",
        options: foodOpts,
      };
      const tasteCard: SubPatternPractice = {
        id: "g5-its-taste",
        shortLabelEn: "It's ___.",
        shortLabelKo: "맛 설명하기",
        templateEn: "It's {slot}.",
        emptyKorean: "맛이 ___.",
        options: tasteOpts,
      };

      if (pub === "cheonjae-kim" || pub === "visang") {
        return [offerCard, tasteCard, orderCard];
      }
      return [orderCard, offerCard, tasteCard];
    }

    case "g5-p7": {
      const planOpts = fromG5Kind(
        lesson,
        "future-plan",
        ["go camping", "go to the beach", "join a science camp", "join a ski camp", "visit my cousins"],
        vocabLookup,
        (_ko, en) => G5_FUTURE_KO[en] ?? `${_ko} 할 거예요.`
      );
      return [
        {
          id: "g5-ill-future",
          shortLabelEn: "I'll ___.",
          shortLabelKo: "미래 계획 말하기",
          templateEn: "I'll {slot}.",
          emptyKorean: "저는 ___할 거예요.",
          options: planOpts,
        },
        {
          id: "g5-i-will-future",
          shortLabelEn: "I will ___.",
          shortLabelKo: "줄이지 않은 미래 표현",
          templateEn: "I will {slot}.",
          emptyKorean: "저는 ___할 거예요.",
          options: planOpts,
        },
      ];
    }

    case "g5-p8": {
      const pastOpts = fromG5Kind(
        lesson,
        "past-action",
        ["went to the beach", "visited my grandpa", "swam in the sea", "rode in a boat", "went on a trip"],
        vocabLookup,
        (_ko, en) => G5_PAST_KO[en] ?? `${_ko}.`
      );
      const adjOpts = ["great", "fun", "good", "boring"].map((en) =>
        makeG5Option(en, vocabLookup, (ko) => `${ko}.`)
      );
      return [
        {
          id: "g5-past-did",
          shortLabelEn: "I ___.",
          shortLabelKo: "과거 경험 말하기",
          templateEn: "I {slot}.",
          emptyKorean: "저는 ___.",
          options: pastOpts,
        },
        {
          id: "g5-it-was",
          shortLabelEn: "It was ___.",
          shortLabelKo: "소감 말하기",
          templateEn: "It was {slot}.",
          emptyKorean: "___.",
          options: adjOpts,
        },
      ];
    }

    case "g5-p9": {
      const hairOpts = fromG5Kind(
        lesson,
        "appearance-hair",
        ["long curly hair", "short curly hair", "long straight hair", "short straight hair"],
        vocabLookup,
        (ko) => `그녀는 ${ko}를 가지고 있어요.`
      );
      const clothOpts = fromG5Kind(
        lesson,
        "clothing-item",
        ["a yellow skirt", "a red T-shirt", "a green T-shirt", "a yellow jacket"],
        vocabLookup,
        (ko) => `그는 ${withJosa(ko, "을/를")} 입고 있어요.`
      );
      return [
        {
          id: "g5-has-look",
          shortLabelEn: "She has ___.",
          shortLabelKo: "외모 묘사하기",
          templateEn: "She has {slot}.",
          emptyKorean: "그녀는 ___를 가지고 있어요.",
          options: hairOpts,
        },
        {
          id: "g5-wearing",
          shortLabelEn: "He's wearing ___.",
          shortLabelKo: "옷차림 말하기",
          templateEn: "He's wearing {slot}.",
          emptyKorean: "그는 ___ 입고 있어요.",
          options: clothOpts,
        },
      ];
    }

    case "g5-p10": {
      const shopOpts = fromG5Kind(
        lesson,
        "plural-shop-item",
        ["pants", "socks", "shoes", "gloves", "shorts"],
        vocabLookup,
        (ko) => `이 ${withJosa(ko, "은/는")} 얼마인가요?`
      );
      const wonOpts = [
        "two thousand",
        "ten thousand",
        "twenty thousand",
        "thirty thousand",
        "forty thousand",
      ].map((en) =>
        makeG5Option(en, vocabLookup, (ko) => `${ko}원이에요.`)
      );
      return [
        {
          id: "g5-how-much-are",
          shortLabelEn: "How much are these ___?",
          shortLabelKo: "복수 물건 가격 묻기",
          templateEn: "How much are these {slot}?",
          emptyKorean: "이 ___ 얼마인가요?",
          options: shopOpts,
        },
        {
          id: "g5-theyre-won",
          shortLabelEn: "They're ___ won.",
          shortLabelKo: "가격 답하기",
          templateEn: "They're {slot} won.",
          emptyKorean: "___원이에요.",
          options: wonOpts,
        },
      ];
    }

    case "g5-p11": {
      const roomItemOpts = fromG5Kind(
        lesson,
        "room-item",
        ["bed", "stove", "pot", "TV", "chair"],
        vocabLookup,
        (ko) => `${withJosa(ko, "이/가")} 있어요.`
      );
      const roomOpts = fromG5Kind(
        lesson,
        "room-name",
        ["bedroom", "living room", "kitchen", "bathroom", "garden"],
        vocabLookup,
        (ko) => `${ko}에 무엇이 있나요?`
      );
      return [
        {
          id: "g5-whats-in",
          shortLabelEn: "What's in the ___?",
          shortLabelKo: "방 안 물건 묻기",
          templateEn: "What's in the {slot}?",
          emptyKorean: "___에 무엇이 있나요?",
          options: roomOpts,
        },
        {
          id: "g5-there-is",
          shortLabelEn: "There is a ___.",
          shortLabelKo: "있는 물건 답하기",
          templateEn: "There is a {slot}.",
          emptyKorean: "___ 있어요.",
          options: roomItemOpts,
        },
      ];
    }

    case "g5-p12": {
      const placeOpts = fromG5Kind(
        lesson,
        "place",
        ["library", "bank", "hospital", "park", "restaurant", "museum"],
        vocabLookup,
        (ko) => `${withJosa(ko, "이/가")} 어디에 있나요?`
      );
      const nextOpts = fromG5Kind(
        lesson,
        "place",
        ["bank", "library", "park", "restaurant"],
        vocabLookup,
        (ko) => `${ko} 옆에 있어요.`
      );
      return [
        {
          id: "g5-where-is",
          shortLabelEn: "Where is the ___?",
          shortLabelKo: "길 묻기",
          templateEn: "Where is the {slot}?",
          emptyKorean: "___ 어디에 있나요?",
          options: placeOpts,
        },
        {
          id: "g5-next-to",
          shortLabelEn: "It's next to the ___.",
          shortLabelKo: "위치 안내하기",
          templateEn: "It's next to the {slot}.",
          emptyKorean: "___ 옆에 있어요.",
          options: nextOpts,
        },
      ];
    }

    case "g5-p13": {
      const isWantDo =
        (pub === "iscream" && lno === 12) ||
        (pub === "visang" && lno === 6) ||
        (pub === "ybm-choi" && lno === 12);
      const wishOpts = fromG5Kind(
        lesson,
        "wish-action",
        ["go hiking", "fly a drone", "water the flowers", "grow vegetables", "learn the guitar"],
        vocabLookup,
        (_ko, en) => G5_WISH_KO[en] ?? `저는 ${_ko}하고 싶어요.`
      );
      const jobOpts = fromG5Kind(
        lesson,
        "job",
        ["scientist", "cook", "doctor", "pilot", "farmer"],
        vocabLookup,
        (ko) => `저는 ${withJosa(ko, "이/가")} 되고 싶어요.`
      );
      const wantDoCard: SubPatternPractice = {
        id: "g5-want-do",
        shortLabelEn: "I want to ___.",
        shortLabelKo: "하고 싶은 일",
        templateEn: "I want to {slot}.",
        emptyKorean: "저는 ___하고 싶어요.",
        options: wishOpts,
      };
      const wantBeCard: SubPatternPractice = {
        id: "g5-want-be",
        shortLabelEn: "I want to be a ___.",
        shortLabelKo: "장래희망 말하기",
        templateEn: "I want to be a {slot}.",
        emptyKorean: "저는 ___ 되고 싶어요.",
        options: jobOpts,
      };
      return isWantDo ? [wantDoCard, wantBeCard] : [wantBeCard, wantDoCard];
    }

    case "g5-p14": {
      const invOpts = fromG5Kind(
        lesson,
        "invite-activity",
        ["go shopping", "go camping", "go hiking", "play soccer"],
        vocabLookup,
        (ko, en) => (en.startsWith("play ") ? `우리 ${ko} 하자.` : `우리 ${ko} 가자.`)
      );
      const freeCard: SubPatternPractice = {
        id: "g5-free-time",
        shortLabelEn: "I ___.",
        shortLabelKo: "자유시간 활동",
        templateEn: "I {slot}.",
        emptyKorean: "저는 ___해요.",
        options: ["ride a bike", "go hiking", "go camping"].map((en) =>
          makeG5Option(en, vocabLookup, (ko) => `저는 ${ko}.`)
        ),
      };
      const letsCard: SubPatternPractice = {
        id: "g5-lets-go",
        shortLabelEn: "Let's ___.",
        shortLabelKo: "함께 제안하기",
        templateEn: "Let's {slot}.",
        emptyKorean: "우리 ___하자.",
        options: invOpts,
      };
      return pub === "ybm-kim" ? [freeCard, letsCard] : [letsCard, freeCard];
    }

    case "g5-p15": {
      const sympOpts = fromG5Kind(
        lesson,
        "symptom",
        ["a cold", "a headache", "a fever", "a stomachache", "a toothache"],
        vocabLookup,
        (ko) => `저는 ${withJosa(ko, "이/가")} 있어요.`
      );
      return [
        {
          id: "g5-have-symptom",
          shortLabelEn: "I have ___.",
          shortLabelKo: "증상 말하기",
          templateEn: "I have {slot}.",
          emptyKorean: "저는 ___ 있어요.",
          options: sympOpts,
        },
      ];
    }

    default:
      return [];
  }
}

// ── Complete Korean Translation Map for Textbook Expressions (`교과서 표현`) ──
const EXACT_SENTENCE_KO: Record<string, string> = {
  "hello.": "안녕하세요.",
  "hello!": "안녕하세요!",
  "hi.": "안녕.",
  "hi!": "안녕!",
  "bye.": "잘 가.",
  "goodbye.": "안녕히 가세요.",
  "nice to meet you.": "만나서 반가워요.",
  "nice to meet you, too.": "저도 만나서 반가워요.",
  "thank you.": "고마워요.",
  "you're welcome.": "천만에요.",
  "sit down, please.": "앉아 주세요.",
  "sit down.": "앉으세요.",
  "stand up, please.": "일어서 주세요.",
  "don't run, please.": "뛰지 말아 주세요.",
  "don't run.": "뛰지 마세요.",
  "don't push, please!": "밀지 말아 주세요!",
  "don't push.": "밀지 마세요.",
  "don't sit here.": "여기에 앉지 마세요.",
  "don't touch, please.": "만지지 말아 주세요.",
  "line up, please.": "줄을 서 주세요.",
  "line up.": "줄 서세요.",
  "put on this helmet, please.": "이 헬멧을 써 주세요.",
  "put the can here.": "캔을 여기에 넣으세요.",
  "be careful!": "조심해요!",
  "be careful.": "조심하세요.",
  "watch out!": "조심해요!",
  "don't worry.": "걱정하지 마세요.",
  "excuse me.": "실례합니다.",
  "okay.": "좋아요.",
  "sure.": "물론이에요.",
  "sure, i can.": "물론 할 수 있어요.",
  "i'm sorry.": "미안해요.",
  "sorry.": "미안해요.",
  "sorry, i can't.": "미안하지만 안 돼요.",
  "sorry?": "다시 말씀해 주시겠어요?",
  "that's okay.": "괜찮아요.",
  "what's this?": "이것은 무엇인가요?",
  "what's that?": "저것은 무엇인가요?",
  "look!": "보세요!",
  "look.": "보세요.",
  "look at the flower.": "저 꽃을 보세요.",
  "what's your name?": "이름이 무엇인가요?",
  "yes, i do.": "네, 그래요.",
  "no, i don't.": "아니요, 그렇지 않아요.",
  "yes, it is.": "네, 맞아요.",
  "no, it isn't.": "아니요, 그렇지 않아요.",
  "yes, i am.": "네, 그래요.",
  "no, i'm not.": "아니요, 그렇지 않아요.",
  "yes, i can.": "네, 할 수 있어요.",
  "no, i can't.": "아니요, 할 수 없어요.",
  "i can't.": "나는 할 수 없어요.",
  "yes, please.": "네, 주세요.",
  "no, thanks.": "아니요, 괜찮아요.",
  "no thanks.": "아니요, 괜찮아요.",
  "happy birthday!": "생일 축하해요!",
  "what color is it?": "무슨 색깔인가요?",
  "that's right.": "맞아요.",
  "how's the weather?": "날씨가 어때요?",
  "help me, please.": "도와주세요.",
  "help yourself.": "마음껏 드세요.",
  "good!": "좋아요!",
  "great!": "멋져요!",
  "nice!": "좋네요!",
  "it's nice!": "멋지네요!",
  "well done!": "잘했어요!",
  "you can do it.": "넌 할 수 있어요.",
  "you can do it!": "넌 할 수 있어요!",
  "how about you?": "너는 어때요?",
  "me, too.": "나도 그래요.",
  "sounds good.": "좋은 생각이에요.",
  "that's too bad.": "저런, 안됐네요.",
  "i don't know.": "잘 모르겠어요.",
  "here you are.": "여기 있어요.",
  "let's go outside.": "밖에 나가요.",
  "let's play outside.": "밖에서 놀아요.",
  "put on your coat.": "코트를 입으세요.",
  "how old are you?": "몇 살인가요?",
  "how old is he?": "그는 몇 살인가요?",
  "how old is she?": "그녀는 몇 살인가요?",
  "how old is it?": "그것은 몇 살인가요?",
  "who is he?": "그는 누구인가요?",
  "who's he?": "그는 누구인가요?",
  "who is she?": "그녀는 누구인가요?",
  "who's she?": "그녀는 누구인가요?",
  "how are you?": "어떻게 지내나요?",
  "not bad.": "그럭저럭 지내요.",
  "not so good.": "별로 좋지 않아요.",
  "are you okay?": "괜찮나요?",
  "are you sure?": "확실한가요?",
  "can you help me?": "나를 도와줄 수 있나요?",
  "can i help you?": "도와드릴까요?",
  "what do you want?": "무엇을 원하나요?",
  "what time is it?": "몇 시인가요?",
  "what day is it today?": "오늘 무슨 요일인가요?",
  "what day is it?": "무슨 요일인가요?",
  "what do you do?": "무슨 일을 하시나요?",
  "what does he do?": "그는 무슨 일을 하나요?",
  "what does she do?": "그녀는 무슨 일을 하나요?",
  "what are you doing?": "무엇을 하고 있나요?",
  "what is he doing?": "그는 무엇을 하고 있나요?",
  "what is she doing?": "그녀는 무엇을 하고 있나요?",
  "what do you do on weekends?": "주말에 무엇을 하나요?",
  "how much is it?": "얼마인가요?",
  "i'll take it.": "이것으로 살게요.",
  "have a good day!": "좋은 하루 보내세요!",
  "see you.": "다음에 또 봐요.",
  "good morning.": "좋은 아침이에요.",
  "good afternoon.": "좋은 오후예요.",
  "good evening.": "좋은 저녁이에요.",
  "good night.": "안녕히 주무세요.",
  "they're big.": "그것들은 커요.",
  "mine is red.": "내 것은 빨간색이에요.",
  "i'm good.": "좋아요.",
  "i'm great.": "아주 좋아요.",
  "i'm fine.": "잘 지내요.",
  "i'm fine, thanks.": "고마워요, 잘 지내요.",
  "this is my friend.": "이 사람은 내 친구예요.",
  "yes, you can.": "네, 해도 돼요.",
  // ── Grade 5 Exact Textbook Expression Translations (all 9 publishers, 108 lessons) ──
  "can i borrow your pen?": "펜을 빌려도 될까요?",
  "can i drink some water?": "물을 좀 마셔도 될까요?",
  "can i sit here?": "여기에 앉아도 될까요?",
  "can i take a picture?": "사진을 찍어도 될까요?",
  "can i take pictures?": "사진을 찍어도 될까요?",
  "can i use your camera?": "카메라를 써도 될까요?",
  "can you see me?": "내가 보이나요?",
  "do you want some more?": "좀 더 드실래요?",
  "do you want some soup?": "수프 좀 드실래요?",
  "e-b-o-n-e-e.": "E-B-O-N-E-E.",
  "o-l-i-v-i-a.": "O-L-I-V-I-A.",
  "s-o-m-i-n.": "S-O-M-I-N.",
  "s-o-p-h-i-a.": "S-O-P-H-I-A.",
  "s-u-h-o.": "S-U-H-O.",
  "y-e-j-i.": "Y-E-J-I.",
  "get some sleep.": "푹 주무세요.",
  "go ahead.": "어서 하세요.",
  "please go ahead.": "어서 하세요.",
  "go straight and turn right.": "직진해서 오른쪽으로 도세요.",
  "go straight one block and turn left.": "한 블록 직진해서 왼쪽으로 도세요.",
  "go straight one block and turn right.": "한 블록 직진해서 오른쪽으로 도세요.",
  "go straight two blocks and turn left.": "두 블록 직진해서 왼쪽으로 도세요.",
  "go straight two blocks and turn right at the park.": "두 블록 직진해서 공원에서 오른쪽으로 도세요.",
  "go straight two blocks and turn right.": "두 블록 직진해서 오른쪽으로 도세요.",
  "have a good time!": "즐거운 시간 보내세요!",
  "have a good time.": "즐거운 시간 보내세요.",
  "he has blue eyes and short curly hair.": "그는 파란 눈과 짧은 곱슬머리예요.",
  "he has short curly hair.": "그는 짧은 곱슬머리예요.",
  "he has short straight hair.": "그는 짧은 생머리예요.",
  "he's wearing a green t-shirt.": "그는 초록 티셔츠를 입고 있어요.",
  "he's wearing a red t-shirt.": "그는 빨간 티셔츠를 입고 있어요.",
  "he's wearing a yellow jacket and white pants.": "그는 노란 재킷과 흰 바지를 입고 있어요.",
  "she has long curly hair.": "그녀는 긴 곱슬머리예요.",
  "she has short curly hair.": "그녀는 짧은 곱슬머리예요.",
  "she is wearing a yellow shirt and green pants.": "그녀는 노란 셔츠와 초록 바지를 입고 있어요.",
  "she's wearing a red t-shirt.": "그녀는 빨간 티셔츠를 입고 있어요.",
  "she's wearing a yellow t-shirt.": "그녀는 노란 티셔츠를 입고 있어요.",
  "she's wearing a yellow skirt.": "그녀는 노란 치마를 입고 있어요.",
  "how about at 4:00?": "4시에 어때요?",
  "how about at two twenty?": "2시 20분에 어때요?",
  "how about this tuesday?": "이번 주 화요일에 어때요?",
  "how do you spell your name?": "이름 철자가 어떻게 되나요?",
  "how much are the pants?": "그 바지는 얼마인가요?",
  "how much are these gloves?": "이 장갑은 얼마인가요?",
  "how much are these pants?": "이 바지는 얼마인가요?",
  "how much are these rain boots?": "이 장화는 얼마인가요?",
  "how much are these shoes?": "이 신발은 얼마인가요?",
  "how much are these socks?": "이 양말은 얼마인가요?",
  "how nice!": "정말 멋지네요!",
  "how was it?": "어땠나요?",
  "how was your summer?": "여름방학은 어땠나요?",
  "how was your vacation?": "방학은 어땠나요?",
  "how was your weekend?": "주말은 어땠나요?",
  "how's it going?": "어떻게 지내나요?",
  "i can't wait.": "정말 기대돼요!",
  "i get up at 6:00.": "6시에 일어나요.",
  "i get up at 7.": "7시에 일어나요.",
  "i get up at 7:30.": "7시 30분에 일어나요.",
  "i get up at 8.": "8시에 일어나요.",
  "i get up at six.": "6시에 일어나요.",
  "i go home at 2:30.": "2시 30분에 집에 가요.",
  "i have a cold.": "감기에 걸렸어요.",
  "i have a headache.": "머리가 아파요.",
  "i have no idea.": "전혀 모르겠어요.",
  "i like doing science projects.": "과학 프로젝트 하는 것을 좋아해요.",
  "i like drawing pictures.": "그림 그리는 것을 좋아해요.",
  "i like fall.": "가을을 좋아해요.",
  "i like playing sports.": "운동하는 것을 좋아해요.",
  "i like reading science books.": "과학 책 읽는 것을 좋아해요.",
  "i like singing songs.": "노래 부르는 것을 좋아해요.",
  "i like summer because i can swim in the sea.": "바다에서 수영할 수 있어서 여름을 좋아해요.",
  "i like to do math problems.": "수학 문제 푸는 것을 좋아해요.",
  "i like to look at the stars.": "별 보는 것을 좋아해요.",
  "i like to play sports.": "운동하는 것을 좋아해요.",
  "i ride a bike.": "자전거를 타요.",
  "i rode in a boat.": "보트를 탔어요.",
  "i see.": "알겠어요.",
  "i swam at the beach.": "해변에서 수영했어요.",
  "i swam in the sea.": "바다에서 수영했어요.",
  "i visited my cousin in australia.": "호주에 있는 사촌을 방문했어요.",
  "i visited my grandpa.": "할아버지 댁을 방문했어요.",
  "i walk my dog at 4:20.": "4시 20분에 강아지를 산책시켜요.",
  "i want a medium.": "중간 사이즈를 원해요.",
  "i want red, please.": "빨간색으로 주세요.",
  "i want to be a cook.": "요리사가 되고 싶어요.",
  "i want to be a farmer.": "농부가 되고 싶어요.",
  "i want to be a robot engineer.": "로봇 엔지니어가 되고 싶어요.",
  "i want to be a scientist.": "과학자가 되고 싶어요.",
  "i want to fly a drone.": "드론을 날리고 싶어요.",
  "i want to go hiking.": "등산하러 가고 싶어요.",
  "i want to grow vegetables.": "채소를 기르고 싶어요.",
  "i want to make cool robots.": "멋진 로봇을 만들고 싶어요.",
  "i want to make food.": "음식을 만들고 싶어요.",
  "i want to water the flowers.": "꽃에 물을 주고 싶어요.",
  "i went on a trip.": "여행을 갔어요.",
  "i went to jeju-do.": "제주도에 갔어요.",
  "i went to the beach.": "해변에 갔어요.",
  "i will go to a science camp.": "과학 캠프에 갈 거예요.",
  "i will join a ski camp.": "스키 캠프에 참여할 거예요.",
  "i will take a robot class.": "로봇 수업을 들을 거예요.",
  "i'd like a chicken sandwich.": "치킨 샌드위치를 먹고 싶어요.",
  "i'd like a fruit salad.": "과일 샐러드를 먹고 싶어요.",
  "i'd like a steak.": "스테이크를 먹고 싶어요.",
  "i'd like curry.": "카레를 먹고 싶어요.",
  "i'll go camping.": "캠핑을 갈 거예요.",
  "i'll go to the beach.": "해변에 갈 거예요.",
  "i'll join a science camp.": "과학 캠프에 참여할 거예요.",
  "i'll join a ski camp.": "스키 캠프에 참여할 거예요.",
  "i'll learn taekwondo.": "태권도를 배울 거예요.",
  "i'll visit my cousins.": "사촌들을 방문할 거예요.",
  "i'm from australia.": "호주에서 왔어요.",
  "i'm from brazil.": "브라질에서 왔어요.",
  "i'm from canada.": "캐나다에서 왔어요.",
  "i'm from egypt.": "이집트에서 왔어요.",
  "i'm from france.": "프랑스에서 왔어요.",
  "i'm from kenya.": "케냐에서 왔어요.",
  "i'm from korea.": "한국에서 왔어요.",
  "i'm good at drawing pictures.": "그림을 잘 그려요.",
  "is this your bottle?": "이것은 네 물병이니?",
  "it has a yellow star.": "노란 별이 그려져 있어요.",
  "it has pink hearts.": "분홍 하트가 그려져 있어요.",
  "it was fun.": "재미있었어요.",
  "it was good.": "좋았어요.",
  "it was great.": "정말 좋았어요.",
  "it's amber's.": "앰버의 것이에요.",
  "it's amy's.": "에이미의 것이에요.",
  "it's ella's.": "엘라의 것이에요.",
  "it's eric's.": "에릭의 것이에요.",
  "it's inho's.": "인호의 것이에요.",
  "it's jay's.": "제이의 것이에요.",
  "it's lena's.": "레나의 것이에요.",
  "it's paul's.": "폴의 것이에요.",
  "it's rani's.": "라니의 것이에요.",
  "it's mine.": "제 것이에요.",
  "it's next to the bank.": "은행 옆에 있어요.",
  "it's next to the library.": "도서관 옆에 있어요.",
  "it's next to the restaurant.": "식당 옆에 있어요.",
  "it's on your left.": "왼쪽에 있어요.",
  "it's on your right.": "오른쪽에 있어요.",
  "it's salty.": "짜요.",
  "it's spicy.": "매워요.",
  "it's sweet.": "달아요.",
  "let's go camping this weekend.": "이번 주말에 캠핑 가자.",
  "let's go camping.": "캠핑 가자.",
  "let's go hiking.": "등산 가자.",
  "let's go shopping.": "쇼핑하러 가자.",
  "may i come in?": "들어가도 될까요?",
  "may i help you?": "도와드릴까요?",
  "may i take your order?": "주문하시겠어요?",
  "my favorite subject is p.e.": "제가 가장 좋아하는 과목은 체육이에요.",
  "my favorite subject is art.": "제가 가장 좋아하는 과목은 미술이에요.",
  "my favorite subject is math.": "제가 가장 좋아하는 과목은 수학이에요.",
  "my favorite subject is music.": "제가 가장 좋아하는 과목은 음악이에요.",
  "my favorite subject is science.": "제가 가장 좋아하는 과목은 과학이에요.",
  "no problem.": "문제없어요.",
  "no, it's huy's helmet.": "아니요, 휴이의 헬멧이에요.",
  "no, it's uju's textbook.": "아니요, 우주의 교과서예요.",
  "no, it's mine.": "아니요, 제 거예요.",
  "no, it's not mine.": "아니요, 제 것이 아니에요.",
  "no, you can't.": "아니요, 안 돼요.",
  "please try some soup.": "수프 좀 드셔 보세요.",
  "really?": "정말요?",
  "same here.": "저도 같아요.",
  "small, please.": "작은 사이즈로 주세요.",
  "sorry, but i'm busy.": "미안하지만 바빠요.",
  "sorry, you can't.": "미안하지만 안 돼요.",
  "sounds great.": "정말 좋네요.",
  "sure, you can.": "물론 해도 돼요.",
  "take this medicine and get some rest.": "이 약을 먹고 좀 쉬세요.",
  "thanks a lot.": "정말 고마워요.",
  "that sounds fun.": "재미있겠네요.",
  "that sounds good.": "좋을 것 같아요.",
  "that sounds great.": "정말 좋겠네요.",
  "that's very early!": "정말 일찍이네요!",
  "that's very early.": "정말 일찍이네요.",
  "there are flowers in the garden.": "정원에 꽃들이 있어요.",
  "there are two chairs.": "의자가 두 개 있어요.",
  "there is a tv in the living room.": "거실에 TV가 있어요.",
  "there is a bed in the bedroom.": "침실에 침대가 있어요.",
  "there is a bookshelf.": "책장이 있어요.",
  "there is a pot in the kitchen.": "부엌에 냄비가 있어요.",
  "there is a stove.": "가스레인지가 있어요.",
  "they're 10,000 won.": "10,000원이에요.",
  "they're 2,000 won.": "2,000원이에요.",
  "they're 30,000 won.": "30,000원이에요.",
  "they're buttons.": "단추들이에요.",
  "they're cheap.": "값이 싸요.",
  "they're forty thousand won.": "40,000원이에요.",
  "they're thirty-seven dollars.": "37달러예요.",
  "they're twenty thousand won.": "20,000원이에요.",
  "this is the kitchen.": "여기가 부엌이에요.",
  "very well.": "아주 잘 지내요.",
  "what a busy day!": "정말 바쁜 하루네요!",
  "what a nice house!": "정말 멋진 집이네요!",
  "what are these?": "이것들은 무엇인가요?",
  "what are those?": "저것들은 무엇인가요?",
  "what color do you want?": "어떤 색을 원하시나요?",
  "what did you do during the summer?": "여름 동안 무엇을 했나요?",
  "what did you do during the vacation?": "방학 동안 무엇을 했나요?",
  "what did you do last summer?": "지난 여름에 무엇을 했나요?",
  "what did you do this summer?": "이번 여름에 무엇을 했나요?",
  "what do you do in your free time?": "자유 시간에 무엇을 하나요?",
  "what do you want to be?": "무엇이 되고 싶나요?",
  "what do you want to do?": "무엇을 하고 싶나요?",
  "what does he look like?": "그는 어떻게 생겼나요?",
  "what does she look like?": "그녀는 어떻게 생겼나요?",
  "what is he wearing?": "그는 무엇을 입고 있나요?",
  "what is she wearing?": "그녀는 무엇을 입고 있나요?",
  "what is your favorite subject?": "가장 좋아하는 과목이 무엇인가요?",
  "what season do you like?": "어떤 계절을 좋아하나요?",
  "what size do you want?": "어떤 사이즈를 원하시나요?",
  "what time do you get up?": "몇 시에 일어나나요?",
  "what time do you go home?": "몇 시에 집에 가나요?",
  "what time do you walk your dog?": "몇 시에 강아지를 산책시키나요?",
  "what will you do this summer?": "이번 여름에 무엇을 할 건가요?",
  "what will you do this winter?": "이번 겨울에 무엇을 할 건가요?",
  "what would you like?": "무엇을 드시겠어요?",
  "what's in the bedroom?": "침실에 무엇이 있나요?",
  "what's in the kitchen?": "부엌에 무엇이 있나요?",
  "what's in the living room?": "거실에 무엇이 있나요?",
  "what's wrong?": "어디가 불편한가요?",
  "what's your favorite subject?": "가장 좋아하는 과목이 무엇인가요?",
  "where are you from?": "어느 나라에서 왔나요?",
  "where is the fun park?": "펀 파크가 어디에 있나요?",
  "where is the baseball park?": "야구장이 어디에 있나요?",
  "where is the bookstore?": "서점이 어디에 있나요?",
  "where is the ice cream shop?": "아이스크림 가게가 어디에 있나요?",
  "where is the library?": "도서관이 어디에 있나요?",
  "where is the park?": "공원이 어디에 있나요?",
  "where is the restaurant?": "식당이 어디에 있나요?",
  "whose bottle is this?": "이 물병은 누구의 것인가요?",
  "whose cap is this?": "이 모자는 누구의 것인가요?",
  "whose helmet is this?": "이 헬멧은 누구의 것인가요?",
  "whose pen is that?": "저 펜은 누구의 것인가요?",
  "whose pen is this?": "이 펜은 누구의 것인가요?",
  "whose phone is this?": "이 휴대폰은 누구의 것인가요?",
  "whose sock is this?": "이 양말은 누구의 것인가요?",
  "would you like some spaghetti?": "스파게티 좀 드실래요?",
  "yes, it's mine.": "네, 제 거예요.",
  "you can't touch this.": "이것은 만지면 안 돼요.",
  // Grade 6 common expressions
  "what grade are you in?": "몇 학년인가요?",
  "i'm in the sixth grade.": "저는 6학년이에요.",
  "where is your classroom?": "교실이 어디에 있나요?",
  "where's the english classroom?": "영어 교실이 어디에 있나요?",
  "it's on the first floor.": "1층에 있어요.",
  "it's on the second floor.": "2층에 있어요.",
  "it's on the third floor.": "3층에 있어요.",
  "it's on the fourth floor.": "4층에 있어요.",
  "it's on the sixth floor.": "6층에 있어요.",
  "when is your birthday?": "생일이 언제인가요?",
  "when is the field trip?": "현장체험학습이 언제인가요?",
  "when is the dance festival?": "댄스 축제가 언제인가요?",
  "when is the book festival?": "책 축제가 언제인가요?",
  "when is the school festival?": "학교 축제가 언제인가요?",
  "when is earth day?": "지구의 날이 언제인가요?",
  "i can't wait!": "정말 기대돼요!",
  "why are you happy?": "왜 기쁜가요?",
  "why are you so happy?": "왜 그렇게 기쁜가요?",
  "why are you sad?": "왜 슬픈가요?",
  "good job!": "잘했어요!",
  "good for you.": "잘하고 있어요.",
  "good for you!": "잘하고 있어요!",
  "congratulations!": "축하해요!",
  "let me see.": "어디 보자.",
  "that's not right.": "그건 맞지 않아요.",
  "that's a good idea.": "좋은 생각이에요.",
  "that's a good plan.": "좋은 계획이에요.",
  "that's a nice plan.": "멋진 계획이에요.",
  "that's great!": "정말 잘됐네요!",
  "i think so, too.": "저도 그렇게 생각해요.",
  "i don't think so.": "저는 그렇게 생각하지 않아요.",
  "what do you think?": "어떻게 생각하나요?",
  "i think it's boring.": "지루한 것 같아요.",
  "i think it's difficult.": "어려운 것 같아요.",
  "i think it's easy.": "쉬운 것 같아요.",
  "i think it's fun.": "재미있는 것 같아요.",
  "i think it looks bright.": "밝아 보이는 것 같아요.",
  "we should save energy.": "우리는 에너지를 아껴야 해요.",
  "we should save water.": "우리는 물을 아껴야 해요.",
  "we should save the earth.": "우리는 지구를 지켜야 해요.",
  "we should save the world.": "우리는 세상을 지켜야 해요.",
  "we should recycle things.": "우리는 물건을 재활용해야 해요.",
  "don't forget to use a cup.": "컵을 사용하는 걸 잊지 마세요.",
  "don't forget to recycle cans and bottles.": "캔과 병을 재활용하는 걸 잊지 마세요.",
  "how about planting trees?": "나무를 심는 게 어때요?",
  "how about picking up trash?": "쓰레기를 줍는 게 어때요?",
  "how about turning off the water?": "물을 잠그는 게 어때요?",
  "how about using the stairs?": "계단을 이용하는 게 어때요?",
  "how often do you exercise?": "얼마나 자주 운동하나요?",
  "how often do you work out?": "얼마나 자주 운동하나요?",
  "how often do you eat vegetables?": "얼마나 자주 채소를 먹나요?",
  "how often do you eat fast food?": "얼마나 자주 패스트푸드를 먹나요?",
  "how often do you wash your hands?": "얼마나 자주 손을 씻나요?",
  "how often do you brush your teeth?": "얼마나 자주 이를 닦나요?",
  "once a day.": "하루에 한 번요.",
  "twice a week.": "일주일에 두 번요.",
  "three times a day.": "하루에 세 번요.",
  "three times a week.": "일주일에 세 번요.",
  "four times a week.": "일주일에 네 번요.",
  "what are you going to do this weekend?": "이번 주말에 무엇을 할 건가요?",
  "what are you going to do this afternoon?": "오늘 오후에 무엇을 할 건가요?",
  "what are you going to do after school?": "방과 후에 무엇을 할 건가요?",
  "what are you going to do tomorrow?": "내일 무엇을 할 건가요?",
  "i'm going to stay home.": "집에 머무를 거예요.",
  "i'm going to meet my friends.": "친구들을 만날 거예요.",
  "i'm going to bake cookies.": "쿠키를 구울 거예요.",
  "i'm going to go swimming.": "수영하러 갈 거예요.",
  "i'm going to go camping.": "캠핑 갈 거예요.",
  "i'm going to play soccer.": "축구를 할 거예요.",
  "i'm going to go to the library.": "도서관에 갈 거예요.",
  "i'm going to visit a new middle school.": "새 중학교를 방문할 거예요.",
  "i have a fever.": "열이 나요.",
  "i have a runny nose.": "콧물이 나요.",
  "i have a stomachache.": "배가 아파요.",
  "i have a toothache.": "이가 아파요.",
  "get some rest.": "좀 쉬세요.",
  "take some medicine and get some rest.": "약을 먹고 좀 쉬세요.",
  "you should take some medicine.": "약을 좀 먹어야 해요.",
  "take this with warm water.": "따뜻한 물과 함께 드세요.",
  "who painted the picture?": "누가 이 그림을 그렸나요?",
  "who drew this painting?": "누가 이 그림을 그렸나요?",
  "who made this ship?": "누가 이 배를 만들었나요?",
  "van gogh did.": "반 고흐가 그렸어요.",
  "van gogh painted it.": "반 고흐가 그것을 그렸어요.",
  "sin saimdang did.": "신사임당이 그렸어요.",
  "yi sunsin did.": "이순신 장군님이 만드셨어요.",
  "did you paint the wall?": "벽에 색칠을 했니?",
  "yes, i did.": "네, 했어요.",
  "no, i didn't.": "아니요, 안 했어요.",
  "how was your trip?": "여행은 어땠나요?",
  "it was great. i went to a museum.": "멋졌어요. 박물관에 갔어요.",
  "what would you like to have?": "무엇을 드시겠어요?",
  "i feel the same.": "저도 같은 기분이에요.",
  "thanks for helping me.": "도와줘서 고마워요.",
  "i'm taller than you.": "내가 너보다 키가 더 커요.",
  "i'm faster than you.": "내가 너보다 더 빨라요.",
  "it's taller than the tree.": "나무보다 더 커요.",
  "how fast!": "정말 빠르네요!",
  "they are ten thousand won.": "만 원이에요.",
};

function lookupKoTerm(term: string): string {
  const clean = term.trim().toLowerCase().replace(/^(an?|the)\s+/i, "");
  if (WORD_META_KO[clean]) return WORD_META_KO[clean].korean;
  const base = baseFromDisplay(clean);
  if (WORD_META_KO[base]) return WORD_META_KO[base].korean;
  return clean;
}

/**
 * Translates any Grade 3 or Grade 4 textbook expression into natural Korean.
 */
export function translateTextbookExpression(english: string): string {
  const trimmed = english.trim();
  const key = trimmed.toLowerCase();
  if (EXACT_SENTENCE_KO[key]) return EXACT_SENTENCE_KO[key];

  // My name is X. / I'm [Name].
  let m = trimmed.match(/^(?:My name is|I'm)\s+([A-Z][a-z]+)[.!]*$/);
  if (m) {
    const ko = lookupKoTerm(m[1]);
    return trimmed.startsWith("My name")
      ? `제 이름은 ${withJosa(ko, "이에요/예요")}.`
      : `안녕, 나는 ${withJosa(ko, "이야/야")}.`;
  }

  // This is my friend, [Name].
  m = trimmed.match(/^This is my friend,\s+([A-Z][a-z]+)\.$/);
  if (m) {
    const ko = lookupKoTerm(m[1]);
    return `이 사람은 내 친구 ${withJosa(ko, "이야/야")}.`;
  }

  // This is my [person].
  m = trimmed.match(/^This is my ([a-z]+)\.$/i);
  if (m) {
    return `이분은 우리 ${withJosa(lookupKoTerm(m[1]), "이에요/예요")}.`;
  }

  // He's my [family]. / She's my [family].
  m = trimmed.match(/^(He's|She's) my ([a-z]+)\.$/i);
  if (m) {
    const subj = m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
    return `${subj} 우리 ${withJosa(lookupKoTerm(m[2]), "이에요/예요")}.`;
  }

  // Do you like [item]?
  m = trimmed.match(/^Do you like (.+)\?$/i);
  if (m) {
    return `${withJosa(lookupKoTerm(m[1]), "을/를")} 좋아하나요?`;
  }

  // I like [item]. / I don't like [item].
  m = trimmed.match(/^I (don't )?like (.+)\.$/i);
  if (m) {
    const ko = lookupKoTerm(m[2]);
    return m[1]
      ? `나는 ${withJosa(ko, "을/를")} 좋아하지 않아요.`
      : `나는 ${withJosa(ko, "을/를")} 좋아해요.`;
  }

  // Do you have [item]?
  m = trimmed.match(/^Do you have (.+)\?$/i);
  if (m) {
    return `${withJosa(lookupKoTerm(m[1]), "이/가")} 있나요?`;
  }

  // I have [item]. / I don't have [item].
  m = trimmed.match(/^I (don't )?have (.+)\.$/i);
  if (m) {
    const ko = lookupKoTerm(m[2]);
    return m[1]
      ? `나는 ${withJosa(ko, "이/가")} 없어요.`
      : `나는 ${withJosa(ko, "이/가")} 있어요.`;
  }

  // How many [items]?
  m = trimmed.match(/^How many (.+)\?$/i);
  if (m) {
    const base = baseFromDisplay(m[1]);
    const counter = ANIMAL_NOUNS.has(base) ? "마리" : "개";
    return `${withJosa(lookupKoTerm(m[1]), "이/가")} 몇 ${counter} 있나요?`;
  }

  // Two/Three/Four/Five [items].
  m = trimmed.match(/^(Two|Three|Four|Five) ([a-z]+)\.$/i);
  if (m) {
    const numKey = m[1].toLowerCase();
    const base = baseFromDisplay(m[2]);
    const counter = ANIMAL_NOUNS.has(base) ? "마리" : "개";
    return `${lookupKoTerm(m[2])} ${NUMBER_NATIVE_COUNT[numKey] ?? numKey} ${counter}.`;
  }

  // Is it [thing]?
  m = trimmed.match(/^Is it (.+)\?$/i);
  if (m) {
    return `그것은 ${lookupKoTerm(m[1])}인가요?`;
  }

  // It's [weather/color/size/clock/day/thing/price].
  m = trimmed.match(/^It's (.+)[.!]*$/i);
  if (m) {
    const rawRest = m[1].replace(/[.!]$/, "").trim();
    const lowerRest = rawRest.toLowerCase();
    if (WEATHER_STATEMENT_KO[lowerRest]) return WEATHER_STATEMENT_KO[lowerRest];
    if (TRAIT_STATEMENT_KO[lowerRest]) {
      return `${TRAIT_STATEMENT_KO[lowerRest]}${trimmed.endsWith("!") ? "!" : "."}`;
    }
    if (lowerRest.endsWith(" won")) {
      const numPart = lowerRest.replace(/\s+won$/, "");
      return `${lookupKoTerm(numPart)}원이에요.`;
    }
    if (lowerRest.startsWith("time for ")) {
      const act = lowerRest.replace(/^time for /, "");
      return TIME_FOR_FULL_KO[act] ?? `${lookupKoTerm(act)} 시간이에요.`;
    }
    // Prepositional location: It's on/in/under the ...
    const locMatch = lowerRest.match(/^(in|on|under|over) the (.+)$/);
    if (locMatch) {
      return `${lookupKoTerm(locMatch[2])} ${lookupKoTerm(locMatch[1])}에 있어요.`;
    }
    // Days
    if (["monday","tuesday","wednesday","thursday","friday","saturday","sunday"].includes(lowerRest)) {
      return `${lookupKoTerm(lowerRest)}이에요.`;
    }
    return `${withJosa(lookupKoTerm(rawRest), "이에요/예요")}${trimmed.endsWith("!") ? "!" : "."}`;
  }

  // Can you [action]? / I can('t) [action].
  m = trimmed.match(/^Can you ([a-z]+)\?$/i);
  if (m) {
    return `${ACTION_VERB_STEM_KO[m[1].toLowerCase()] ?? "할"} 수 있나요?`;
  }
  m = trimmed.match(/^I (can't|can) ([a-z]+)\.$/i);
  if (m) {
    const stem = ACTION_VERB_STEM_KO[m[2].toLowerCase()] ?? "할";
    return m[1].toLowerCase() === "can" ? `나는 ${stem} 수 있어요.` : `나는 ${stem} 수 없어요.`;
  }

  // Are you [feeling]? / I'm [feeling].
  m = trimmed.match(/^Are you ([a-z]+)\?$/i);
  if (m) {
    return FEELING_QUESTION_KO[m[1].toLowerCase()] ?? "그렇나요?";
  }

  // I'm / He's / She's / It's X years old.
  m = trimmed.match(/^(I'm|He's|She's|It's) ([a-z]+) years old\.$/i);
  if (m) {
    const subjMap: Record<string, string> = {
      "i'm": "나는",
      "he's": "그는",
      "she's": "그녀는",
      "it's": "그것은",
    };
    const subj = subjMap[m[1].toLowerCase()] ?? "나는";
    return `${subj} ${lookupKoTerm(m[2])}살이에요.`;
  }

  // He's / She's [tall/cute].
  m = trimmed.match(/^(He's|She's) ([a-z]+)\.$/i);
  if (m && TRAIT_STATEMENT_KO[m[2].toLowerCase()]) {
    const subj = m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
    return `${subj} ${TRAIT_STATEMENT_KO[m[2].toLowerCase()]}.`;
  }

  // I'm / He's / She's a [job].
  m = trimmed.match(/^(I'm|He's|She's) a ([a-z]+)\.$/i);
  if (m) {
    const subj = m[1].toLowerCase() === "i'm" ? "저는" : m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
    return `${subj} ${withJosa(lookupKoTerm(m[2]), "이에요/예요")}.`;
  }

  // I'm / He's / She's [doing -ing].
  m = trimmed.match(/^(I'm|He's|She's) (.+)\.$/i);
  if (m) {
    const lowerRest = m[2].toLowerCase();
    if (FEELING_STATEMENT_KO[lowerRest]) return FEELING_STATEMENT_KO[lowerRest];
    if (ING_CLAUSE_KO[lowerRest]) {
      const subj = m[1].toLowerCase() === "i'm" ? "저는" : m[1].toLowerCase() === "he's" ? "그는" : "그녀는";
      return `${subj} ${ING_CLAUSE_KO[lowerRest]}.`;
    }
  }

  // Do you want some X? / I want (some) X. / I want this X.
  m = trimmed.match(/^Do you want some ([a-z]+)\?$/i);
  if (m) {
    const k = m[1].toLowerCase();
    return DRINK_NOUNS.has(k)
      ? `${lookupKoTerm(k)} 좀 마실래요?`
      : `${lookupKoTerm(k)} 좀 먹을래요?`;
  }
  m = trimmed.match(/^I want (some |this )?(.+)\.$/i);
  if (m) {
    const ko = lookupKoTerm(m[2]);
    if (m[1]?.trim().toLowerCase() === "this") {
      return `이 ${withJosa(ko, "을/를")} 사고 싶어요.`;
    }
    return `나는 ${withJosa(ko, "을/를")} 먹고 싶어요.`;
  }

  // Where is/Where's my X?
  m = trimmed.match(/^Where(?:'s| is) my ([a-z]+)\?$/i);
  if (m) {
    return `내 ${withJosa(lookupKoTerm(m[1]), "이/가")} 어디에 있나요?`;
  }

  // Is this your X?
  m = trimmed.match(/^Is this your ([a-z]+)\?$/i);
  if (m) {
    return `이것은 네 ${lookupKoTerm(m[1])}이니?`;
  }

  // My [item] is [color/adj].
  m = trimmed.match(/^My ([a-z]+) is ([a-z]+)\.$/i);
  if (m) {
    const itemKo = lookupKoTerm(m[1]);
    const valLower = m[2].toLowerCase();
    if (TRAIT_STATEMENT_KO[valLower]) {
      return `내 ${withJosa(itemKo, "은/는")} ${TRAIT_STATEMENT_KO[valLower]}.`;
    }
    return `내 ${withJosa(itemKo, "은/는")} ${withJosa(lookupKoTerm(valLower), "이에요/예요")}.`;
  }

  // How much is this X?
  m = trimmed.match(/^How much is this (.+)\?$/i);
  if (m) {
    return `이 ${withJosa(lookupKoTerm(m[1]), "은/는")} 얼마인가요?`;
  }

  // Let's play [sport].
  m = trimmed.match(/^Let's play ([a-z]+)\.$/i);
  if (m) {
    const s = m[1].toLowerCase();
    return s === "badminton" || s === "tennis"
      ? `${lookupKoTerm(s)} 치자.`
      : `${lookupKoTerm(s)} 하자.`;
  }

  // I have (a) [sub] class (today).
  m = trimmed.match(/^I have (?:a )?([a-z]+) class( today)?\.$/i);
  if (m) {
    const subjKo =
      m[1].toLowerCase() === "dance" ? "댄스" : lookupKoTerm(m[1]);
    return m[2]
      ? `오늘 ${subjKo} 수업이 있어요.`
      : `${subjKo} 수업이 있어요.`;
  }

  // I [weekend routine].
  m = trimmed.match(/^I (ride my bike|play the piano|walk my dog|watch movies)\.$/i);
  if (m) {
    return `${ROUTINE_CLAUSE_KO[m[1].toLowerCase()]}.`;
  }

  return "";
}
