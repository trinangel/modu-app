"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Star,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Layers,
  RotateCw,
  Filter,
  GraduationCap,
  Sparkles,
  Search,
  X,
  Volume2,
} from "lucide-react";
import { Grade, PublisherId, ViewId, VoiceGender, WordCollection } from "@/lib/types";
import {
  vocabularyData,
  getCategoriesForGrade,
  getCategoryDisplay,
  VocabWord,
  GRADE3_PUBLISHERS,
  GRADE5_PUBLISHERS,
  getPublishersForGrade,
  SUPPORT_WORDS,
  SUPPORT_GROUPS_BY_GRADE,
  getSupportWordsForGrade,
} from "@/lib/data";
import { formatPublisherLabel } from "@/lib/textbookSelection";
import {
  getPublisherLessons,
  getLessonSpeakableWords,
} from "@/data/grade3Textbooks";
import {
  getGrade4PublisherLessons,
  getGrade4SpeakableWords,
  type Grade4TextbookLesson,
} from "@/data/grade4Textbooks";
import {
  getGrade5PublisherLessons,
  getGrade5SpeakableWords,
  type Grade5TextbookLesson,
} from "@/data/grade5Textbooks";
import {
  getGrade6PublisherLessons,
  getGrade6LessonSupportWords,
  type Grade6TextbookLesson,
} from "@/data/grade6Textbooks";
import { GRADE6_SUPPORT_WORD_META } from "@/data/grade6Vocab";
import { speakText } from "@/lib/tts";
import VocabCard from "./VocabCard";
import { getGradeUiCopy, tGrade } from "@/utils/gradeLanguage";

interface Props {
  grade: Grade;
  starredIds: Set<string>;
  toggleStar: (id: string) => void;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  collections?: WordCollection[];
  onToggleWordInCollection?: (collectionId: string, wordId: string) => void;
  onCreateCollectionWithWord?: (name: string, emoji: string, wordId: string) => void;
  selectedPublisher?: PublisherId | "all";
  onOpenTextbookPicker?: () => void;
  onSelectPublisher?: (pub: PublisherId | "all") => void;
}

const UNIFIED_PUBLISHER_STORAGE_KEY = "modu-textbook-publisher";
const UNIFIED_LESSON_STORAGE_PREFIX = "modu-textbook-lesson-g";
const VOCAB_PUBLISHER_STORAGE_KEY = "modu-vocab-publisher";
const VOCAB_LESSON_STORAGE_PREFIX = "modu-vocab-lesson-g";

const GRADE_OPTIONS: { val: Grade | "all"; label: string; emoji: string }[] = [
  { val: "all", label: "전체 학년", emoji: "🎒" },
  { val: 3, label: "3학년", emoji: "🌱" },
  { val: 4, label: "4학년", emoji: "🌊" },
  { val: 5, label: "5학년", emoji: "🔮" },
  { val: 6, label: "6학년", emoji: "🚀" },
];

const CATEGORY_PASTEL_THEMES: Record<
  string,
  {
    icon: string;
    inactive: string;
    active: string;
    countInactive: string;
    countActive: string;
  }
> = {
  All: {
    icon: "🌈",
    inactive: "bg-slate-100/90 text-slate-700 border-slate-200 hover:bg-slate-200/80 hover:border-slate-300",
    active: "bg-slate-900 text-white border-slate-900 shadow-sm",
    countInactive: "bg-slate-200 text-slate-700",
    countActive: "bg-white/30 text-white",
  },
  "School & Classroom": {
    icon: "🏫",
    // Mint green pastel
    inactive: "bg-emerald-50/90 text-emerald-950 border-emerald-200/90 hover:bg-emerald-100 hover:border-emerald-300",
    active: "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-400/30",
    countInactive: "bg-emerald-100 text-emerald-800",
    countActive: "bg-white/30 text-white",
  },
  "Personal & Greetings": {
    icon: "👋",
    // Soft yellow pastel
    inactive: "bg-amber-50/90 text-amber-950 border-amber-200/90 hover:bg-amber-100 hover:border-amber-300",
    active: "bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-400/30",
    countInactive: "bg-amber-100 text-amber-900",
    countActive: "bg-white/30 text-white",
  },
  "Family & Home": {
    icon: "🏡",
    // Warm apricot pastel
    inactive: "bg-orange-50/90 text-orange-950 border-orange-200/90 hover:bg-orange-100 hover:border-orange-300",
    active: "bg-orange-500 text-white border-orange-500 shadow-sm shadow-orange-400/30",
    countInactive: "bg-orange-100 text-orange-900",
    countActive: "bg-white/30 text-white",
  },
  "Food & Meals": {
    icon: "🍎",
    // Warm peach/pink pastel
    inactive: "bg-rose-50/90 text-rose-950 border-rose-200/90 hover:bg-rose-100 hover:border-rose-300",
    active: "bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-400/30",
    countInactive: "bg-rose-100 text-rose-900",
    countActive: "bg-white/30 text-white",
  },
  "Feelings & Health": {
    icon: "💖",
    // Soft lilac/warm pink pastel
    inactive: "bg-pink-50/90 text-pink-950 border-pink-200/90 hover:bg-pink-100 hover:border-pink-300",
    active: "bg-pink-500 text-white border-pink-500 shadow-sm shadow-pink-400/30",
    countInactive: "bg-pink-100 text-pink-900",
    countActive: "bg-white/30 text-white",
  },
  "Animals & Nature": {
    icon: "🐾",
    // Soft lime / nature pastel
    inactive: "bg-lime-50/90 text-lime-950 border-lime-200/90 hover:bg-lime-100 hover:border-lime-300",
    active: "bg-lime-600 text-white border-lime-600 shadow-sm shadow-lime-400/30",
    countInactive: "bg-lime-100 text-lime-900",
    countActive: "bg-white/30 text-white",
  },
  "Time, Seasons & Weather": {
    icon: "☀️",
    // Soft sky blue pastel
    inactive: "bg-sky-50/90 text-sky-950 border-sky-200/90 hover:bg-sky-100 hover:border-sky-300",
    active: "bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-400/30",
    countInactive: "bg-sky-100 text-sky-900",
    countActive: "bg-white/30 text-white",
  },
  "Daily Life & Hobbies": {
    icon: "🎨",
    // Soft violet pastel
    inactive: "bg-violet-50/90 text-violet-950 border-violet-200/90 hover:bg-violet-100 hover:border-violet-300",
    active: "bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-400/30",
    countInactive: "bg-violet-100 text-violet-900",
    countActive: "bg-white/30 text-white",
  },
  "Places & Directions": {
    icon: "🧭",
    // Soft teal / cyan pastel
    inactive: "bg-teal-50/90 text-teal-950 border-teal-200/90 hover:bg-teal-100 hover:border-teal-300",
    active: "bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-400/30",
    countInactive: "bg-teal-100 text-teal-900",
    countActive: "bg-white/30 text-white",
  },
  "Opinions & Future": {
    icon: "🚀",
    // Soft periwinkle/indigo pastel
    inactive: "bg-indigo-50/90 text-indigo-950 border-indigo-200/90 hover:bg-indigo-100 hover:border-indigo-300",
    active: "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-400/30",
    countInactive: "bg-indigo-100 text-indigo-900",
    countActive: "bg-white/30 text-white",
  },
};

