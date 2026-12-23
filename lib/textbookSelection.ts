import type { Grade, PublisherId, VocabWord } from "@/lib/types";
import { GRADE3_PUBLISHERS, GRADE5_PUBLISHERS, vocabularyData } from "@/lib/data";
import { getPublisherLessons } from "@/data/grade3Textbooks";
import { getGrade4PublisherLessons } from "@/data/grade4Textbooks";
import { getGrade5PublisherLessons } from "@/data/grade5Textbooks";
import { getGrade6PublisherLessons } from "@/data/grade6Textbooks";

export const TEXTBOOK_SELECTION_STORAGE_KEY = "modu-grade-textbook-selection";
export const LEGACY_PUBLISHER_STORAGE_KEY = "modu-textbook-publisher";

export interface StoredTextbookSelection {
  grade: "3" | "4" | "5" | "6";
  publisher: PublisherId | "all";
}

export interface PublisherPickerCard {
  id: PublisherId;
  labelKo: string;
  nameEn: string;
  badgeText: string;
  accentBg: string;
  accentText: string;
  cardBorder: string;
  cardHover: string;
  cardActive: string;
}

const VALID_GRADES = new Set(["3", "4", "5", "6"]);

const BASE_PUBLISHER_STYLES: Record<
  PublisherId,
  Omit<PublisherPickerCard, "id" | "labelKo" | "nameEn" | "badgeText">
> = {
  donga: {
    accentBg: "bg-sky-500",
    accentText: "text-sky-800",
    cardBorder: "border-sky-200/90",
    cardHover: "hover:border-sky-400 hover:bg-sky-50/70",
    cardActive: "border-sky-500 bg-sky-50 ring-2 ring-sky-300/80 shadow-sm",
  },
  mirae: {
    accentBg: "bg-emerald-500",
    accentText: "text-emerald-800",
    cardBorder: "border-emerald-200/90",
    cardHover: "hover:border-emerald-400 hover:bg-emerald-50/70",
    cardActive: "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-300/80 shadow-sm",
  },
  "cheonjae-ham": {
    accentBg: "bg-amber-500",
    accentText: "text-amber-800",
    cardBorder: "border-amber-200/90",
    cardHover: "hover:border-amber-400 hover:bg-amber-50/70",
    cardActive: "border-amber-500 bg-amber-50 ring-2 ring-amber-300/80 shadow-sm",
  },
  "cheonjae-lee": {
    accentBg: "bg-orange-500",
    accentText: "text-orange-800",
    cardBorder: "border-orange-200/90",
    cardHover: "hover:border-orange-400 hover:bg-orange-50/70",
    cardActive: "border-orange-500 bg-orange-50 ring-2 ring-orange-300/80 shadow-sm",
  },
  "cheonjae-kim": {
    accentBg: "bg-rose-500",
    accentText: "text-rose-800",
    cardBorder: "border-rose-200/90",
    cardHover: "hover:border-rose-400 hover:bg-rose-50/70",
    cardActive: "border-rose-500 bg-rose-50 ring-2 ring-rose-300/80 shadow-sm",
  },
  iscream: {
    accentBg: "bg-violet-500",
    accentText: "text-violet-800",
    cardBorder: "border-violet-200/90",
    cardHover: "hover:border-violet-400 hover:bg-violet-50/70",
    cardActive: "border-violet-500 bg-violet-50 ring-2 ring-violet-300/80 shadow-sm",
  },
  visang: {
    accentBg: "bg-cyan-500",
    accentText: "text-cyan-800",
    cardBorder: "border-cyan-200/90",
    cardHover: "hover:border-cyan-400 hover:bg-cyan-50/70",
    cardActive: "border-cyan-500 bg-cyan-50 ring-2 ring-cyan-300/80 shadow-sm",
  },
  "ybm-kim": {
    accentBg: "bg-teal-500",
    accentText: "text-teal-800",
    cardBorder: "border-teal-200/90",
    cardHover: "hover:border-teal-400 hover:bg-teal-50/70",
    cardActive: "border-teal-500 bg-teal-50 ring-2 ring-teal-300/80 shadow-sm",
  },
  "ybm-choi": {
    accentBg: "bg-indigo-500",
    accentText: "text-indigo-800",
    cardBorder: "border-indigo-200/90",
    cardHover: "hover:border-indigo-400 hover:bg-indigo-50/70",
    cardActive: "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-300/80 shadow-sm",
  },
};

