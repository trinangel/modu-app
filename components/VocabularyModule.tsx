"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import ListenFirstToggle from "@/components/ListenFirstToggle";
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
import { useAnimalBuddy, type BuddyMood } from "@/components/AnimalBuddy";
import {
  MicroSessionBar,
  MicroSetCelebrationCard,
} from "@/components/MicroSessionBar";
import {
  chunkIntoMicroSets,
  MICRO_PRAISE_POOL,
  MICRO_RETRY_POOL,
  pickNonRepeating,
  pickSetCheer,
} from "@/lib/microSession";
import { playChime } from "@/lib/soundChimes";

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
  studentNickname?: string | null;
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
  studentNickname = null,
}: Props) {
  // Dual filtering: Grade filter & Topic Category filter
  const [vocabTab, setVocabTab] = useState<"textbook" | "support">("textbook");
  const [selectedGrade, setSelectedGrade] = useState<Grade | "all">(grade);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cardIndex, setCardIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"grid" | "flashcard">("grid");
  const [globalFlipped, setGlobalFlipped] = useState<boolean>(false);
  const [internalPublisher, setInternalPublisher] = useState<PublisherId | "all">("all");
  const selectedPublisher = selectedPublisherProp ?? internalPublisher;
  const [selectedLessonNo, setSelectedLessonNo] = useState<number | "all">("all");
  const [activeMissingWord, setActiveMissingWord] = useState<string | null>(null);
  const [showMissingWords, setShowMissingWords] = useState<boolean>(false);
  const [isTopicOpen, setIsTopicOpen] = useState<boolean>(false);
  const [includeEarlierSupport, setIncludeEarlierSupport] = useState<boolean>(false);
  const [selectedSupportGroup, setSelectedSupportGroup] = useState<string>("All");
  // Day 4 micro-session & AnimalBuddy companion state
  const { animal: buddyAnimal, swap: swapBuddy, canSwap: canSwapBuddy } =
    useAnimalBuddy(studentNickname);
  const [setIndex, setSetIndex] = useState<number>(0);
  const [slotIndex, setSlotIndex] = useState<number>(0);
  const [stampedSlots, setStampedSlots] = useState<boolean[]>([]);
  const [setCompleted, setSetCompleted] = useState<boolean>(false);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [cheerMessage, setCheerMessage] = useState<string>("");
  const [buddyReaction, setBuddyReaction] = useState<"idle" | "happy" | "retry">("idle");
  const [isCardAudioPlaying, setIsCardAudioPlaying] = useState<boolean>(false);
  const [buddyBubble, setBuddyBubble] = useState<string | null>(null);
  const [buddyBubbleKey, setBuddyBubbleKey] = useState<number>(0);
  const lastPraiseRef = useRef<string | null>(null);
  const lastRetryRef = useRef<string | null>(null);
  const lastCheerRef = useRef<string | null>(null);
  const reactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confettiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);
  const urlReadyRef = useRef(false);
  const prevGradeRef = useRef<Grade>(grade);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    };
  }, []);

  // Restore sub-tab & view mode from URL on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sub = params.get("sub");
    const v = params.get("view");
    if (sub === "textbook" || sub === "support") setVocabTab(sub);
    if (v === "grid") setViewMode("grid");
    else if (v === "flashcard" || v === "session") setViewMode("flashcard");
    urlReadyRef.current = true;
  }, []);

  // Persist sub-tab & view mode to URL query params via replaceState
  useEffect(() => {
    if (!urlReadyRef.current || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") !== "vocab") return;
    url.searchParams.set("sub", vocabTab);
    if (vocabTab === "textbook") {
      url.searchParams.set("view", viewMode);
    } else {
      url.searchParams.delete("view");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [vocabTab, viewMode]);

  // Synchronize grade, publisher, and saved lesson filter whenever global selection changes
  useEffect(() => {
    if (prevGradeRef.current !== grade) {
      prevGradeRef.current = grade;
      setVocabTab("textbook");
    }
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
      setIsTopicOpen(false);
    } else {
      if (selectedPublisherProp === undefined) {
        setInternalPublisher("all");
      }
      setSelectedLessonNo("all");
      setIsTopicOpen(false);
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
    setIsTopicOpen(false);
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

  const microSets = useMemo(
    () => chunkIntoMicroSets(finalFilteredWords, 4),
    [finalFilteredWords]
  );
  const safeSetIndex =
    microSets.length > 0 ? Math.min(setIndex, microSets.length - 1) : 0;
  const currentSet = useMemo(
    () => microSets[safeSetIndex] ?? [],
    [microSets, safeSetIndex]
  );
  const safeSlotIndex =
    currentSet.length > 0 ? Math.min(slotIndex, currentSet.length - 1) : 0;
  const activeSessionCard = currentSet[safeSlotIndex] ?? null;

  // Reset micro-session position when active word list changes
  const filterResetKey = `${selectedGrade}|${selectedPublisher}|${selectedLessonNo}|${selectedCategory}|${searchQuery.trim()}|${vocabTab}`;
  const prevFilterKeyRef = useRef(filterResetKey);
  useEffect(() => {
    if (prevFilterKeyRef.current !== filterResetKey) {
      prevFilterKeyRef.current = filterResetKey;
      setSetIndex(0);
      setSlotIndex(0);
      setSetCompleted(false);
      setShowConfetti(false);
      setIsCardAudioPlaying(false);
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    }
  }, [filterResetKey]);

  // Keep stampedSlots aligned to the current set size
  const setSize = currentSet.length;
  const setIdentityKey = `${filterResetKey}|set:${safeSetIndex}|len:${setSize}`;
  useEffect(() => {
    setStampedSlots(Array(setSize).fill(false));
    setSetCompleted(false);
    setShowConfetti(false);
    setIsCardAudioPlaying(false);
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
  }, [setIdentityKey, setSize]);

  const normalizedStampedSlots =
    stampedSlots.length === setSize ? stampedSlots : Array(setSize).fill(false);

  const triggerBuddyReaction = (
    kind: "happy" | "retry",
    customBubble?: string
  ) => {
    if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    setBuddyReaction(kind);
    const phrase =
      customBubble ??
      (kind === "happy"
        ? pickNonRepeating(MICRO_PRAISE_POOL, lastPraiseRef.current)
        : pickNonRepeating(MICRO_RETRY_POOL, lastRetryRef.current));
    if (kind === "happy") lastPraiseRef.current = phrase;
    else lastRetryRef.current = phrase;
    setBuddyBubble(phrase);
    setBuddyBubbleKey((k) => k + 1);
    reactionTimerRef.current = setTimeout(
      () => setBuddyReaction("idle"),
      kind === "happy" ? 950 : 1100
    );
  };

  const stampSlot = (idx: number): boolean => {
    let newlyStamped = false;
    setStampedSlots((prev) => {
      const next =
        prev.length === setSize ? [...prev] : Array(setSize).fill(false);
      if (!next[idx]) {
        next[idx] = true;
        newlyStamped = true;
      }
      return next;
    });
    return newlyStamped;
  };

  const startSetCelebration = (completedSetNumber: number) => {
    setStampedSlots(Array(setSize).fill(true));
    const cheer = pickSetCheer(completedSetNumber, lastCheerRef.current);
    lastCheerRef.current = cheer;
    setCheerMessage(cheer);
    setSetCompleted(true);
    setShowConfetti(true);
    setIsCardAudioPlaying(false);
    playChime("ding");
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    confettiTimerRef.current = setTimeout(() => {
      setShowConfetti(false);
    }, 2000);
  };

  const handleSessionCardFlip = (flipped: boolean) => {
    if (!flipped || setCompleted) return;
    if (!normalizedStampedSlots[safeSlotIndex]) {
      stampSlot(safeSlotIndex);
      playChime("ding");
      triggerBuddyReaction("happy");
    }
  };

  const handleSessionRetry = () => {
    playChime("boop");
    setStampedSlots((prev) => {
      const next =
        prev.length === setSize ? [...prev] : Array(setSize).fill(false);
      next[safeSlotIndex] = false;
      return next;
    });
    triggerBuddyReaction("retry");
  };

  const handleSessionPrev = () => {
    playChime("pop");
    setIsCardAudioPlaying(false);
    if (safeSlotIndex > 0) {
      setSlotIndex(safeSlotIndex - 1);
      setCardIndex((i) => Math.max(0, i - 1));
    } else if (safeSetIndex > 0) {
      const prevSet = microSets[safeSetIndex - 1] ?? [];
      setSetIndex(safeSetIndex - 1);
      setSlotIndex(Math.max(0, prevSet.length - 1));
    }
  };

  const handleSessionNext = () => {
    setIsCardAudioPlaying(false);
    if (!normalizedStampedSlots[safeSlotIndex]) {
      stampSlot(safeSlotIndex);
    }
    if (safeSlotIndex < setSize - 1) {
      playChime("ding");
      triggerBuddyReaction("happy");
      setSlotIndex(safeSlotIndex + 1);
      setCardIndex((i) => Math.min(finalFilteredWords.length - 1, i + 1));
    } else {
      startSetCelebration(safeSetIndex + 1);
    }
  };

  const handleNextSet = () => {
    playChime("pop");
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    setShowConfetti(false);
    setSetCompleted(false);
    setSlotIndex(0);
    if (safeSetIndex + 1 < microSets.length) {
      setSetIndex(safeSetIndex + 1);
    } else {
      setSetIndex(0);
      setStampedSlots(Array((microSets[0] ?? []).length).fill(false));
    }
  };

  const handleReplaySet = () => {
    playChime("pop");
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    setShowConfetti(false);
    setSetCompleted(false);
    setSlotIndex(0);
    setStampedSlots(Array(setSize).fill(false));
  };

  const effectiveBuddyMood: BuddyMood =
    setCompleted && showConfetti
      ? "celebrate"
      : isCardAudioPlaying
      ? "listening"
      : buddyReaction;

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

  const isDistractionFreeSession =
    vocabTab === "textbook" &&
    viewMode === "flashcard" &&
    finalFilteredWords.length > 0;

  const sessionContextLabel = useMemo(() => {
    const gradeLabel = selectedGrade === "all" ? "전체 학년" : `${selectedGrade}학년`;
    const pubLabel =
      selectedPublisher !== "all" && isTextbookGrade
        ? formatPublisherLabel(selectedGrade as Grade, selectedPublisher)
        : "전체 교과서";
    const lessonPart = activeSingleLesson
      ? activeSingleLesson.lesson === 0
        ? ` · ${activeSingleLesson.title}`
        : ` · L${activeSingleLesson.lesson}`
      : "";
    const catPart =
      selectedCategory !== "All" ? ` · ${activeCategoryDisplay.label}` : "";
    return `${gradeLabel} · ${pubLabel}${lessonPart}${catPart} (${finalFilteredWords.length}단어)`;
  }, [
    selectedGrade,
    selectedPublisher,
    isTextbookGrade,
    activeSingleLesson,
    selectedCategory,
    activeCategoryDisplay.label,
    finalFilteredWords.length,
  ]);

  return (
    <div
      className={`${
        isDistractionFreeSession ? "space-y-2.5" : "space-y-4"
      } animate-bounce-in`}
    >
      {/* ───────────────────────────────────────────────────────────── */}
      {/* TIER 1: Compact Header + Top-Level Mode Tabs (hidden in 세트 학습) */}
      {/* ───────────────────────────────────────────────────────────── */}
      {!isDistractionFreeSession && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-100/90 via-orange-100/75 to-rose-100/65 border border-amber-200/90 px-4 py-3 sm:px-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/90 border border-amber-200 flex items-center justify-center text-xl shadow-2xs shrink-0">
              🎒
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-normal text-amber-950 tracking-tight leading-snug break-keep">
                {ui.vocabPage.headerTitle(selectedGrade)}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Top-level segmented mode switch: Textbook Key Words vs Support Words */}
            <div className="inline-flex items-center p-1 rounded-xl bg-white/85 border border-amber-200/90 shadow-2xs">
              <button
                type="button"
                onClick={() => {
                  setVocabTab("textbook");
                  setCardIndex(0);
                }}
                className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-all ${
                  vocabTab === "textbook"
                    ? "bg-amber-500 text-white shadow-2xs"
                    : "text-amber-950 hover:bg-amber-50"
                }`}
              >
                교과서 단어 ({gradeFilteredWords.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setVocabTab("support");
                  setCardIndex(0);
                }}
                className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm whitespace-nowrap cursor-pointer transition-all ${
                  vocabTab === "support"
                    ? "bg-teal-600 text-white shadow-2xs"
                    : "text-teal-900 hover:bg-teal-50"
                }`}
              >
                문장 필수 단어 ({baseSupportWords.length})
              </button>
            </div>

            {/* Shortcut to My Word Collections */}
            <button
              onClick={() => setView("myset")}
              className="h-10 bg-white/95 hover:bg-white text-amber-950 border border-amber-300 text-xs sm:text-sm px-3.5 rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Star size={14} className="text-amber-500 fill-amber-400" />
              <span>
                {ui.vocabPage.myWordbookBtn(collections ? collections.length : 1, starredIds.size)}
              </span>
              <ChevronRight size={14} className="text-amber-600" />
            </button>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* TIER 2: Unified Flat Filter & View Toolbar Strip              */}
      {/* ───────────────────────────────────────────────────────────── */}
      {vocabTab === "textbook" ? (
        <>
          {!isDistractionFreeSession && (
            <div className="bg-white rounded-2xl border border-amber-200/80 shadow-xs p-3 sm:p-3.5 space-y-2.5">
            {/* Row A: Search + Topic toggle + Flip All + Grid/Focus */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
              <div className="relative w-full md:max-w-sm">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCardIndex(0);
                  }}
                  placeholder={ui.vocabPage.searchPlaceholder}
                  className="w-full h-10 pl-9 pr-8 rounded-xl bg-amber-50/50 border border-amber-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                    title="검색어 지우기"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                {/* Compact Topic Filter Toggle (starts collapsed) */}
                <button
                  type="button"
                  onClick={() => setIsTopicOpen((open) => !open)}
                  aria-expanded={isTopicOpen}
                  className={`h-10 inline-flex items-center gap-1.5 px-3 rounded-xl text-xs sm:text-sm border cursor-pointer transition-colors whitespace-nowrap ${
                    isTopicOpen || selectedCategory !== "All"
                      ? "bg-amber-100 text-amber-950 border-amber-300"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50"
                  }`}
                >
                  <Filter size={14} className="text-amber-600" />
                  <span>
                    {selectedCategory === "All"
                      ? `주제 (${visibleTopicCount})`
                      : `${activeCategoryDisplay.emoji} ${activeCategoryDisplay.label}`}
                  </span>
                  {isTopicOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>

                {/* Global Deck Flip Button */}
                <button
                  onClick={() => setGlobalFlipped((prev) => !prev)}
                  className={`h-10 flex items-center gap-1.5 px-3 rounded-xl text-xs sm:text-sm transition-all border cursor-pointer whitespace-nowrap ${
                    globalFlipped
                      ? "bg-amber-500 text-white border-amber-600"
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

                {/* Listen-first mask toggle */}
                <ListenFirstToggle />

                {/* Micro-Session vs Full Grid Toggle */}
                <div className="inline-flex items-center p-0.5 rounded-xl bg-amber-50/90 border border-amber-200">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`h-8 flex items-center gap-1 px-2.5 rounded-lg text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap ${
                      viewMode === "grid"
                        ? "bg-white text-amber-950 border border-amber-200 shadow-2xs font-bold"
                        : "text-slate-600 hover:text-amber-950"
                    }`}
                  >
                    <LayoutGrid size={13} />
                    <span>전체 보기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("flashcard")}
                    className={`h-8 flex items-center gap-1 px-3 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap ${
                      viewMode === "flashcard"
                        ? "bg-amber-500 text-white shadow-2xs"
                        : "bg-amber-500 hover:bg-amber-600 text-white shadow-2xs"
                    }`}
                  >
                    <Layers size={13} />
                    <span>세트 학습</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Row B: Flat Textbook Lesson Strip (when a grade 3–6 textbook is active) */}
            {isTextbookGrade && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-amber-100/80">
                <div className="inline-flex items-center gap-1.5 shrink-0">
                  <BookOpen size={14} className="text-sky-600 shrink-0" />
                  <span
                    className={`px-2.5 py-1 rounded-lg border text-xs whitespace-nowrap ${
                      activePublisherObj
                        ? activePublisherObj.activeClass
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    {formatPublisherLabel(selectedGrade as Grade, selectedPublisher)}
                  </span>
                </div>

                {selectedPublisher !== "all" ? (
                  <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => handleLessonChange("all")}
                      className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer shrink-0 transition-colors ${
                        selectedLessonNo === "all"
                          ? "bg-sky-600 text-white border-sky-700"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                      }`}
                    >
                      전체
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
                          className={`px-2.5 py-1 rounded-lg border text-xs cursor-pointer shrink-0 transition-colors ${
                            selectedLessonNo === l.lesson
                              ? "bg-sky-600 text-white border-sky-700 font-bold"
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 font-semibold"
                          }`}
                        >
                          {chipLabel}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <span className="text-xs text-slate-500 flex-1">
                    전체 {activePublishers.length}종 통합 · {finalFilteredWords.length}단어
                  </span>
                )}

                <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                  {selectedPublisher !== "all" && (
                    <span className="text-xs text-slate-500 whitespace-nowrap">
                      {finalFilteredWords.length}단어
                    </span>
                  )}
                  {textbookMissingWords.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowMissingWords((open) => !open)}
                      aria-expanded={showMissingWords}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-xs text-sky-900 cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 size={12} className="text-sky-600" />
                      <span>추가 단어 ({textbookMissingWords.length})</span>
                      {showMissingWords ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                  )}
                  {onOpenTextbookPicker && (
                    <button
                      type="button"
                      onClick={onOpenTextbookPicker}
                      className="inline-flex items-center gap-1 text-xs text-sky-800 px-2.5 py-1 rounded-lg bg-white border border-sky-200 cursor-pointer hover:bg-sky-50 whitespace-nowrap"
                    >
                      <span>교과서 변경</span>
                    </button>
                  )}
                </div>

                {/* Collapsible Extra Key Words Chip Drawer */}
                {textbookMissingWords.length > 0 && showMissingWords && (
                  <div className="w-full flex flex-wrap gap-1.5 pt-2 border-t border-sky-100">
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
                              : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50 hover:border-sky-300"
                          }`}
                        >
                          <Volume2
                            size={12}
                            className={activeMissingWord === mw ? "text-white" : "text-sky-600"}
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
                                activeMissingWord === mw ? "text-sky-100" : "text-slate-500"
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
            )}

            {/* Collapsible Topic Category Grid (Scoped to active Grade / Textbook) */}
            {isTopicOpen && (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-2 border-t border-amber-100/80">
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
                        <span className="text-base shrink-0">{theme.icon}</span>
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
          )}

          {/* Content Rendering: Grid vs Flashcard Mode */}
          {finalFilteredWords.length === 0 ? (
            <div className="bg-white rounded-3xl border border-amber-100 p-12 text-center space-y-3 shadow-xs">
              <div className="text-5xl">🔍</div>
              <h3 className="text-lg font-normal text-amber-950">
                선택한 조건의 단어가 없습니다.
              </h3>
              <p className="text-sm text-slate-500">
                출판사 필터나 주제 카테고리를 &lsquo;전체&rsquo;로 변경해 보세요!
              </p>
              <button
                onClick={() => {
                  setSearchQuery("");
                  handlePublisherChange("all");
                  setSelectedCategory("All");
                }}
                className="px-4 py-2 bg-amber-50 text-amber-900 border border-amber-200 rounded-xl text-sm hover:bg-amber-100 transition-colors cursor-pointer"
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
            /* Focused 3–4 Item Micro-Session View (Above-the-fold, zero scrolling) */
            <div className="flex flex-col items-center gap-2 py-0.5">
              {/* Ultra-Compact Top Study Bar */}
              <div className="w-full max-w-2xl flex items-center justify-between gap-2 bg-white/95 rounded-2xl border border-amber-200/90 px-3 py-1.5 shadow-2xs">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className="h-8 px-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-950 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    <ChevronLeft size={14} />
                    <span>전체 보기</span>
                  </button>
                  <span
                    className="text-xs sm:text-sm font-bold text-slate-700 truncate"
                    title={sessionContextLabel}
                  >
                    {sessionContextLabel}
                  </span>
                </div>
                <div className="shrink-0">
                  <ListenFirstToggle />
                </div>
              </div>

              {/* Compact Progress Bar + 4-Slot Stamp Bar + AnimalBuddy Companion */}
              <div className="w-full max-w-2xl">
                <MicroSessionBar
                  compact
                  setIndex={safeSetIndex}
                  totalSets={microSets.length}
                  itemIndex={safeSlotIndex}
                  itemsInSet={setSize}
                  completedSlots={normalizedStampedSlots}
                  buddyAnimal={buddyAnimal}
                  buddyMood={effectiveBuddyMood}
                  buddyBubble={buddyBubble}
                  buddyBubbleKey={buddyBubbleKey}
                  canSwapBuddy={canSwapBuddy}
                  onSwapBuddy={swapBuddy}
                  onSelectSlot={(idx) => {
                    playChime("pop");
                    setSetCompleted(false);
                    setShowConfetti(false);
                    setSlotIndex(idx);
                  }}
                  accent="amber"
                />
              </div>

              {/* Flashcard OR 2-Second Micro-Set Celebration */}
              <div className="w-full max-w-2xl">
                {setCompleted ? (
                  <MicroSetCelebrationCard
                    compact
                    setNumber={safeSetIndex + 1}
                    totalSets={microSets.length}
                    itemsInSet={setSize}
                    cheerMessage={cheerMessage}
                    showConfetti={showConfetti}
                    buddyAnimal={buddyAnimal}
                    hasNextSet={safeSetIndex + 1 < microSets.length}
                    onNextSet={handleNextSet}
                    onReplaySet={handleReplaySet}
                    onSwitchToAllView={() => setViewMode("grid")}
                    minHeightClass="min-h-[350px]"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-full">
                      {activeSessionCard && (
                        <VocabCard
                          key={activeSessionCard.id}
                          word={activeSessionCard}
                          isStarred={starredIds.has(activeSessionCard.id)}
                          onToggleStar={toggleStar}
                          voiceGender={voiceGender}
                          forceFlipped={globalFlipped}
                          cardHeight="clamp(345px, 46vh, 370px)"
                          focusDisplay
                          collections={collections}
                          onToggleWordInCollection={onToggleWordInCollection}
                          onCreateCollectionWithWord={onCreateCollectionWithWord}
                          onAudioStateChange={setIsCardAudioPlaying}
                          onFlipChange={handleSessionCardFlip}
                        />
                      )}
                    </div>

                    {/* Chunky 3D Micro-Session Action Controls (fixed height, zero layout shift) */}
                    <div className="w-full flex items-center justify-between gap-2.5 sm:gap-3 min-h-[46px]">
                      <button
                        type="button"
                        onClick={handleSessionPrev}
                        disabled={safeSetIndex === 0 && safeSlotIndex === 0}
                        className="h-11 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 border-b-4 active:translate-y-0.5 active:border-b-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700 text-sm font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                        title="이전 카드"
                      >
                        <ChevronLeft size={18} />
                        <span>이전</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSessionRetry}
                        className="h-11 px-3.5 sm:px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 border-b-4 border-b-amber-300 active:translate-y-0.5 active:border-b-2 transition-all text-amber-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>다시 볼게요</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSessionNext}
                        className="h-11 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 border-2 border-indigo-700 border-b-4 border-b-indigo-800 active:translate-y-0.5 active:border-b-2 transition-all text-white text-sm font-bold inline-flex items-center gap-1 cursor-pointer shadow-xs shrink-0"
                        title={safeSlotIndex === setSize - 1 ? "세트 완료" : "다음 카드"}
                      >
                        <span>
                          {safeSlotIndex === setSize - 1 ? "세트 완료!" : "다음"}
                        </span>
                        <ChevronRight size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Compact Single-Row Set-Jump Pills (scroll horizontally when many sets) */}
              {microSets.length > 1 && (
                <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar max-w-2xl w-full justify-start sm:justify-center py-0.5">
                  {microSets.map((s, idx) => {
                    const isActive = idx === safeSetIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          playChime("pop");
                          setSetIndex(idx);
                          setSlotIndex(0);
                          setSetCompleted(false);
                          setShowConfetti(false);
                        }}
                        className={`px-2.5 h-7 rounded-xl border text-xs font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                          isActive
                            ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
                        }`}
                      >
                        {idx + 1}세트 ({s.length})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* ───────────────────────────────────────────────────────────── */
        /* TOP-LEVEL TAB 2: "문장 필수 단어" Support Words (Grades 3–6)    */
        /* ───────────────────────────────────────────────────────────── */
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border-2 border-teal-200/80 shadow-xs p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2.5">
              <div className="relative w-full md:max-w-sm">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-600"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="문장 필수 단어 또는 뜻 검색..."
                  className="w-full h-10 pl-9 pr-8 rounded-xl bg-teal-50/40 border border-teal-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:bg-white transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap shrink-0">
                {activeSupportGrade > 3 && (
                  <div className="inline-flex items-center p-0.5 rounded-xl bg-teal-50 border border-teal-200">
                    <button
                      type="button"
                      onClick={() => {
                        setIncludeEarlierSupport(false);
                        setSelectedSupportGroup("All");
                      }}
                      className={`h-8 px-3 rounded-lg text-xs cursor-pointer transition-colors whitespace-nowrap ${
                        !includeEarlierSupport
                          ? "bg-teal-600 text-white"
                          : "text-teal-900 hover:bg-teal-100/60"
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
                      className={`h-8 px-3 rounded-lg text-xs cursor-pointer transition-colors whitespace-nowrap ${
                        includeEarlierSupport
                          ? "bg-teal-600 text-white"
                          : "text-teal-900 hover:bg-teal-100/60"
                      }`}
                    >
                      3~{activeSupportGrade}학년 포함
                    </button>
                  </div>
                )}

                <button
                  onClick={() => setGlobalFlipped((prev) => !prev)}
                  className={`h-10 flex items-center gap-1.5 px-3 rounded-xl text-xs sm:text-sm transition-all border cursor-pointer whitespace-nowrap ${
                    globalFlipped
                      ? "bg-teal-600 text-white border-teal-700"
                      : "bg-white text-teal-900 border-teal-200 hover:bg-teal-50"
                  }`}
                >
                  <RotateCw
                    size={14}
                    className={globalFlipped ? "rotate-180 transition-transform" : ""}
                  />
                  <span>{globalFlipped ? ui.vocabPage.flipFrontBtn : ui.vocabPage.flipAllBtn}</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-keep">
              교과서 Key Words에는 없어도 문장을 읽고 이해하는 데 꼭 필요한 핵심 단어·표현이에요.
            </p>

            {/* Functional Group Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedSupportGroup("All")}
                className={`h-9 px-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer shrink-0 transition-colors ${
                  selectedSupportGroup === "All"
                    ? "bg-teal-600 text-white border-teal-700"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50"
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
                    className={`h-9 px-3.5 rounded-xl border text-xs sm:text-sm cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                      isSel
                        ? "bg-teal-600 text-white border-teal-700"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-teal-50"
                    }`}
                  >
                    <span>{grp.emoji}</span>
                    <span>{grp.key}</span>
                    <span
                      className={`text-[11px] px-1.5 rounded-full ${
                        isSel ? "bg-white/25 text-white" : "bg-white text-slate-500 border border-slate-200"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {filteredSupportWords.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 bg-white rounded-2xl border border-teal-100">
              검색어와 일치하는 필수 단어가 없어요.
            </div>
          ) : (
            <div className="space-y-5">
              {groupedSupportEntries.map((section) => (
                <div key={section.key} className="space-y-3">
                  <div className="flex items-center gap-2 text-base font-normal text-teal-900">
                    <span>{section.emoji}</span>
                    <span>{section.key}</span>
                    <span className="text-xs text-teal-700/80">
                      ({section.words.length})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {section.words.map((word) => (
                      <VocabCard
                        key={word.id}
                        word={word}
                        isStarred={starredIds.has(word.id)}
                        onToggleStar={toggleStar}
                        voiceGender={voiceGender}
                        forceFlipped={globalFlipped}
                        cardHeight="19.5rem"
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
    </div>
  );
}