const CATEGORY_PALETTE = Object.entries(CATEGORY_PASTEL_THEMES)
  .filter(([key]) => key !== "All")
  .map(([, theme]) => theme);

export default function VocabularyModule({
  grade,
  starredIds,
  toggleStar,
  setView,
  voiceGender = "female",
  collections,
  onToggleWordInCollection,
  onCreateCollectionWithWord,
  selectedPublisher: selectedPublisherProp,
  onOpenTextbookPicker,
  onSelectPublisher,
}: Props) {
  // Dual filtering: Grade filter & Topic Category filter
  const [selectedGrade, setSelectedGrade] = useState<Grade | "all">(grade);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cardIndex, setCardIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"grid" | "flashcard">("grid");
  const [globalFlipped, setGlobalFlipped] = useState<boolean>(false);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(true);
  const [internalPublisher, setInternalPublisher] = useState<PublisherId | "all">("all");
  const selectedPublisher = selectedPublisherProp ?? internalPublisher;
  const [selectedLessonNo, setSelectedLessonNo] = useState<number | "all">("all");
  const [activeMissingWord, setActiveMissingWord] = useState<string | null>(null);
  const [showMissingWords, setShowMissingWords] = useState<boolean>(false);
  const [isTopicOpen, setIsTopicOpen] = useState<boolean>(true);
  const [isSupportOpen, setIsSupportOpen] = useState<boolean>(false);
  const [includeEarlierSupport, setIncludeEarlierSupport] = useState<boolean>(false);
  const [selectedSupportGroup, setSelectedSupportGroup] = useState<string>("All");
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);

  // Synchronize grade, publisher, and saved lesson filter whenever global selection changes
  useEffect(() => {
    setSelectedGrade(grade);
    setSelectedCategory("All");
    setCardIndex(0);
    setShowMissingWords(false);
    setSelectedSupportGroup("All");
    setIncludeEarlierSupport(false);

    if (grade === 3 || grade === 4 || grade === 5 || grade === 6) {
      const validPubs = getPublishersForGrade(grade);
      let effectivePub: PublisherId | "all" = "all";
      let savedLesson: number | "all" = "all";

      if (selectedPublisherProp !== undefined) {
        effectivePub =
          selectedPublisherProp !== "all" &&
          validPubs.some((p) => p.id === selectedPublisherProp)
            ? selectedPublisherProp
            : "all";
      } else {
        try {
          const rawPub =
            window.localStorage.getItem(UNIFIED_PUBLISHER_STORAGE_KEY) ??
            window.localStorage.getItem(VOCAB_PUBLISHER_STORAGE_KEY);
          if (
            rawPub === "all" ||
            (rawPub && validPubs.some((p) => p.id === rawPub))
          ) {
            effectivePub = rawPub as PublisherId | "all";
          }
        } catch {
          // Ignore storage errors
        }
        setInternalPublisher(effectivePub);
      }

      if (effectivePub !== "all") {
        try {
          const rawLesson =
            window.localStorage.getItem(`${UNIFIED_LESSON_STORAGE_PREFIX}${grade}`) ??
            window.localStorage.getItem(`${VOCAB_LESSON_STORAGE_PREFIX}${grade}`);
          const parsed = rawLesson ? Number(rawLesson) : NaN;
          const lessons =
            grade === 6
              ? getGrade6PublisherLessons(effectivePub)
              : grade === 5
              ? getGrade5PublisherLessons(effectivePub)
              : grade === 4
              ? getGrade4PublisherLessons(effectivePub)
              : getPublisherLessons(effectivePub);
          if (Number.isFinite(parsed) && lessons.some((l) => l.lesson === parsed)) {
            savedLesson = parsed;
          }
        } catch {
          // Ignore storage errors
        }
      }

      setSelectedLessonNo(savedLesson);
      setIsTopicOpen(effectivePub === "all");
    } else {
      if (selectedPublisherProp === undefined) {
        setInternalPublisher("all");
      }
      setSelectedLessonNo("all");
      setIsTopicOpen(true);
    }
  }, [grade, selectedPublisherProp]);

  const handlePublisherChange = (pub: PublisherId | "all") => {
    if (onSelectPublisher) {
      onSelectPublisher(pub);
    } else {
      setInternalPublisher(pub);
    }
    setSelectedLessonNo("all");
    setSelectedCategory("All");
    setShowMissingWords(false);
    setCardIndex(0);
    setGlobalFlipped(false);
    setIsTopicOpen(pub === "all");
    if (
      selectedGrade === 3 ||
      selectedGrade === 4 ||
      selectedGrade === 5 ||
      selectedGrade === 6
    ) {
      try {
        window.localStorage.setItem(UNIFIED_PUBLISHER_STORAGE_KEY, pub);
        window.localStorage.setItem(VOCAB_PUBLISHER_STORAGE_KEY, pub);
        window.localStorage.setItem(
          `${UNIFIED_LESSON_STORAGE_PREFIX}${selectedGrade}`,
          "all"
        );
        window.localStorage.setItem(
          `${VOCAB_LESSON_STORAGE_PREFIX}${selectedGrade}`,
          "all"
        );
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  };

  const handleLessonChange = (lessonNo: number | "all") => {
    setSelectedLessonNo(lessonNo);
    setSelectedCategory("All");
    setShowMissingWords(false);
    setCardIndex(0);
    setGlobalFlipped(false);
    if (
      selectedGrade === 3 ||
      selectedGrade === 4 ||
      selectedGrade === 5 ||
      selectedGrade === 6
    ) {
      try {
        window.localStorage.setItem(
          `${UNIFIED_LESSON_STORAGE_PREFIX}${selectedGrade}`,
          String(lessonNo)
        );
        window.localStorage.setItem(
          `${VOCAB_LESSON_STORAGE_PREFIX}${selectedGrade}`,
          String(lessonNo)
        );
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
  };

  const isTextbookGrade =
    selectedGrade === 3 ||
    selectedGrade === 4 ||
    selectedGrade === 5 ||
    selectedGrade === 6;
  const activePublishers = useMemo(
    () =>
      selectedGrade === 5 || selectedGrade === 6
        ? GRADE5_PUBLISHERS
        : GRADE3_PUBLISHERS,
    [selectedGrade]
  );

  // Grade 3–6 textbook publisher/lesson key-word filter
  const publisherLessons = useMemo(() => {
    if (selectedPublisher === "all") return [];
    if (selectedGrade === 6) return getGrade6PublisherLessons(selectedPublisher);
    if (selectedGrade === 5) return getGrade5PublisherLessons(selectedPublisher);
    if (selectedGrade === 4) return getGrade4PublisherLessons(selectedPublisher);
    if (selectedGrade === 3) return getPublisherLessons(selectedPublisher);
    return [];
  }, [selectedGrade, selectedPublisher]);

  const activeTextbookLessons = useMemo(
    () =>
      selectedLessonNo === "all"
        ? publisherLessons
        : publisherLessons.filter((l) => l.lesson === selectedLessonNo),
    [publisherLessons, selectedLessonNo]
  );

  const selectedSingleG4Lesson: Grade4TextbookLesson | null = useMemo(() => {
    if (selectedGrade !== 4 || selectedLessonNo === "all") return null;
    return (activeTextbookLessons[0] as Grade4TextbookLesson) ?? null;
  }, [selectedGrade, selectedLessonNo, activeTextbookLessons]);

  const selectedSingleG5Lesson: Grade5TextbookLesson | null = useMemo(() => {
    if (selectedGrade !== 5 || selectedLessonNo === "all") return null;
    return (activeTextbookLessons[0] as Grade5TextbookLesson) ?? null;
  }, [selectedGrade, selectedLessonNo, activeTextbookLessons]);

  const selectedSingleG6Lesson: Grade6TextbookLesson | null = useMemo(() => {
    if (selectedGrade !== 6 || selectedLessonNo === "all") return null;
    return (activeTextbookLessons[0] as Grade6TextbookLesson) ?? null;
  }, [selectedGrade, selectedLessonNo, activeTextbookLessons]);

  const textbookWordSet = useMemo(() => {
    if (!isTextbookGrade || selectedPublisher === "all") return null;
    const s = new Set<string>();
    for (const l of activeTextbookLessons) {
      for (const w of l.keyWords) s.add(w.toLowerCase());
    }
    return s;
  }, [isTextbookGrade, selectedPublisher, activeTextbookLessons]);

  const textbookMissingWords = useMemo(() => {
    if (!textbookWordSet) return [] as string[];
    if (selectedGrade === 6) {
      const seen = new Set<string>();
      const out: string[] = [];
      for (const l of activeTextbookLessons) {
        for (const sw of getGrade6LessonSupportWords(l as Grade6TextbookLesson)) {
          const k = sw.toLowerCase();
          if (!seen.has(k)) {
            seen.add(k);
            out.push(sw);
          }
        }
      }
      return out;
    }
    const targetGrade = selectedGrade === 5 ? 5 : selectedGrade === 4 ? 4 : 3;
    const pool = vocabularyData.filter((w) => w.grade === targetGrade);
    const known = new Set(pool.map((w) => (w.english || w.word || "").toLowerCase()));
    const missing: string[] = [];
    for (const l of activeTextbookLessons) {
      const words =
        selectedGrade === 5
          ? getGrade5SpeakableWords(l as Grade5TextbookLesson)
          : selectedGrade === 4
          ? getGrade4SpeakableWords(l as Grade4TextbookLesson)
          : getLessonSpeakableWords(l);
      for (const w of words) {
        if (!known.has(w.toLowerCase()) && !missing.includes(w)) missing.push(w);
      }
    }
    return missing;
  }, [textbookWordSet, selectedGrade, activeTextbookLessons]);

  // Filter vocabulary by Grade (and Grade 3–6 textbook publisher/lesson)
  const gradeFilteredWords = useMemo(() => {
    if (textbookWordSet) {
      const targetGrade =
        selectedGrade === 6
          ? 6
          : selectedGrade === 5
          ? 5
          : selectedGrade === 4
          ? 4
          : 3;
      return vocabularyData.filter((w) => {
        if (w.grade !== targetGrade) return false;
        if (w.textbookTags && w.textbookTags.length > 0) {
          return w.textbookTags.some(
            (t) =>
              t.publisherId === selectedPublisher &&
              (selectedLessonNo === "all" || t.lesson === selectedLessonNo)
          );
        }
        return textbookWordSet.has((w.english || w.word || "").toLowerCase());
      });
    }
    if (selectedGrade === "all") return vocabularyData;
    return vocabularyData.filter((w) => w.grade === selectedGrade);
  }, [selectedGrade, textbookWordSet, selectedPublisher, selectedLessonNo]);

  // Compute available categories with their counts under the active grade/textbook filter
  const categoryList = useMemo(() => {
    return ["All", ...getCategoriesForGrade(selectedGrade)];
  }, [selectedGrade]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: gradeFilteredWords.length };
    categoryList.forEach((cat) => {
      if (cat !== "All") {
        counts[cat] = gradeFilteredWords.filter(
          (w) => (w.category || w.theme) === cat
        ).length;
      }
    });
    return counts;
  }, [gradeFilteredWords, categoryList]);

  // Final filtered list by Grade, Topic Category, and Search Query
  const finalFilteredWords = useMemo(() => {
    let list =
      selectedCategory === "All"
        ? gradeFilteredWords
        : gradeFilteredWords.filter(
            (w) => (w.category || w.theme) === selectedCategory
          );
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (w) =>
          (w.word || w.english || "").toLowerCase().includes(q) ||
          (w.meaning || w.korean || "").toLowerCase().includes(q) ||
          (w.phonics || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [gradeFilteredWords, selectedCategory, searchQuery]);

  const currentCard = finalFilteredWords[cardIndex] ?? null;

  const handleGradeChange = (newGrade: Grade | "all") => {
    setSelectedGrade(newGrade);
    setSelectedCategory("All");
    if (!onSelectPublisher) setInternalPublisher("all");
    setSelectedLessonNo("all");
    setShowMissingWords(false);
    setIsTopicOpen(true);
    setCardIndex(0);
    setGlobalFlipped(false);
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCardIndex(0);
    setGlobalFlipped(false);
  };

  const getCategoryMeta = (cat: string) => {
    const display = getCategoryDisplay(cat);
    const label =
      cat === "All"
        ? ui.vocabPage.allCategoryLabel
        : display.label === cat
        ? display.label
        : ui.tier === "en-heavy"
        ? cat
        : ui.tier === "bilingual"
        ? `${display.label} · ${cat}`
        : display.label;
    return {
      emoji: cat === "All" ? CATEGORY_PASTEL_THEMES.All.icon : display.emoji,
      label,
      count: categoryCounts[cat] || 0,
    };
  };

  const activeCategoryDisplay = getCategoryMeta(selectedCategory);

  const activePublisherObj = useMemo(
    () =>
      selectedPublisher === "all"
        ? null
        : activePublishers.find((p) => p.id === selectedPublisher) ?? null,
    [selectedPublisher, activePublishers]
  );

  const activeSingleLesson = useMemo(
    () => (selectedLessonNo === "all" ? null : activeTextbookLessons[0] ?? null),
    [selectedLessonNo, activeTextbookLessons]
  );

  const visibleTopicCount = useMemo(
    () =>
      categoryList.filter((cat) => cat !== "All" && (categoryCounts[cat] || 0) > 0)
        .length,
    [categoryList, categoryCounts]
  );

  // ── Support Words ("문장 필수") for the active grade ─────────────────────
  const activeSupportGrade: Grade =
    selectedGrade === "all" ? grade : selectedGrade;

  const baseSupportWords = useMemo(
    () => getSupportWordsForGrade(SUPPORT_WORDS, activeSupportGrade, includeEarlierSupport),
    [activeSupportGrade, includeEarlierSupport]
  );

  const supportGroupList = useMemo(() => {
    const groups: { key: string; emoji: string }[] = [];
    const startG: Grade = includeEarlierSupport ? 3 : activeSupportGrade;
    for (let g = startG; g <= activeSupportGrade; g++) {
      for (const grp of SUPPORT_GROUPS_BY_GRADE[g as Grade] ?? []) {
        if (!groups.some((x) => x.key === grp.key)) groups.push(grp);
      }
    }
    return groups;
  }, [activeSupportGrade, includeEarlierSupport]);

  const supportGroupCounts = useMemo(() => {
    const counts: Record<string, number> = { All: baseSupportWords.length };
    for (const w of baseSupportWords) {
      const k = w.supportGroup || w.category;
      counts[k] = (counts[k] ?? 0) + 1;
    }
    return counts;
  }, [baseSupportWords]);

  const filteredSupportWords = useMemo(() => {
    let list =
      selectedSupportGroup === "All"
        ? baseSupportWords
        : baseSupportWords.filter(
            (w) => (w.supportGroup || w.category) === selectedSupportGroup
          );
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (w) =>
          (w.word || w.english).toLowerCase().includes(q) ||
          (w.meaning || w.korean).toLowerCase().includes(q) ||
          (w.supportHint || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [baseSupportWords, selectedSupportGroup, searchQuery]);

  const groupedSupportEntries = useMemo(() => {
    if (selectedSupportGroup !== "All") {
      const meta = supportGroupList.find((g) => g.key === selectedSupportGroup);
      return [{ key: selectedSupportGroup, emoji: meta?.emoji ?? "📌", words: filteredSupportWords }];
    }
    const map = new Map<string, VocabWord[]>();
    for (const w of filteredSupportWords) {
      const k = w.supportGroup || w.category;
      const arr = map.get(k);
      if (arr) arr.push(w);
      else map.set(k, [w]);
    }
    return supportGroupList
      .filter((g) => (map.get(g.key)?.length ?? 0) > 0)
      .map((g) => ({ key: g.key, emoji: g.emoji, words: map.get(g.key)! }));
  }, [filteredSupportWords, selectedSupportGroup, supportGroupList]);

  return (
    <div className="space-y-3.5 animate-bounce-in">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Compact Sub-Page Header: 초등 필수 영단어                ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-100/90 via-orange-100/75 to-rose-100/65 border border-amber-200/90 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/90 border border-amber-200 flex items-center justify-center text-xl shadow-2xs shrink-0">
              🎒
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-normal text-amber-950 tracking-tight leading-tight">
                {ui.vocabPage.headerTitle(selectedGrade)}
              </h1>
              <p className="text-xs sm:text-sm text-amber-900/75">
                {ui.vocabPage.headerSub}
              </p>
            </div>
          </div>

          {/* Shortcut to My Word Collections */}
          <button
            onClick={() => setView("myset")}
            className="h-9 sm:h-10 bg-white/95 hover:bg-white text-amber-950 border border-amber-300 text-xs sm:text-sm px-3.5 rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer self-start sm:self-center shrink-0"
          >
            <Star size={15} className="text-amber-500 fill-amber-400" />
            <span>
              {ui.vocabPage.myWordbookBtn(collections ? collections.length : 1, starredIds.size)}
            </span>
            <ChevronRight size={14} className="text-amber-600" />
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Collapsible Search & Topic Category Filter Card         ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div
        className={`bg-white rounded-2xl border border-amber-100/90 shadow-sm transition-all ${
          isFilterOpen ? "p-3.5 sm:p-4" : "px-4 py-2.5 sm:px-5"
        }`}
      >
        <button
          type="button"
          onClick={() => setIsFilterOpen((open) => !open)}
          aria-expanded={isFilterOpen}
          className="w-full flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer group"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-sm sm:text-base text-amber-950 font-medium">
              <Filter size={16} className="text-amber-600 shrink-0" />
              <span>
                {tGrade(
                  grade,
                  "검색 & 주제 필터",
                  "Search & Topics · 검색 & 주제",
                  "Search & Topic Filters"
                )}
              </span>
            </span>

            {activePublisherObj && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-xs text-sky-900 font-bold">
                <span>📘 {activePublisherObj.shortKo}</span>
                {activeSingleLesson && (
                  <span>
                    {activeSingleLesson.lesson === 0
                      ? "Hello ABC"
                      : `L${activeSingleLesson.lesson}`}
                  </span>
                )}
              </span>
            )}

            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-amber-50 border border-amber-200/80 text-xs text-amber-950">
              <span>{activeCategoryDisplay.emoji}</span>
              <span className="truncate max-w-[160px] sm:max-w-none">
                {activeCategoryDisplay.label}
              </span>
              <span className="px-1.5 py-0.2 rounded-md bg-amber-200/70 text-amber-950 text-[11px]">
                {activeCategoryDisplay.count}
              </span>
            </span>

            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
                <Search size={11} className="text-slate-500" />
                <span className="truncate max-w-[140px]">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 group-hover:bg-amber-100 border border-amber-200 text-xs text-amber-900 shrink-0 transition-colors">
            <span>
              {tGrade(
                grade,
                isFilterOpen ? "접기" : "펼치기",
                isFilterOpen ? "Hide · 접기" : "Show · 펼치기",
                isFilterOpen ? "Hide" : "Show"
              )}
            </span>
            {isFilterOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>

        {isFilterOpen && (
          <div className="pt-3 mt-2.5 border-t border-amber-100/80 space-y-3">
            {/* Real-time Search Input Bar */}
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-500"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCardIndex(0);
                }}
                placeholder={ui.vocabPage.searchPlaceholder}
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-amber-50/50 border border-amber-200 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  title="검색어 지우기"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Compact Textbook Summary & Weekly Lesson Chips (Grades 3, 4 & 5) */}
            {isTextbookGrade && (
              <div className="space-y-2 rounded-xl border border-sky-200/80 bg-sky-50/40 px-3 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-800">
                    <BookOpen size={15} className="text-sky-600 shrink-0" />
                    <span>{selectedGrade}학년 교과서</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${
                        activePublisherObj
                          ? activePublisherObj.activeClass
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {formatPublisherLabel(
                        selectedGrade as Grade,
                        selectedPublisher
                      )}
                    </span>
                    {selectedPublisher === "all" && (
                      <span className="text-[11px] font-normal text-slate-500">
                        전체 {activePublishers.length}종 통합 단어 보기
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {selectedPublisher !== "all" && (
                      <button
                        type="button"
                        onClick={() => handlePublisherChange("all")}
                        className="text-[11px] font-bold text-slate-600 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors"
                      >
                        전체 보기
                      </button>
                    )}
                    {onOpenTextbookPicker && (
                      <button
                        type="button"
                        onClick={onOpenTextbookPicker}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-800 px-2.5 py-1 rounded-lg bg-white border border-sky-200 cursor-pointer hover:bg-sky-100/70 transition-colors"
                      >
                        <span>교과서 변경</span>
                        <ChevronDown size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {selectedPublisher !== "all" && (
                  <div className="space-y-2 pt-0.5">
                    <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pb-0.5">
                      <button
                        type="button"
                        onClick={() => handleLessonChange("all")}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                          selectedLessonNo === "all"
                            ? "bg-sky-600 text-white border-sky-700"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
                        }`}
                      >
                        전체 단원
                      </button>
                      {publisherLessons.map((l) => {
                        const chipLabel = l.lesson === 0 ? "Hello ABC" : `L${l.lesson}`;
                        const chipTitle =
                          l.lesson === 0 ? l.title : `L${l.lesson} · ${l.title}`;
                        return (
                          <button
                            key={l.lesson}
                            type="button"
                            title={chipTitle}
                            onClick={() => handleLessonChange(l.lesson)}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                              selectedLessonNo === l.lesson
                                ? "bg-sky-600 text-white border-sky-700"
                                : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
                            }`}
                          >
                            {chipLabel}
                          </button>
                        );
                      })}
                    </div>

                    {(selectedSingleG4Lesson ||
                      selectedSingleG5Lesson ||
                      selectedSingleG6Lesson) && (
                      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white/90 border border-sky-200/80 px-2.5 py-1.5 text-xs text-slate-700">
                        <span className="font-bold text-indigo-700">
                          📐 Grammar:
                        </span>
                        <span>
                          {
                            (
                              selectedSingleG6Lesson ??
                              selectedSingleG5Lesson ??
                              selectedSingleG4Lesson
                            )!.grammar
                          }
                        </span>
                        {(
                          selectedSingleG6Lesson ??
                          selectedSingleG5Lesson ??
                          selectedSingleG4Lesson
                        )!.phonics && (
                          <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-semibold text-[11px]">
                            🔤 Phonics:{" "}
                            {
                              (
                                selectedSingleG6Lesson ??
                                selectedSingleG5Lesson ??
                                selectedSingleG4Lesson
                              )!.phonics
                            }
                          </span>
                        )}
                        {selectedSingleG5Lesson?.specialNote && (
                          <span className="w-full text-[11px] text-teal-800 bg-teal-50/80 border border-teal-200/70 rounded-md px-2 py-0.5">
                            🌏 {selectedSingleG5Lesson.specialNote}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                        <div>
                          {activeSingleLesson && (
                            <span className="font-bold text-sky-900 mr-1.5">
                              {activeSingleLesson.lesson === 0
                                ? activeSingleLesson.title
                                : `L${activeSingleLesson.lesson}. ${activeSingleLesson.title}`}{" "}
                              ·
                            </span>
                          )}
                          <span>
                            Key Words {textbookWordSet?.size ?? 0}개 중{" "}
                            <strong className="text-slate-800">{gradeFilteredWords.length}개</strong> 단어 카드
                          </span>
                        </div>
                        {textbookMissingWords.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setShowMissingWords((open) => !open)}
                            aria-expanded={showMissingWords}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 border border-sky-200 text-xs font-semibold text-sky-800 cursor-pointer transition-colors"
                          >
                            <Volume2 size={12} className="text-sky-600" />
                            <span>
                              추가 핵심 단어 듣기 ({textbookMissingWords.length}개)
                            </span>
                            {showMissingWords ? (
                              <ChevronUp size={13} />
                            ) : (
                              <ChevronDown size={13} />
                            )}
                          </button>
                        )}
                      </div>

                      {textbookMissingWords.length > 0 && showMissingWords && (
                        <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-sky-200/60">
                          {textbookMissingWords.map((mw) => {
                            const g6Meta =
                              selectedGrade === 6
                                ? GRADE6_SUPPORT_WORD_META[mw.toLowerCase()]
                                : undefined;
                            return (
                              <button
                                key={mw}
                                type="button"
                                title={g6Meta ? `${mw} — ${g6Meta.korean}` : mw}
                                onClick={() => {
                                  setActiveMissingWord(mw);
                                  speakText(mw, {
                                    rate: 0.85,
                                    onEnd: () => setActiveMissingWord(null),
                                    onError: () => setActiveMissingWord(null),
                                  });
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-all ${
                                  activeMissingWord === mw
                                    ? "bg-sky-600 text-white border-sky-700"
                                    : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50 hover:border-sky-300"
                                }`}
                              >
                                <Volume2
                                  size={12}
                                  className={
                                    activeMissingWord === mw
                                      ? "text-white"
                                      : "text-sky-600"
                                  }
                                />
                                <span
                                  className="font-english"
                                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                                >
                                  {mw}
                                </span>
                                {g6Meta && (
                                  <span
                                    className={`text-[11px] font-normal ${
                                      activeMissingWord === mw
                                        ? "text-sky-100"
                                        : "text-slate-500"
                                    }`}
                                  >
                                    {g6Meta.korean}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Collapsible Topic Category Filter Grid (Scoped to active Grade / Textbook) */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setIsTopicOpen((open) => !open)}
                aria-expanded={isTopicOpen}
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer group py-0.5"
              >
                <span className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-amber-950 font-medium">
                  <Filter size={15} className="text-amber-600 shrink-0" />
                  <span>{ui.vocabPage.categoryHeading}</span>
                  {activePublisherObj ? (
                    <span className="text-[11px] font-normal text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md">
                      현재 교과서 · {visibleTopicCount}개 주제
                    </span>
                  ) : (
                    <span className="text-[11px] font-normal text-amber-800/80 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-md">
                      {visibleTopicCount}개 주제
                    </span>
                  )}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-amber-800 group-hover:text-amber-950 shrink-0">
                  <span>{isTopicOpen ? "접기" : "펼치기"}</span>
                  {isTopicOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </span>
              </button>

              {isTopicOpen && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {categoryList.map((cat, idx) => {
                    const meta = getCategoryMeta(cat);
                    const count = meta.count;
                    const isSelected = selectedCategory === cat;
                    const labelKo = meta.label;
                    const theme =
                      cat === "All"
                        ? CATEGORY_PASTEL_THEMES.All
                        : {
                            ...CATEGORY_PALETTE[(idx - 1) % CATEGORY_PALETTE.length],
                            icon: meta.emoji,
                          };

                    // Hide empty categories in active grade/textbook view to keep UI uncluttered
                    if (count === 0 && cat !== "All") return null;

                    return (
                      <button
                        key={cat}
                        onClick={() => handleCategoryChange(cat)}
                        className={`w-full px-3 py-2 rounded-xl text-xs sm:text-sm transition-all duration-150 border flex items-center justify-between gap-2 active:scale-98 cursor-pointer shadow-2xs hover:shadow-xs ${
                          isSelected
                            ? theme.active + " ring-2 ring-offset-1 ring-amber-300/80"
                            : theme.inactive
                        }`}
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span className="text-base sm:text-lg drop-shadow-2xs shrink-0">{theme.icon}</span>
                          <span className="tracking-tight truncate">{labelKo}</span>
                        </span>
                        <span
                          className={`text-[11px] sm:text-xs px-2 py-0.5 rounded-md min-w-[24px] text-center shadow-2xs shrink-0 ${
                            isSelected ? theme.countActive : theme.countInactive
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Flashcard Toolbar (Right Above the Actual Flashcards)   ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-white/95 border border-amber-200/90 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="h-9 inline-flex items-center text-amber-950 bg-amber-100/80 px-3.5 rounded-xl border border-amber-200/90 text-xs sm:text-sm">
            {ui.vocabPage.totalWordsBadge(finalFilteredWords.length)}
          </span>
          <span className="text-xs sm:text-sm text-slate-500 hidden sm:inline">
            {ui.vocabPage.starGuideText}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Global Deck Flip Button */}
          <button
            onClick={() => setGlobalFlipped((prev) => !prev)}
            className={`h-9 flex items-center gap-1.5 px-3.5 rounded-xl text-xs sm:text-sm transition-all border shadow-2xs cursor-pointer ${
              globalFlipped
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-amber-50/70 text-amber-950 border-amber-200 hover:bg-amber-100/80"
            }`}
            title="현재 목록의 모든 카드를 3D로 일괄 뒤집습니다"
          >
            <RotateCw
              size={14}
              className={globalFlipped ? "rotate-180 transition-transform" : ""}
            />
            <span>{globalFlipped ? ui.vocabPage.flipFrontBtn : ui.vocabPage.flipAllBtn}</span>
          </button>

          {/* Grid vs Single Flashcard View Mode (Right above the flashcards) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`h-9 flex items-center gap-1.5 px-3.5 rounded-xl text-xs sm:text-sm transition-all border cursor-pointer ${
                viewMode === "grid"
                  ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:text-amber-950"
              }`}
            >
              <LayoutGrid size={14} />
              <span>{ui.vocabPage.gridBtn}</span>
            </button>
            <button
              onClick={() => setViewMode("flashcard")}
              className={`h-9 flex items-center gap-1.5 px-3.5 rounded-xl text-xs sm:text-sm transition-all border cursor-pointer ${
                viewMode === "flashcard"
                  ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:text-amber-950"
              }`}
            >
              <Layers size={14} />
              <span>{ui.vocabPage.focusBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content Rendering: Grid vs Flashcard Mode */}
      {finalFilteredWords.length === 0 ? (
        <div className="bg-white rounded-3xl border border-amber-100 p-12 text-center space-y-3 shadow-xs">
          <div className="text-5xl">🔍</div>
          <h3 className="text-lg font-black text-amber-950">
            선택한 조건의 단어가 없습니다.
          </h3>
          <p className="text-xs text-slate-500">
            출판사 필터나 주제 카테고리를 &lsquo;전체&rsquo;로 변경해 보세요!
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              handlePublisherChange("all");
              setSelectedCategory("All");
            }}
            className="px-4 py-2 bg-amber-50 text-amber-900 border border-amber-200 font-bold rounded-xl text-xs hover:bg-amber-100 transition-colors cursor-pointer"
          >
            전체 단어 다시 보기
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* 3D Flashcard Grid - Spacious and Inviting */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
          {finalFilteredWords.map((word) => (
            <VocabCard
              key={word.id}
              word={word}
              isStarred={starredIds.has(word.id)}
              onToggleStar={toggleStar}
              voiceGender={voiceGender}
              forceFlipped={globalFlipped}
              collections={collections}
              onToggleWordInCollection={onToggleWordInCollection}
              onCreateCollectionWithWord={onCreateCollectionWithWord}
            />
          ))}
        </div>
      ) : (
        /* Focused Single Flashcard View */
        <div className="flex flex-col items-center gap-6 py-4">
          {/* Progress bar */}
          <div className="flex items-center gap-3 w-full max-w-md">
            <span className="text-xs font-black text-slate-500">
              {cardIndex + 1} / {finalFilteredWords.length}
            </span>
            <div className="flex-1 bg-slate-200 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-blue-600 h-full rounded-full transition-all duration-300"
                style={{
                  width: `${((cardIndex + 1) / finalFilteredWords.length) * 100}%`,
                }}
              />
            </div>
          </div>

          {/* Flashcard */}
          <div className="w-full max-w-sm">
            {currentCard && (
              <VocabCard
                word={currentCard}
                isStarred={starredIds.has(currentCard.id)}
                onToggleStar={toggleStar}
                voiceGender={voiceGender}
                forceFlipped={globalFlipped}
                collections={collections}
                onToggleWordInCollection={onToggleWordInCollection}
                onCreateCollectionWithWord={onCreateCollectionWithWord}
              />
            )}
          </div>

          {/* Prev / Next controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
              disabled={cardIndex === 0}
              className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center hover:border-indigo-400 disabled:opacity-40 transition-all shadow-sm text-slate-600"
              title="이전 카드"
            >
              <ChevronLeft size={22} />
            </button>
            <span className="text-xs font-bold text-slate-400 bg-white px-3 py-1 rounded-xl border border-slate-200">
              카드를 탭하면 3D로 뒤집혀요!
            </span>
            <button
              onClick={() =>
                setCardIndex((i) => Math.min(finalFilteredWords.length - 1, i + 1))
              }
              disabled={cardIndex === finalFilteredWords.length - 1}
              className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 transition-all text-white shadow-md shadow-indigo-300"
              title="다음 카드"
            >
              <ChevronRight size={22} />
            </button>
          </div>

          {/* Dot navigation */}
          <div className="flex gap-1.5 flex-wrap justify-center max-w-sm">
            {finalFilteredWords.map((_, i) => (
              <button
                key={i}
                onClick={() => setCardIndex(i)}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i === cardIndex
                    ? "bg-indigo-600 scale-125"
                    : "bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Collapsible "문장 필수" Support Words Section (Grades 3–6) ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="rounded-2xl border-2 border-teal-200/80 bg-white/95 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setIsSupportOpen((open) => !open)}
          aria-expanded={isSupportOpen}
          className="w-full px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-teal-50/50 transition-colors"
        >
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-teal-600 text-white text-xs font-bold shrink-0">
              문장 필수
            </span>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              문장을 이해하는 필수 단어 보기
            </h2>
            <span className="px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
              {includeEarlierSupport && activeSupportGrade > 3
                ? `3~${activeSupportGrade}학년 · ${filteredSupportWords.length}개`
                : `${activeSupportGrade}학년 · ${filteredSupportWords.length}개`}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 border border-teal-200 text-xs font-bold text-teal-900 shrink-0">
            <span>{isSupportOpen ? "접기" : "펼치기"}</span>
            {isSupportOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>

        {isSupportOpen && (
          <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-teal-100 space-y-4 bg-teal-50/25">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-xs sm:text-sm text-slate-600">
                교과서 Key Words에는 없어도 문장을 읽고 이해하는 데 꼭 필요한 핵심 단어·표현이에요.
              </p>

              {activeSupportGrade > 3 && (
                <div className="inline-flex items-center p-1 rounded-xl bg-white border border-teal-200 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      setIncludeEarlierSupport(false);
                      setSelectedSupportGroup("All");
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      !includeEarlierSupport
                        ? "bg-teal-600 text-white"
                        : "text-slate-600 hover:text-teal-900"
                    }`}
                  >
                    {activeSupportGrade}학년 필수
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIncludeEarlierSupport(true);
                      setSelectedSupportGroup("All");
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      includeEarlierSupport
                        ? "bg-teal-600 text-white"
                        : "text-slate-600 hover:text-teal-900"
                    }`}
                  >
                    이전 학년 포함 (3~{activeSupportGrade}학년)
                  </button>
                </div>
              )}
            </div>

            {/* Functional Group Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedSupportGroup("All")}
                className={`h-8 px-3 rounded-xl border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                  selectedSupportGroup === "All"
                    ? "bg-teal-600 text-white border-teal-700"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-teal-50"
                }`}
              >
                전체 ({supportGroupCounts.All ?? 0})
              </button>
              {supportGroupList.map((grp) => {
                const count = supportGroupCounts[grp.key] ?? 0;
                if (count === 0) return null;
                const isSel = selectedSupportGroup === grp.key;
                return (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => setSelectedSupportGroup(grp.key)}
                    className={`h-8 px-3 rounded-xl border text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0 transition-colors ${
                      isSel
                        ? "bg-teal-600 text-white border-teal-700"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-teal-50"
                    }`}
                  >
                    <span>{grp.emoji}</span>
                    <span>{grp.key}</span>
                    <span
                      className={`text-[10px] px-1.5 rounded-full ${
                        isSel ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Grouped Support Word Cards */}
            {filteredSupportWords.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 bg-white rounded-2xl border border-teal-100">
                검색어와 일치하는 필수 단어가 없어요.
              </div>
            ) : (
              <div className="space-y-5">
                {groupedSupportEntries.map((section) => (
                  <div key={section.key} className="space-y-2.5">
                    <div className="flex items-center gap-2 text-sm font-bold text-teal-900">
                      <span>{section.emoji}</span>
                      <span>{section.key}</span>
                      <span className="text-xs font-semibold text-teal-700/70">
                        ({section.words.length})
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
                      {section.words.map((word) => (
                        <VocabCard
                          key={word.id}
                          word={word}
                          isStarred={starredIds.has(word.id)}
                          onToggleStar={toggleStar}
                          voiceGender={voiceGender}
                          forceFlipped={globalFlipped}
                          cardHeight="18.5rem"
                          collections={collections}
                          onToggleWordInCollection={onToggleWordInCollection}
                          onCreateCollectionWithWord={onCreateCollectionWithWord}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