const PUBLISHER_LABEL_G34: Record<Exclude<PublisherId, "visang">, { labelKo: string; nameEn: string; badgeText: string }> = {
  donga: { labelKo: "동아(윤)", nameEn: "DongA (Yoon)", badgeText: "동" },
  mirae: { labelKo: "미래엔(강)", nameEn: "Mirae (Kang)", badgeText: "미" },
  "cheonjae-ham": { labelKo: "천재(함)", nameEn: "Cheonjae (Ham)", badgeText: "함" },
  "cheonjae-lee": { labelKo: "천재(이)", nameEn: "Cheonjae (Lee)", badgeText: "이" },
  "cheonjae-kim": { labelKo: "천재(김)", nameEn: "Cheonjae (Kim)", badgeText: "김" },
  iscream: { labelKo: "아이스크림(박)", nameEn: "I-ScreaM (Park)", badgeText: "아" },
  "ybm-kim": { labelKo: "YBM(김)", nameEn: "YBM (Kim)", badgeText: "Y" },
  "ybm-choi": { labelKo: "YBM(최)", nameEn: "YBM (Choi)", badgeText: "Y" },
};

const PUBLISHER_LABEL_G5: Record<PublisherId, { labelKo: string; nameEn: string; badgeText: string }> = {
  donga: { labelKo: "동아(정)", nameEn: "DongA (Jeong)", badgeText: "동" },
  mirae: { labelKo: "미래엔(강)", nameEn: "Mirae (Kang)", badgeText: "미" },
  "cheonjae-ham": { labelKo: "천재(함)", nameEn: "Cheonjae (Ham)", badgeText: "함" },
  "cheonjae-lee": { labelKo: "천재(이)", nameEn: "Cheonjae (Lee)", badgeText: "이" },
  "cheonjae-kim": { labelKo: "천재(김)", nameEn: "Cheonjae (Kim)", badgeText: "김" },
  iscream: { labelKo: "아이스크림(박)", nameEn: "I-ScreaM (Park)", badgeText: "아" },
  visang: { labelKo: "비상(우)", nameEn: "Visang (Woo)", badgeText: "비" },
  "ybm-kim": { labelKo: "YBM(김)", nameEn: "YBM (Kim)", badgeText: "Y" },
  "ybm-choi": { labelKo: "YBM(최)", nameEn: "YBM (Choi)", badgeText: "Y" },
};

export function normalizePublisherForGrade(
  grade: Grade,
  publisher: PublisherId | "all"
): PublisherId | "all" {
  if (publisher === "all") return "all";
  const allowed =
    grade === 5 || grade === 6 ? GRADE5_PUBLISHERS : GRADE3_PUBLISHERS;
  return allowed.some((p) => p.id === publisher) ? publisher : "all";
}

export function getPublisherPickerCards(grade: Grade): PublisherPickerCard[] {
  if (grade === 5 || grade === 6) {
    return GRADE5_PUBLISHERS.map((pub) => ({
      id: pub.id,
      ...PUBLISHER_LABEL_G5[pub.id],
      ...BASE_PUBLISHER_STYLES[pub.id],
    }));
  }
  return GRADE3_PUBLISHERS.map((pub) => {
    const id = pub.id as Exclude<PublisherId, "visang">;
    return {
      id: pub.id,
      ...PUBLISHER_LABEL_G34[id],
      ...BASE_PUBLISHER_STYLES[pub.id],
    };
  });
}

