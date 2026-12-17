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
} from "lucide-react";
import { Grade, PublisherId, ViewId, VoiceGender, WordCollection } from "@/lib/types";
import {
  vocabularyData,
  getCategoriesForGrade,
  getCategoryDisplay,
  VocabWord,
  GRADE3_PUBLISHERS,
} from "@/lib/data";
import {
  getPublisherLessons,
  getLessonSpeakableWords,
} from "@/data/grade3Textbooks";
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
}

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
}: Props) {
  // Dual filtering: Grade filter & Topic Category filter
  const [selectedGrade, setSelectedGrade] = useState<Grade | "all">(grade);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cardIndex, setCardIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"grid" | "flashcard">("grid");
  const [globalFlipped, setGlobalFlipped] = useState<boolean>(false);
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(true);
  const [selectedPublisher, setSelectedPublisher] = useState<PublisherId | "all">("all");
  const [selectedLessonNo, setSelectedLessonNo] = useState<number | "all">("all");
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);

  // When parent header grade changes, synchronize
  useEffect(() => {
    setSelectedGrade(grade);
    setSelectedCategory("All");
    setSelectedPublisher("all");
    setSelectedLessonNo("all");
    setCardIndex(0);
  }, [grade]);

  // Grade 3 textbook publisher/lesson key-word filter
  const publisherLessons = useMemo(
    () => (selectedPublisher === "all" ? [] : getPublisherLessons(selectedPublisher)),
    [selectedPublisher]
  );
  const activeTextbookLessons = useMemo(
    () =>
      selectedLessonNo === "all"
        ? publisherLessons
        : publisherLessons.filter((l) => l.lesson === selectedLessonNo),
    [publisherLessons, selectedLessonNo]
  );
  const textbookWordSet = useMemo(() => {
    if (selectedGrade !== 3 || selectedPublisher === "all") return null;
    const s = new Set<string>();
    for (const l of activeTextbookLessons) {
      for (const w of l.keyWords) s.add(w.toLowerCase());
    }
    return s;
  }, [selectedGrade, selectedPublisher, activeTextbookLessons]);
  const textbookMissingWords = useMemo(() => {
    if (!textbookWordSet) return [] as string[];
    const known = new Set(vocabularyData.map((w) => (w.english || w.word || "").toLowerCase()));
    const missing: string[] = [];
    for (const l of activeTextbookLessons) {
      for (const w of getLessonSpeakableWords(l)) {
        if (!known.has(w.toLowerCase()) && !missing.includes(w)) missing.push(w);
      }
    }
    return missing;
  }, [textbookWordSet, activeTextbookLessons]);

  // Filter vocabulary by Grade (and Grade 3 textbook lesson key words)
  const gradeFilteredWords = useMemo(() => {
    const base =
      selectedGrade === "all"
        ? vocabularyData
        : vocabularyData.filter((w) => w.grade === selectedGrade);
    if (!textbookWordSet) return base;
    return base.filter((w) =>
      textbookWordSet.has((w.english || w.word || "").toLowerCase())
    );
  }, [selectedGrade, textbookWordSet]);

  // Compute available categories with their counts under the active grade filter
  const categoryList = useMemo(
    () => ["All", ...getCategoriesForGrade(selectedGrade)],
    [selectedGrade]
  );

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

  return (
    <div className="space-y-6 animate-bounce-in">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Minimal Sub-Page Header: 초등 필수 영단어                ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-100/90 via-orange-100/75 to-rose-100/65 border border-amber-200/90 p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/90 border border-amber-200 flex items-center justify-center text-3xl shadow-2xs shrink-0">
              🎒
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-normal text-amber-950 tracking-tight">
                {ui.vocabPage.headerTitle(selectedGrade)}
              </h1>
              <p className="text-sm sm:text-base text-amber-900/80">
                {ui.vocabPage.headerSub}
              </p>
            </div>
          </div>

          {/* Shortcut to My Word Collections */}
          <button
            onClick={() => setView("myset")}
            className="h-12 bg-white/95 hover:bg-white text-amber-950 border-2 border-amber-300 text-sm sm:text-base px-5 rounded-xl transition-all shadow-xs flex items-center gap-2 cursor-pointer self-start sm:self-center shrink-0"
          >
            <Star size={18} className="text-amber-500 fill-amber-400" />
            <span>
              {ui.vocabPage.myWordbookBtn(collections ? collections.length : 1, starredIds.size)}
            </span>
            <ChevronRight size={16} className="text-amber-600" />
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Collapsible Search & Topic Category Filter Card         ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div
        className={`bg-white rounded-3xl border border-amber-100/90 shadow-sm transition-all ${
          isFilterOpen ? "p-5 sm:p-6" : "px-5 py-4 sm:px-6"
        }`}
      >
        <button
          type="button"
          onClick={() => setIsFilterOpen((open) => !open)}
          aria-expanded={isFilterOpen}
          className="w-full flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer group"
        >
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center gap-2 text-base sm:text-lg text-amber-950 font-medium">
              <Filter size={18} className="text-amber-600 shrink-0" />
              <span>
                {tGrade(
                  grade,
                  "검색 & 주제 필터",
                  "Search & Topics · 검색 & 주제",
                  "Search & Topic Filters"
                )}
              </span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-50 border border-amber-200/80 text-xs sm:text-sm text-amber-950">
              <span>{activeCategoryDisplay.emoji}</span>
              <span className="truncate max-w-[180px] sm:max-w-none">
                {activeCategoryDisplay.label}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-200/70 text-amber-950 text-xs">
                {activeCategoryDisplay.count}
              </span>
            </span>

            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs sm:text-sm text-slate-700">
                <Search size={12} className="text-slate-500" />
                <span className="truncate max-w-[140px]">
                  &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              </span>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 group-hover:bg-amber-100 border border-amber-200 text-xs sm:text-sm text-amber-900 shrink-0 transition-colors">
            <span>
              {tGrade(
                grade,
                isFilterOpen ? "접기" : "펼치기",
                isFilterOpen ? "Hide · 접기" : "Show · 펼치기",
                isFilterOpen ? "Hide" : "Show"
              )}
            </span>
            {isFilterOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>

        {isFilterOpen && (
          <div className="pt-5 mt-4 border-t border-amber-100/80 space-y-5">
            {/* Real-time Search Input Bar */}
            <div className="relative">
              <Search
                size={22}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCardIndex(0);
                }}
                placeholder={ui.vocabPage.searchPlaceholder}
                className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-amber-50/50 border-2 border-amber-200 text-base sm:text-lg text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  title="검색어 지우기"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            {/* Grade 3 Textbook Publisher & Lesson Filter */}
            {selectedGrade === 3 && (
              <div className="space-y-3 rounded-2xl border-2 border-sky-100 bg-sky-50/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-800">
                    <BookOpen size={18} className="text-sky-600 shrink-0" />
                    <span>교과서 출판사 · 단원별 단어 모아보기</span>
                    <span className="text-xs font-normal text-slate-500">
                      2022 개정 3학년 8종 · Key Words
                    </span>
                  </div>
                  {selectedPublisher !== "all" && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPublisher("all");
                        setSelectedLessonNo("all");
                        setCardIndex(0);
                      }}
                      className="text-xs font-bold text-rose-600 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 cursor-pointer"
                    >
                      출판사 필터 해제
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPublisher("all");
                      setSelectedLessonNo("all");
                      setCardIndex(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                      selectedPublisher === "all"
                        ? "bg-slate-800 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    전체 단어
                  </button>
                  {GRADE3_PUBLISHERS.map((pub) => (
                    <button
                      key={pub.id}
                      type="button"
                      onClick={() => {
                        setSelectedPublisher(pub.id);
                        setSelectedLessonNo("all");
                        setSelectedCategory("All");
                        setCardIndex(0);
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer transition-all ${
                        selectedPublisher === pub.id ? pub.activeClass : pub.badgeClass
                      }`}
                    >
                      {pub.shortKo}
                    </button>
                  ))}
                </div>

                {selectedPublisher !== "all" && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedLessonNo("all");
                          setCardIndex(0);
                        }}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                          selectedLessonNo === "all"
                            ? "bg-sky-600 text-white border-sky-700"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
                        }`}
                      >
                        전체 단원
                      </button>
                      {publisherLessons.map((l) => (
                        <button
                          key={l.lesson}
                          type="button"
                          title={l.title}
                          onClick={() => {
                            setSelectedLessonNo(l.lesson);
                            setCardIndex(0);
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-xs font-bold cursor-pointer ${
                            selectedLessonNo === l.lesson
                              ? "bg-sky-600 text-white border-sky-700"
                              : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
                          }`}
                        >
                          L{l.lesson} {l.title}
                        </button>
                      ))}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-600">
                      Key Words {textbookWordSet?.size ?? 0}개 중{" "}
                      <strong>{gradeFilteredWords.length}개</strong> 단어 카드
                      {textbookMissingWords.length > 0 && (
                        <>
                          {" "}· 카드 없는 단어 {textbookMissingWords.length}개:{" "}
                          <span className="text-slate-500">
                            {textbookMissingWords.join(", ")}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Topic Category Filter Grid (3 rows of 5 evenly sized rectangular cells) */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-base sm:text-lg">
                <span className="flex items-center gap-2 text-amber-950">
                  <Filter size={18} className="text-amber-600" />
                  <span>{ui.vocabPage.categoryHeading}</span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 sm:gap-3.5">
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

                  // Hide empty categories in active grade view to keep UI uncluttered
                  if (count === 0 && cat !== "All") return null;

                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`w-full px-4 py-4 rounded-xl text-sm sm:text-base lg:text-lg transition-all duration-200 border-2 flex items-center justify-between gap-2.5 hover:-translate-y-0.5 active:scale-98 cursor-pointer shadow-xs hover:shadow-md ${
                        isSelected
                          ? theme.active + " ring-2 ring-offset-1 ring-amber-300/80"
                          : theme.inactive
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="text-xl sm:text-2xl drop-shadow-2xs shrink-0">{theme.icon}</span>
                        <span className="tracking-tight truncate">{labelKo}</span>
                      </span>
                      <span
                        className={`text-xs sm:text-sm px-2.5 py-0.5 rounded-lg min-w-[28px] text-center shadow-2xs shrink-0 ${
                          isSelected ? theme.countActive : theme.countInactive
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* ── Flashcard Toolbar (Right Above the Actual Flashcards)   ── */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-white/95 border border-amber-200/90 rounded-2xl px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="h-11 inline-flex items-center text-amber-950 bg-amber-100/80 px-4 rounded-xl border border-amber-200/90 text-sm sm:text-base">
            {ui.vocabPage.totalWordsBadge(finalFilteredWords.length)}
          </span>
          <span className="text-sm sm:text-base text-slate-500 hidden sm:inline">
            {ui.vocabPage.starGuideText}
          </span>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Global Deck Flip Button */}
          <button
            onClick={() => setGlobalFlipped((prev) => !prev)}
            className={`h-11 flex items-center gap-2 px-4 rounded-xl text-sm sm:text-base transition-all border-2 shadow-2xs cursor-pointer ${
              globalFlipped
                ? "bg-amber-500 text-white border-amber-500"
                : "bg-amber-50/70 text-amber-950 border-amber-200 hover:bg-amber-100/80"
            }`}
            title="현재 목록의 모든 카드를 3D로 일괄 뒤집습니다"
          >
            <RotateCw
              size={16}
              className={globalFlipped ? "rotate-180 transition-transform" : ""}
            />
            <span>{globalFlipped ? ui.vocabPage.flipFrontBtn : ui.vocabPage.flipAllBtn}</span>
          </button>

          {/* Grid vs Single Flashcard View Mode (Right above the flashcards) */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setViewMode("grid")}
              className={`h-11 flex items-center gap-2 px-4 rounded-xl text-sm sm:text-base transition-all border-2 cursor-pointer ${
                viewMode === "grid"
                  ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:text-amber-950"
              }`}
            >
              <LayoutGrid size={16} />
              <span>{ui.vocabPage.gridBtn}</span>
            </button>
            <button
              onClick={() => setViewMode("flashcard")}
              className={`h-11 flex items-center gap-2 px-4 rounded-xl text-sm sm:text-base transition-all border-2 cursor-pointer ${
                viewMode === "flashcard"
                  ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                  : "bg-slate-50 text-slate-600 border-slate-200 hover:text-amber-950"
              }`}
            >
              <Layers size={16} />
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
            학년 필터나 주제 카테고리를 &lsquo;전체&rsquo;로 변경해 보세요!
          </p>
          <button
            onClick={() => {
              setSelectedGrade("all");
              setSelectedCategory("All");
            }}
            className="px-4 py-2 bg-amber-50 text-amber-900 border border-amber-200 font-bold rounded-xl text-xs hover:bg-amber-100 transition-colors"
          >
            전체 단어 다시 보기
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* 3D Flashcard Grid - Spacious and Inviting */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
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
    </div>
  );
}