export function formatPublisherLabel(
  grade: Grade,
  publisher: PublisherId | "all"
): string {
  const normalized = normalizePublisherForGrade(grade, publisher);
  if (normalized === "all") return "전체 보기";
  if (grade === 5 || grade === 6) return PUBLISHER_LABEL_G5[normalized].labelKo;
  if (normalized === "visang") return "전체 보기";
  return PUBLISHER_LABEL_G34[normalized].labelKo;
}

export function loadTextbookSelection(): StoredTextbookSelection | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(TEXTBOOK_SELECTION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredTextbookSelection> | null;
    if (!parsed || typeof parsed.grade !== "string" || !VALID_GRADES.has(parsed.grade)) {
      return null;
    }
    const grade = Number(parsed.grade) as Grade;
    const rawPub = typeof parsed.publisher === "string" ? parsed.publisher : "all";
    const normalized = normalizePublisherForGrade(grade, rawPub as PublisherId | "all");
    return {
      grade: parsed.grade as StoredTextbookSelection["grade"],
      publisher: normalized,
    };
  } catch {
    return null;
  }
}

export function saveTextbookSelection(
  grade: Grade,
  publisher: PublisherId | "all"
): PublisherId | "all" {
  const normalized = normalizePublisherForGrade(grade, publisher);
  if (typeof window !== "undefined") {
    try {
      const payload: StoredTextbookSelection = {
        grade: String(grade) as StoredTextbookSelection["grade"],
        publisher: normalized,
      };
      window.localStorage.setItem(
        TEXTBOOK_SELECTION_STORAGE_KEY,
        JSON.stringify(payload)
      );
      window.localStorage.setItem(LEGACY_PUBLISHER_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }
  return normalized;
}

export interface TextbookLessonDeck {
  lesson: number;
  chipLabel: string;
  title: string;
  words: VocabWord[];
}

/**
 * Returns ordered lesson word decks for the saved Grade + Textbook publisher.
 * Grades 3–6 all support textbook lessons; "all" returns [].
 */
export function getTextbookLessonDecks(
  grade: Grade,
  publisherId: PublisherId | "all"
): TextbookLessonDeck[] {
  const normalized = normalizePublisherForGrade(grade, publisherId);
  if (normalized === "all") return [];

  const lessons =
    grade === 6
      ? getGrade6PublisherLessons(normalized)
      : grade === 5
      ? getGrade5PublisherLessons(normalized)
      : grade === 4
      ? getGrade4PublisherLessons(normalized)
      : getPublisherLessons(normalized);

  const gradePool = vocabularyData.filter((w) => w.grade === grade);

  return lessons.map((l) => {
    const keySet = new Set(l.keyWords.map((k) => k.toLowerCase().trim()));
    const words = gradePool.filter((w) => {
      if (w.textbookTags && w.textbookTags.length > 0) {
        return w.textbookTags.some(
          (t) => t.publisherId === normalized && t.lesson === l.lesson
        );
      }
      return keySet.has((w.english || w.word || "").toLowerCase().trim());
    });

    return {
      lesson: l.lesson,
      chipLabel: l.lesson === 0 ? "Hello ABC" : `L${l.lesson}`,
      title: l.title,
      words,
    };
  });
}

/**
 * Returns all deduplicated vocabulary words for `(grade, publisherId)`.
 * Falls back to all words in `grade` when `publisherId === "all"` or Grade 6.
 */
export function getTextbookAllWords(
  grade: Grade,
  publisherId: PublisherId | "all"
): VocabWord[] {
  const gradePool = vocabularyData.filter((w) => w.grade === grade);
  const normalized = normalizePublisherForGrade(grade, publisherId);
  if (normalized === "all" || grade === 6) return gradePool;

  return gradePool.filter((w) =>
    w.textbookTags?.some((t) => t.publisherId === normalized)
  );
}
