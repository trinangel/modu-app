"use client";

import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import {
  Volume2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Layers,
  MessageCircle,
  RotateCcw,
  BookOpen,
  GraduationCap,
  HelpCircle,
  X,
  Play,
} from "lucide-react";
import { Grade, ViewId, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";
import {
  SENTENCE_PATTERNS,
  SentencePattern,
  SentenceSlotOption,
  GRADE3_PUBLISHERS,
  GRADE5_PUBLISHERS,
  ALL_PUBLISHER_MAP,
  getPublishersForGrade,
  PublisherId,
  TextbookLessonMatch,
  vocabularyData,
} from "@/lib/data";
import { formatPublisherLabel } from "@/lib/textbookSelection";
import {
  findTextbookLesson,
  getLessonSentences,
  getPublisherLessons,
  type TextbookLesson,
} from "@/data/grade3Textbooks";
import {
  findGrade4Lesson,
  getGrade4LessonSentences,
  getGrade4PublisherLessons,
  GRADE4_TEXTBOOK_LESSONS,
  GRADE4_GRAMMAR_CATEGORIES,
  type Grade4GrammarCategory,
  type Grade4TextbookLesson,
} from "@/data/grade4Textbooks";
import {
  findGrade5Lesson,
  getGrade5LessonSentences,
  getGrade5PublisherLessons,
  GRADE5_TEXTBOOK_LESSONS,
  GRADE5_GRAMMAR_CATEGORIES,
  type Grade5GrammarCategory,
  type Grade5TextbookLesson,
} from "@/data/grade5Textbooks";
import {
  findGrade6Lesson,
  getGrade6LessonSentences,
  getGrade6PublisherLessons,
  getGrade6LessonSupportWords,
  GRADE6_TEXTBOOK_LESSONS,
  GRADE6_GRAMMAR_CATEGORIES,
  type Grade6GrammarCategory,
  type Grade6TextbookLesson,
} from "@/data/grade6Textbooks";
import { GRADE6_SUPPORT_WORD_META } from "@/data/grade6Vocab";
import {
  cleanKoreanDisplay,
  formatTeacherTipLines,
  getSentenceTypeBadge,
  getSubPatternsForCard,
  getSubPatternsForGrade4GrammarLesson,
  getSubPatternsForGrade5GrammarLesson,
  getSubPatternsForGrade6GrammarLesson,
  splitKoreanTranslation,
  translateTextbookExpression,
  type SubPatternPractice,
} from "@/lib/sentencePracticeUi";
import { getGradeUiCopy, tGrade } from "@/utils/gradeLanguage";
import QuickTipCard from "@/components/QuickTipCard";
import ListenFirstToggle from "@/components/ListenFirstToggle";
import { useListenFirst } from "@/lib/listenFirst";
import DigitalClockWidget from "@/components/DigitalClockWidget";
import { EmojiOrFlag } from "@/components/FlagIcon";
import {
  getQuickTipsForLesson,
  type LessonQuickTip,
} from "@/data/lessonQuickTips";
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
import {
  formatTimeEnglish,
  formatTimeKoreanParts,
  isSameClockTime,
  parsePresetTime,
  type ClockTime,
} from "@/lib/clockTime";

const UNIFIED_PUBLISHER_STORAGE_KEY = "modu-textbook-publisher";
const UNIFIED_LESSON_STORAGE_PREFIX = "modu-textbook-lesson-g";
const PUBLISHER_STORAGE_KEY = "modu-sentence-publisher";

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  selectedPublisher?: PublisherId | "all";
  onOpenTextbookPicker?: () => void;
  onSelectPublisher?: (pub: PublisherId | "all") => void;
  studentNickname?: string | null;
}

interface SentenceTheme {
  headerIcon: string;
  cardActive: string;
  cardHover: string;
  slotEmpty: string;
  slotFilled: string;
  chipActive: string;
  chipHover: string;
  segActive: string;
}

const GRADE_SENTENCE_THEMES: Record<Grade, SentenceTheme> = {
  3: {
    headerIcon: "bg-rose-100 text-rose-600",
    cardActive: "border-rose-300 shadow-sm",
    cardHover: "border-slate-200/90 hover:border-rose-200",
    slotEmpty: "bg-rose-50/90 text-rose-700 border-dashed border-rose-300 hover:bg-rose-100/70",
    slotFilled: "bg-rose-500 text-white border-rose-600 hover:bg-rose-600",
    chipActive: "bg-rose-500 text-white border-rose-600 shadow-xs",
    chipHover: "bg-slate-50/80 text-slate-800 border-slate-200 hover:border-rose-300 hover:bg-rose-50/60",
    segActive: "bg-rose-500 text-white shadow-xs",
  },
  4: {
    headerIcon: "bg-amber-100 text-amber-700",
    cardActive: "border-amber-300 shadow-sm",
    cardHover: "border-slate-200/90 hover:border-amber-200",
    slotEmpty: "bg-amber-50/90 text-amber-800 border-dashed border-amber-300 hover:bg-amber-100/70",
    slotFilled: "bg-amber-500 text-white border-amber-600 hover:bg-amber-600",
    chipActive: "bg-amber-500 text-white border-amber-600 shadow-xs",
    chipHover: "bg-slate-50/80 text-slate-800 border-slate-200 hover:border-amber-300 hover:bg-amber-50/60",
    segActive: "bg-amber-500 text-white shadow-xs",
  },
  5: {
    headerIcon: "bg-emerald-100 text-emerald-700",
    cardActive: "border-emerald-300 shadow-sm",
    cardHover: "border-slate-200/90 hover:border-emerald-200",
    slotEmpty: "bg-emerald-50/90 text-emerald-800 border-dashed border-emerald-300 hover:bg-emerald-100/70",
    slotFilled: "bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700",
    chipActive: "bg-emerald-600 text-white border-emerald-700 shadow-xs",
    chipHover: "bg-slate-50/80 text-slate-800 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/60",
    segActive: "bg-emerald-600 text-white shadow-xs",
  },
  6: {
    headerIcon: "bg-sky-100 text-sky-700",
    cardActive: "border-sky-300 shadow-sm",
    cardHover: "border-slate-200/90 hover:border-sky-200",
    slotEmpty: "bg-sky-50/90 text-sky-800 border-dashed border-sky-300 hover:bg-sky-100/70",
    slotFilled: "bg-sky-600 text-white border-sky-700 hover:bg-sky-700",
    chipActive: "bg-sky-600 text-white border-sky-700 shadow-xs",
    chipHover: "bg-slate-50/80 text-slate-800 border-slate-200 hover:border-sky-300 hover:bg-sky-50/60",
    segActive: "bg-sky-600 text-white shadow-xs",
  },
};

const VALID_PUBLISHER_IDS = new Set<PublisherId>(
  GRADE5_PUBLISHERS.map((p) => p.id)
);

// ── Vocabulary Lookup for Slot Chip Korean & Emoji ──────────────────────────
const VOCAB_LOOKUP = (() => {
  const m = new Map<string, { korean: string; emoji: string }>();
  for (const w of vocabularyData) {
    const key = (w.english || w.word || "").toLowerCase();
    if (key && !m.has(key)) {
      m.set(key, { korean: w.korean || w.meaning, emoji: w.emoji });
    }
  }
  return m;
})();

function formatPatternFrame(pattern: string): string {
  return pattern.replace(/___/g, "___");
}

function resolveDefaultOptionForSub(
  sub: SubPatternPractice,
  match: TextbookLessonMatch | null | undefined
): string | null {
  if (match) {
    const target = match.spokenSentence.trim().toLowerCase();
    const hit = sub.options.find(
      (o) => sub.templateEn.replace("{slot}", o.english).toLowerCase() === target
    );
    if (hit) return hit.id;
    if (
      match.defaultSlotId &&
      sub.options.some((o) => o.id === match.defaultSlotId)
    ) {
      return match.defaultSlotId;
    }
  }
  return sub.defaultOptionId ?? null;
}

interface LessonGroupItem {
  groupKey: string;
  pattern: SentencePattern;
  match: TextbookLessonMatch;
}

interface VariantGroup {
  key: string;
  spokenSentence: string;
  korean: string;
  hasExplicitVariant: boolean;
  matches: TextbookLessonMatch[];
}

function groupTextbookVariants(
  matches: TextbookLessonMatch[] | undefined
): VariantGroup[] {
  if (!matches || matches.length === 0) return [];
  const groups = new Map<string, VariantGroup>();
  for (const m of matches) {
    if (!m.isVariant) continue;
    const key = m.spokenSentence.trim().toLowerCase();
    const existing = groups.get(key);
    if (existing) {
      existing.matches.push(m);
      if (m.isExplicitVariant) existing.hasExplicitVariant = true;
    } else {
      groups.set(key, {
        key,
        spokenSentence: m.spokenSentence,
        korean: m.korean,
        hasExplicitVariant: Boolean(m.isExplicitVariant),
        matches: [m],
      });
    }
  }
  return [...groups.values()];
}

export default function SentencesModule({
  grade,
  selectedPublisher: selectedPublisherProp,
  onOpenTextbookPicker,
  onSelectPublisher,
  studentNickname = null,
}: Props) {
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);
  const theme = GRADE_SENTENCE_THEMES[grade] ?? GRADE_SENTENCE_THEMES[3];

  const gradePatterns = useMemo(
    () => SENTENCE_PATTERNS.filter((p) => p.grade === grade),
    [grade]
  );

  const hasTextbookMapping = useMemo(
    () => gradePatterns.some((p) => (p.textbookMatches?.length ?? 0) > 0),
    [gradePatterns]
  );

  const [sectionMode, setSectionMode] = useState<"patterns" | "grammar">(
    "patterns"
  );
  const [internalPublisher, setInternalPublisher] = useState<
    PublisherId | "all"
  >("all");
  const selectedPublisher = selectedPublisherProp ?? internalPublisher;
  const [selectedLessonNo, setSelectedLessonNo] = useState<number | "all">(
    "all"
  );
  const [grammarCategory, setGrammarCategory] = useState<
    Grade4GrammarCategory | Grade5GrammarCategory | Grade6GrammarCategory | "all"
  >("all");
  const [showTipPopover, setShowTipPopover] = useState<boolean>(false);
  const [previewAllLessonTips, setPreviewAllLessonTips] =
    useState<boolean>(false);
  const [openLessonSupportWords, setOpenLessonSupportWords] = useState<
    Record<string, boolean>
  >({});
  const [openGrammarNotes, setOpenGrammarNotes] = useState<
    Record<string, boolean>
  >({});
  const [grammarSlots, setGrammarSlots] = useState<
    Record<string, string | null>
  >({});
  const [selectedLessonByPattern, setSelectedLessonByPattern] = useState<
    Record<string, number | null>
  >({});
  const [collapsedLessons, setCollapsedLessons] = useState<
    Record<string, boolean>
  >({});
  const [openVariants, setOpenVariants] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(
    gradePatterns[0]?.id || null
  );
  const [selectedSlots, setSelectedSlots] = useState<
    Record<string, string | null>
  >({});
  const [clockTimes, setClockTimes] = useState<Record<string, ClockTime>>({});
  const [clockMinuteSteps, setClockMinuteSteps] = useState<Record<string, 1 | 5>>({});
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);
  const [listenFirst] = useListenFirst();
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());
  useEffect(() => {
    setRevealedCards(new Set());
  }, [listenFirst]);

  // Day 4 micro-session & AnimalBuddy companion state (Sentence Patterns)
  const [layoutMode, setLayoutMode] = useState<"session" | "all">("all");
  const { animal: buddyAnimal, swap: swapBuddy, canSwap: canSwapBuddy } =
    useAnimalBuddy(studentNickname);
  const [sessionSetIndex, setSessionSetIndex] = useState<number>(0);
  const [sessionSlotIndex, setSessionSlotIndex] = useState<number>(0);
  const [sessionStamped, setSessionStamped] = useState<boolean[]>([]);
  const [sessionSetCompleted, setSessionSetCompleted] = useState<boolean>(false);
  const [sessionShowConfetti, setSessionShowConfetti] = useState<boolean>(false);
  const [sessionCheer, setSessionCheer] = useState<string>("");
  const [buddyReaction, setBuddyReaction] = useState<"idle" | "happy" | "retry">("idle");
  const [buddyBubble, setBuddyBubble] = useState<string | null>(null);
  const [buddyBubbleKey, setBuddyBubbleKey] = useState<number>(0);
  const [openSessionRef, setOpenSessionRef] = useState<boolean>(false);
  const lastPraiseRef = useRef<string | null>(null);
  const lastRetryRef = useRef<string | null>(null);
  const lastCheerRef = useRef<string | null>(null);
  const reactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confettiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    };
  }, []);

  const hasGrammarSection = grade === 4 || grade === 5 || grade === 6;
  const activePublishers = useMemo(
    () => (grade === 5 || grade === 6 ? GRADE5_PUBLISHERS : GRADE3_PUBLISHERS),
    [grade]
  );

  const urlReadyRef = useRef(false);
  const prevGradeRef = useRef<Grade>(grade);

  // Restore sectionMode (patterns | grammar) and explicit study view from URL on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const viewParam = params.get("view");
    if (mode === "grammar" && (grade === 4 || grade === 5 || grade === 6)) {
      setSectionMode("grammar");
    } else if (mode === "patterns") {
      setSectionMode("patterns");
    }
    if (viewParam === "session" || viewParam === "study") {
      setLayoutMode("session");
    } else {
      setLayoutMode("all");
    }
    urlReadyRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist sectionMode and explicit study view in URL query params via replaceState
  useEffect(() => {
    if (!urlReadyRef.current || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") !== "sentences") return;
    if (hasGrammarSection) {
      url.searchParams.set("mode", sectionMode);
    } else {
      url.searchParams.delete("mode");
    }
    if ((!hasGrammarSection || sectionMode === "patterns") && layoutMode === "session") {
      url.searchParams.set("view", "session");
    } else {
      url.searchParams.delete("view");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [sectionMode, hasGrammarSection, layoutMode]);

  // Hydrate unified textbook publisher & per-grade lesson preference cleanly after mount
  useEffect(() => {
    if (prevGradeRef.current !== grade) {
      prevGradeRef.current = grade;
      if (grade < 4) setSectionMode("patterns");
    }
    setGrammarCategory("all");
    setShowTipPopover(false);
    setPreviewAllLessonTips(false);
    setOpenLessonSupportWords({});
    setOpenGrammarNotes({});
    setGrammarSlots({});
    setCollapsedLessons({});
    setOpenVariants({});
    setSelectedLessonByPattern({});
    setSelectedSlots({});

    const validPubs = getPublishersForGrade(grade);
    let savedPub: PublisherId | "all" = "all";
    let savedLesson: number | "all" = "all";

    if (selectedPublisherProp !== undefined) {
      savedPub =
        selectedPublisherProp !== "all" &&
        validPubs.some((p) => p.id === selectedPublisherProp)
          ? selectedPublisherProp
          : "all";
    } else {
      try {
        const rawPub =
          localStorage.getItem(UNIFIED_PUBLISHER_STORAGE_KEY) ??
          localStorage.getItem(PUBLISHER_STORAGE_KEY);
        if (
          rawPub &&
          rawPub !== "all" &&
          VALID_PUBLISHER_IDS.has(rawPub as PublisherId) &&
          validPubs.some((p) => p.id === rawPub)
        ) {
          savedPub = rawPub as PublisherId;
        }
      } catch {
        // ignore storage errors
      }
      setInternalPublisher(savedPub);
    }

    if (
      savedPub !== "all" &&
      (grade === 3 || grade === 4 || grade === 5 || grade === 6)
    ) {
      try {
        const rawLesson = localStorage.getItem(
          `${UNIFIED_LESSON_STORAGE_PREFIX}${grade}`
        );
        const parsed = rawLesson ? Number(rawLesson) : NaN;
        const lessons =
          grade === 6
            ? getGrade6PublisherLessons(savedPub)
            : grade === 5
            ? getGrade5PublisherLessons(savedPub)
            : grade === 4
            ? getGrade4PublisherLessons(savedPub)
            : getPublisherLessons(savedPub).filter((l) => l.lesson > 0);
        if (Number.isFinite(parsed) && lessons.some((l) => l.lesson === parsed)) {
          savedLesson = parsed;
        }
      } catch {
        // ignore storage errors
      }
    }
    setSelectedLessonNo(savedLesson);
  }, [grade, selectedPublisherProp]);

  // Reset per-lesson transient overrides when publisher/lesson filters change
  useEffect(() => {
    setCollapsedLessons({});
    setSelectedLessonByPattern({});
    setSelectedSlots({});
  }, [selectedPublisher, selectedLessonNo]);

  // Lesson list for the inline Lesson Chip Bar (Grades 3, 4, 5 & 6)
  const publisherLessons = useMemo(() => {
    if (selectedPublisher === "all") return [];
    if (grade === 6) {
      return getGrade6PublisherLessons(selectedPublisher).map((l) => ({
        lesson: l.lesson,
        title: l.title,
      }));
    }
    if (grade === 5) {
      return getGrade5PublisherLessons(selectedPublisher).map((l) => ({
        lesson: l.lesson,
        title: l.title,
      }));
    }
    if (grade === 4) {
      return getGrade4PublisherLessons(selectedPublisher).map((l) => ({
        lesson: l.lesson,
        title: l.title,
      }));
    }
    if (grade === 3) {
      return getPublisherLessons(selectedPublisher)
        .filter((l) => l.lesson > 0)
        .map((l) => ({
          lesson: l.lesson,
          title: l.title,
        }));
    }
    return [];
  }, [grade, selectedPublisher]);

  // When a specific publisher is selected (Grade 3 or 4), flatten into exact L1, L2... lesson groups
  const lessonGroups = useMemo<LessonGroupItem[]>(() => {
    if (selectedPublisher === "all" || !hasTextbookMapping) return [];
    const items: LessonGroupItem[] = [];
    for (const p of gradePatterns) {
      for (const m of p.textbookMatches ?? []) {
        if (m.publisherId !== selectedPublisher) continue;
        if (selectedLessonNo !== "all" && m.lessonOrder !== selectedLessonNo) {
          continue;
        }
        items.push({
          groupKey: `${p.id}::${m.publisherId}::L${m.lessonOrder}`,
          pattern: p,
          match: m,
        });
      }
    }
    items.sort((a, b) => a.match.lessonOrder - b.match.lessonOrder);
    return items;
  }, [gradePatterns, hasTextbookMapping, selectedPublisher, selectedLessonNo]);

  // Keep a visible pattern expanded in All-publishers canonical view
  useEffect(() => {
    setExpanded((prev) => {
      if (prev && gradePatterns.some((p) => p.id === prev)) return prev;
      return gradePatterns[0]?.id || null;
    });
  }, [gradePatterns]);

  const grammarSourceLessons = useMemo<
    (Grade4TextbookLesson | Grade5TextbookLesson | Grade6TextbookLesson)[]
  >(() => {
    const base =
      grade === 6
        ? GRADE6_TEXTBOOK_LESSONS
        : grade === 5
        ? GRADE5_TEXTBOOK_LESSONS
        : GRADE4_TEXTBOOK_LESSONS;
    return base.filter((l) => {
      if (selectedPublisher !== "all" && l.publisherId !== selectedPublisher)
        return false;
      if (selectedLessonNo !== "all" && l.lesson !== selectedLessonNo)
        return false;
      return true;
    });
  }, [grade, selectedPublisher, selectedLessonNo]);

  const activeGrammarCategories = useMemo(
    () =>
      grade === 6
        ? GRADE6_GRAMMAR_CATEGORIES
        : grade === 5
        ? GRADE5_GRAMMAR_CATEGORIES
        : GRADE4_GRAMMAR_CATEGORIES,
    [grade]
  );

  const grammarCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: grammarSourceLessons.length };
    for (const l of grammarSourceLessons) {
      counts[l.grammarCategory] = (counts[l.grammarCategory] ?? 0) + 1;
    }
    return counts;
  }, [grammarSourceLessons]);

  const filteredGrammarLessons = useMemo(() => {
    if (grammarCategory === "all") return grammarSourceLessons;
    return grammarSourceLessons.filter(
      (l) => l.grammarCategory === grammarCategory
    );
  }, [grammarSourceLessons, grammarCategory]);

  // Lookup matching Grade 4/5 SentencePattern + TextbookLessonMatch for each lesson
  const linkedPatternByLessonKey = useMemo(() => {
    const map = new Map<
      string,
      { pattern: SentencePattern; match: TextbookLessonMatch }
    >();
    if (grade !== 4 && grade !== 5 && grade !== 6) return map;
    for (const p of gradePatterns) {
      for (const m of p.textbookMatches ?? []) {
        map.set(`${m.publisherId}-${m.lessonOrder}`, { pattern: p, match: m });
      }
    }
    return map;
  }, [grade, gradePatterns]);

  const speak = useCallback(
    (text: string, id: string, opts?: { preferBrowserTts?: boolean }) => {
      setActiveSpeech(id);
      speakText(text, {
        rate: 0.85,
        isPatternSentence: !opts?.preferBrowserTts,
        preferBrowserTts: opts?.preferBrowserTts,
        onEnd: () => setActiveSpeech(null),
        onError: () => setActiveSpeech(null),
      });
    },
    []
  );

  const speakWord = useCallback((text: string, id: string) => {
    setActiveSpeech(id);
    speakText(text, {
      rate: 0.85,
      onEnd: () => setActiveSpeech(null),
      onError: () => setActiveSpeech(null),
    });
  }, []);

  const handleSelectGlobalPublisher = (pubId: PublisherId | "all") => {
    const nextPub =
      pubId !== "all" && selectedPublisher === pubId ? "all" : pubId;
    if (onSelectPublisher) {
      onSelectPublisher(nextPub);
    } else {
      setInternalPublisher(nextPub);
    }
    setSelectedLessonNo("all");
    setGrammarCategory("all");
    setPreviewAllLessonTips(false);
    try {
      localStorage.setItem(UNIFIED_PUBLISHER_STORAGE_KEY, nextPub);
      localStorage.setItem(PUBLISHER_STORAGE_KEY, nextPub);
      localStorage.setItem(`${UNIFIED_LESSON_STORAGE_PREFIX}${grade}`, "all");
    } catch {
      // ignore storage errors
    }
  };

  const handleSelectGlobalLesson = (lessonNo: number | "all") => {
    const nextLesson =
      lessonNo !== "all" && selectedLessonNo === lessonNo ? "all" : lessonNo;
    setSelectedLessonNo(nextLesson);
    setGrammarCategory("all");
    try {
      localStorage.setItem(
        `${UNIFIED_LESSON_STORAGE_PREFIX}${grade}`,
        String(nextLesson)
      );
    } catch {
      // ignore storage errors
    }
  };

  const handleToggleCardLesson = (pattern: SentencePattern, mIdx: number) => {
    const isAlreadyActive = selectedLessonByPattern[pattern.id] === mIdx;
    setSelectedLessonByPattern((prev) => ({
      ...prev,
      [pattern.id]: isAlreadyActive ? null : mIdx,
    }));
    setSelectedSlots((prev) => {
      const next = { ...prev };
      const prefix = `${pattern.id}::`;
      for (const k of Object.keys(next)) {
        if (k.startsWith(prefix)) delete next[k];
      }
      return next;
    });
    if (!isAlreadyActive) setExpanded(pattern.id);
  };

  const renderSentenceTypeCard = ({
    cardId,
    sub,
    defaultMatch,
    slotMap,
    setSlotMap,
    speechPrefix,
    tipNode,
    onSlotSelect,
    onSlotClear,
    focusDisplay = false,
  }: {
    cardId: string;
    sub: SubPatternPractice;
    defaultMatch?: TextbookLessonMatch | null;
    slotMap: Record<string, string | null>;
    setSlotMap: React.Dispatch<
      React.SetStateAction<Record<string, string | null>>
    >;
    speechPrefix: string;
    tipNode?: React.ReactNode;
    onSlotSelect?: () => void;
    onSlotClear?: () => void;
    focusDisplay?: boolean;
  }) => {
    const defaultOptId = resolveDefaultOptionForSub(sub, defaultMatch);
    const activeOptId =
      slotMap[cardId] !== undefined ? slotMap[cardId] : defaultOptId;
    const activeOption =
      sub.options.find((o) => o.id === activeOptId) ?? null;

    // Interactive digital clock widget for Grades 4 & 5 time-telling cards
    const isClockCard =
      (grade === 4 || grade === 5) &&
      (sub.id === "its-clock" || sub.id === "g5-routine-at");
    const clockKind: "its" | "routine" =
      sub.id === "g5-routine-at" ? "routine" : "its";
    const isCustomClockActive = isClockCard && activeOptId === "__clock__";
    const activeClockTime: ClockTime =
      clockTimes[cardId] ??
      parsePresetTime(activeOption?.english ?? sub.options[0]?.english ?? "") ?? {
        hour: 8,
        minute: 20,
      };
    const activeMinuteStep: 1 | 5 =
      grade === 5 ? clockMinuteSteps[cardId] ?? 5 : 5;

    const slotDisplayText = isCustomClockActive
      ? formatTimeEnglish(activeClockTime.hour, activeClockTime.minute)
      : activeOption
      ? activeOption.english
      : null;
    const koreanParts = isCustomClockActive
      ? formatTimeKoreanParts(activeClockTime.hour, activeClockTime.minute, clockKind)
      : splitKoreanTranslation(sub, activeOption);

    const spoken = isCustomClockActive
      ? sub.templateEn.replace(
          "{slot}",
          formatTimeEnglish(activeClockTime.hour, activeClockTime.minute)
        )
      : activeOption
      ? sub.templateEn.replace("{slot}", activeOption.english)
      : sub.templateEn.replace("{slot}", sub.options[0]?.english ?? "");
    const speechId = `${speechPrefix}-${cardId}`;
    const isSpeaking = activeSpeech === speechId;
    const parts = sub.templateEn.split("{slot}");
    const beforeSlot = (parts[0] ?? "").trimEnd();
    const afterRaw = parts[1] ?? "";
    const afterMatch = afterRaw.match(/^([.,?!;:]+)(.*)$/);
    const leadingPunct = afterMatch ? afterMatch[1] : "";
    const trailingAfter = (afterMatch ? afterMatch[2] : afterRaw).trimStart();
    const badge = getSentenceTypeBadge(sub);
    const isMasked = listenFirst && !revealedCards.has(cardId);
    const revealCard = () =>
      setRevealedCards((prev) => new Set(prev).add(cardId));

    const handleClockChange = (nextTime: ClockTime) => {
      setClockTimes((prev) => ({ ...prev, [cardId]: nextTime }));
      const matchingPreset = sub.options.find((opt) =>
        isSameClockTime(parsePresetTime(opt.english), nextTime)
      );
      setSlotMap((prev) => ({
        ...prev,
        [cardId]: matchingPreset ? matchingPreset.id : "__clock__",
      }));
      onSlotSelect?.();
    };

    return (
      <div
        key={cardId}
        className={`bg-white rounded-2xl border border-slate-200/90 hover:border-amber-200/90 shadow-2xs transition-colors ${
          focusDisplay ? "p-7 sm:p-8 space-y-5" : "p-4 sm:p-5 space-y-3"
        }`}
      >
        {/* Small sentence-type badge + role */}
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-lg border text-[11px] font-bold ${badge.badgeClass}`}
          >
            {badge.label}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {sub.shortLabelKo}
          </span>
          {tipNode}
        </div>

        {/* Hero Interactive Sentence + Single Audio Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="relative">
            <div
              onClick={isMasked ? revealCard : undefined}
              className={`${
                focusDisplay ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
              } font-bold text-slate-900 leading-snug flex flex-wrap items-center gap-x-2 gap-y-1.5 font-english rounded-xl transition-[filter,background-color,box-shadow] ${
                isMasked ? "blur-md select-none cursor-pointer" : ""
              } ${
                isSpeaking
                  ? "bg-blue-50/80 ring-2 ring-blue-300 motion-safe:animate-pulse"
                  : ""
              }`}
              style={{ fontFamily: "'Fredoka', sans-serif" }}
            >
              {beforeSlot && (
                <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-900 border-b-4 border-teal-300">
                  {beforeSlot}
                </span>
              )}
              <span className="inline-flex items-baseline">
                <button
                  type="button"
                  onClick={() => {
                    if (slotDisplayText) {
                      setSlotMap((prev) => ({ ...prev, [cardId]: null }));
                      onSlotClear?.();
                    }
                  }}
                  title={
                    slotDisplayText
                      ? "눌러서 빈칸 비우기"
                      : "아래 단어 칩을 눌러 채워보세요"
                  }
                  className={`inline-flex items-center px-3.5 py-0.5 rounded-2xl border-2 transition-all cursor-pointer ${
                    slotDisplayText
                      ? "bg-amber-100 border-amber-400 text-amber-950"
                      : "bg-amber-50/70 border-dashed border-amber-300 text-amber-700"
                  }`}
                >
                  <span>{slotDisplayText ?? "___"}</span>
                </button>
                {leadingPunct && (
                  <span className="text-teal-700">{leadingPunct}</span>
                )}
              </span>
              {trailingAfter && (
                <span className="px-2 py-0.5 rounded-lg bg-teal-50 text-teal-900 border-b-4 border-teal-300">
                  {trailingAfter}
                </span>
              )}
            </div>
            {isMasked && (
              <button
                type="button"
                onClick={revealCard}
                className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-700 cursor-pointer"
              >
                듣고 맞춰보세요 · 눌러서 정답 보기
              </button>
            )}
            </div>

            <div
              className={`font-medium leading-relaxed break-keep ${
                focusDisplay
                  ? "text-lg sm:text-xl mt-2.5 min-h-[2.25rem]"
                  : "text-sm sm:text-base mt-1.5 min-h-[1.75rem]"
              }`}
            >
              {koreanParts.before && (
                <span className="text-teal-700/90">{koreanParts.before}</span>
              )}
              {koreanParts.slot !== null ? (
                <span className="inline px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-800 font-semibold border-b-2 border-amber-300/90">
                  {koreanParts.slot}
                </span>
              ) : (
                <span
                  className={`inline-block px-2 py-0.5 mx-0.5 rounded-md bg-amber-50/75 text-amber-700 border border-dashed border-amber-300 font-semibold align-baseline ${
                    focusDisplay ? "text-base sm:text-lg" : "text-xs sm:text-sm"
                  }`}
                >
                  [ ___ ]
                </span>
              )}
              {koreanParts.after && (
                <span className="text-teal-700/90">{koreanParts.after}</span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              speak(
                spoken,
                speechId,
                isCustomClockActive ? { preferBrowserTts: true } : undefined
              )
            }
            className={`modu-tactile-btn ${
              focusDisplay
                ? "px-6 py-3.5 text-base"
                : "h-10 sm:h-11 px-4 text-sm"
            } rounded-2xl flex items-center justify-center gap-2 font-bold shrink-0 cursor-pointer transition-all self-start sm:self-center ${
              isSpeaking
                ? "bg-blue-600 text-white ring-4 ring-blue-200 scale-103"
                : "bg-blue-500 hover:bg-blue-600 text-white shadow-2xs"
            }`}
          >
            <Volume2
              size={focusDisplay ? 20 : 17}
              className={isSpeaking ? "motion-safe:animate-bounce" : ""}
            />
            <span>
              {tGrade(grade, "문장 듣기", "문장 듣기", "Listen")}
            </span>
          </button>
        </div>

        {/* Interactive Editable Digital Clock Widget (Grades 4 & 5 Time Cards) */}
        {isClockCard && (
          <div>
            <DigitalClockWidget
              hour={activeClockTime.hour}
              minute={activeClockTime.minute}
              allowOneMinuteToggle={grade === 5}
              minuteStep={activeMinuteStep}
              onMinuteStepChange={(step) =>
                setClockMinuteSteps((prev) => ({ ...prev, [cardId]: step }))
              }
              onChange={handleClockChange}
              accent={grade === 5 ? "emerald" : "amber"}
            />
          </div>
        )}

        {/* Grammatically Matching Word-Swap Chips */}
        <div className={`flex flex-wrap items-center ${focusDisplay ? "gap-2.5" : "gap-2"}`}>
          {sub.options.map((opt) => {
            const isSel = activeOptId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSlotMap((prev) => ({ ...prev, [cardId]: opt.id }));
                  if (isClockCard) {
                    const parsed = parsePresetTime(opt.english);
                    if (parsed) {
                      setClockTimes((prev) => ({ ...prev, [cardId]: parsed }));
                    }
                  }
                  speak(
                    sub.templateEn.replace("{slot}", opt.english),
                    speechId
                  );
                  onSlotSelect?.();
                }}
                className={`modu-tactile-btn ${
                  focusDisplay
                    ? "px-4 py-2 text-base gap-2"
                    : "px-3 py-1.5 text-sm gap-1.5"
                } rounded-2xl border-2 inline-flex items-center cursor-pointer font-bold transition-all ${
                  isSel ? theme.chipActive : theme.chipHover
                }`}
              >
                <EmojiOrFlag
                  value={opt.emoji}
                  className={`${focusDisplay ? "text-lg" : "text-base"} leading-none`}
                  flagClassName="w-5 h-3.5 rounded-[3px] shadow-2xs ring-1 ring-black/15 inline-block shrink-0"
                />
                <span
                  className="font-english"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {opt.english}
                </span>
                <span
                  className={`text-xs font-medium ${
                    isSel ? "text-white/90" : "text-slate-500"
                  }`}
                >
                  {opt.korean}
                </span>
              </button>
            );
          })}

          {activeOption && (
            <button
              type="button"
              onClick={() =>
                setSlotMap((prev) => ({ ...prev, [cardId]: null }))
              }
              className="h-9 px-2.5 rounded-xl text-xs text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center gap-1 cursor-pointer transition-colors"
              title="빈칸 비우기"
            >
              <RotateCcw size={13} />
              <span>비우기</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const canShowLessonQuickTip =
    selectedPublisher !== "all"
      ? selectedLessonNo !== "all" || previewAllLessonTips
      : previewAllLessonTips;

  interface SessionSentenceItem {
    id: string;
    cardId: string;
    sub: SubPatternPractice;
    defaultMatch: TextbookLessonMatch | null;
    lessonBadge?: {
      label: string;
      activeClass: string;
      title: string;
      category: string;
    };
    quickTips: LessonQuickTip[];
    scopeKey: string;
    referenceInfo?: {
      expressions: { english: string; korean: string }[];
      keyWords: string[];
      tipLines: string[];
    };
  }

  const sessionSentenceItems = useMemo<SessionSentenceItem[]>(() => {
    const items: SessionSentenceItem[] = [];
    if (selectedPublisher !== "all" && hasTextbookMapping) {
      for (const { groupKey, pattern: p, match } of lessonGroups) {
        const pub = ALL_PUBLISHER_MAP[match.publisherId];
        const subPatterns = getSubPatternsForCard(p, match, VOCAB_LOOKUP);
        const activeLessonG6: Grade6TextbookLesson | null =
          p.grade === 6
            ? findGrade6Lesson(match.publisherId, match.lessonOrder)
            : null;
        const activeLessonG5: Grade5TextbookLesson | null =
          p.grade === 5
            ? findGrade5Lesson(match.publisherId, match.lessonOrder)
            : null;
        const activeLessonG4: Grade4TextbookLesson | null =
          p.grade === 4
            ? findGrade4Lesson(match.publisherId, match.lessonOrder)
            : null;
        const activeLessonG3: TextbookLesson | null =
          p.grade === 3
            ? findTextbookLesson(match.publisherId, match.lessonOrder)
            : null;
        const activeLesson =
          activeLessonG6 ??
          activeLessonG5 ??
          activeLessonG4 ??
          activeLessonG3;
        const sentences = activeLessonG6
          ? getGrade6LessonSentences(activeLessonG6)
          : activeLessonG5
          ? getGrade5LessonSentences(activeLessonG5)
          : activeLessonG4
          ? getGrade4LessonSentences(activeLessonG4)
          : activeLessonG3
          ? getLessonSentences(activeLessonG3)
          : [];
        const expressions = sentences.map((s) => ({
          english: s,
          korean: translateTextbookExpression(s),
        }));
        const keyWords = activeLesson?.keyWords ?? [];
        const tipLines = formatTeacherTipLines(p.teacherTip);
        const lessonQuickTips = canShowLessonQuickTip
          ? getQuickTipsForLesson(p.grade, match.publisherId, match.lessonOrder)
          : [];

        subPatterns.forEach((sub, si) => {
          const cardId = `${groupKey}::${sub.id}`;
          items.push({
            id: cardId,
            cardId,
            sub,
            defaultMatch: si === 0 ? match : null,
            lessonBadge: {
              label: `${pub.shortKo} ${match.lesson}`,
              activeClass: pub.activeClass,
              title: match.title,
              category: p.curriculumCategory,
            },
            quickTips: si === 0 ? lessonQuickTips : [],
            scopeKey: `ss-${groupKey}-${si}`,
            referenceInfo:
              expressions.length > 0 || keyWords.length > 0 || tipLines.length > 0
                ? { expressions, keyWords, tipLines }
                : undefined,
          });
        });
      }
    } else {
      gradePatterns.forEach((p, pIdx) => {
        const activeLessonIdx = selectedLessonByPattern[p.id] ?? null;
        const activeMatch =
          activeLessonIdx !== null
            ? p.textbookMatches?.[activeLessonIdx] ?? null
            : null;
        const activePub = activeMatch
          ? ALL_PUBLISHER_MAP[activeMatch.publisherId]
          : null;
        const subPatterns = getSubPatternsForCard(p, activeMatch, VOCAB_LOOKUP);
        const tipLines = formatTeacherTipLines(p.teacherTip);
        const topicQuickTips = activeMatch
          ? getQuickTipsForLesson(
              p.grade,
              activeMatch.publisherId,
              activeMatch.lessonOrder
            )
          : [];
        const topicExpressions = p.examples.map((ex) => ({
          english: ex.english,
          korean: ex.korean,
        }));

        subPatterns.forEach((sub, si) => {
          const cardId = `${p.id}::topic::${sub.id}`;
          items.push({
            id: cardId,
            cardId,
            sub,
            defaultMatch: si === 0 ? activeMatch : null,
            lessonBadge: {
              label: activeMatch && activePub
                ? `${activePub.shortKo} ${activeMatch.lesson}`
                : `패턴 ${String(pIdx + 1).padStart(2, "0")}`,
              activeClass: activePub
                ? activePub.activeClass
                : "bg-slate-100 text-slate-700 border-slate-200",
              title: activeMatch ? activeMatch.title : p.pattern,
              category: p.curriculumCategory,
            },
            quickTips: si === 0 ? topicQuickTips : [],
            scopeKey: `ss-topic-${p.id}-${si}`,
            referenceInfo:
              topicExpressions.length > 0 || tipLines.length > 0
                ? { expressions: topicExpressions, keyWords: [], tipLines }
                : undefined,
          });
        });
      });
    }
    return items;
  }, [
    selectedPublisher,
    hasTextbookMapping,
    lessonGroups,
    gradePatterns,
    selectedLessonByPattern,
    canShowLessonQuickTip,
  ]);

  const sentenceMicroSets = useMemo(
    () => chunkIntoMicroSets(sessionSentenceItems, 4),
    [sessionSentenceItems]
  );
  const safeSessionSetIdx =
    sentenceMicroSets.length > 0
      ? Math.min(sessionSetIndex, sentenceMicroSets.length - 1)
      : 0;
  const activeSentenceSet = useMemo(
    () => sentenceMicroSets[safeSessionSetIdx] ?? [],
    [sentenceMicroSets, safeSessionSetIdx]
  );
  const safeSessionSlotIdx =
    activeSentenceSet.length > 0
      ? Math.min(sessionSlotIndex, activeSentenceSet.length - 1)
      : 0;
  const activeSentenceItem = activeSentenceSet[safeSessionSlotIdx] ?? null;

  const sessionFilterKey = `${grade}|${selectedPublisher}|${selectedLessonNo}|${sectionMode}`;
  const prevSessionFilterKeyRef = useRef(sessionFilterKey);
  useEffect(() => {
    if (prevSessionFilterKeyRef.current !== sessionFilterKey) {
      prevSessionFilterKeyRef.current = sessionFilterKey;
      setSessionSetIndex(0);
      setSessionSlotIndex(0);
      setSessionSetCompleted(false);
      setSessionShowConfetti(false);
      setOpenSessionRef(false);
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    }
  }, [sessionFilterKey]);

  const sessionSetSize = activeSentenceSet.length;
  const sessionIdentityKey = `${sessionFilterKey}|set:${safeSessionSetIdx}|len:${sessionSetSize}`;
  useEffect(() => {
    setSessionStamped(Array(sessionSetSize).fill(false));
    setSessionSetCompleted(false);
    setSessionShowConfetti(false);
    setOpenSessionRef(false);
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
  }, [sessionIdentityKey, sessionSetSize]);

  const normalizedSessionStamped =
    sessionStamped.length === sessionSetSize
      ? sessionStamped
      : Array(sessionSetSize).fill(false);

  const triggerSentenceBuddy = (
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

  const stampSessionSlot = (idx: number): boolean => {
    let newlyStamped = false;
    setSessionStamped((prev) => {
      const next =
        prev.length === sessionSetSize
          ? [...prev]
          : Array(sessionSetSize).fill(false);
      if (!next[idx]) {
        next[idx] = true;
        newlyStamped = true;
      }
      return next;
    });
    return newlyStamped;
  };

  const handleSentenceSlotSelect = () => {
    if (sessionSetCompleted) return;
    if (!normalizedSessionStamped[safeSessionSlotIdx]) {
      stampSessionSlot(safeSessionSlotIdx);
      playChime("ding");
    } else {
      playChime("pop");
    }
    triggerSentenceBuddy("happy");
  };

  const handleSentenceSlotClear = () => {
    if (sessionSetCompleted) return;
    playChime("boop");
    triggerSentenceBuddy("retry");
  };

  const handleSentenceSessionPrev = () => {
    playChime("pop");
    setOpenSessionRef(false);
    if (safeSessionSlotIdx > 0) {
      setSessionSlotIndex(safeSessionSlotIdx - 1);
    } else if (safeSessionSetIdx > 0) {
      const prevSet = sentenceMicroSets[safeSessionSetIdx - 1] ?? [];
      setSessionSetIndex(safeSessionSetIdx - 1);
      setSessionSlotIndex(Math.max(0, prevSet.length - 1));
    }
  };

  const handleSentenceSessionRetry = () => {
    playChime("boop");
    if (activeSentenceItem) {
      setSelectedSlots((prev) => ({
        ...prev,
        [activeSentenceItem.cardId]: null,
      }));
    }
    setSessionStamped((prev) => {
      const next =
        prev.length === sessionSetSize
          ? [...prev]
          : Array(sessionSetSize).fill(false);
      next[safeSessionSlotIdx] = false;
      return next;
    });
    triggerSentenceBuddy("retry");
  };

  const handleSentenceSessionNext = () => {
    setOpenSessionRef(false);
    if (!normalizedSessionStamped[safeSessionSlotIdx]) {
      stampSessionSlot(safeSessionSlotIdx);
    }
    if (safeSessionSlotIdx < sessionSetSize - 1) {
      playChime("ding");
      triggerSentenceBuddy("happy");
      setSessionSlotIndex(safeSessionSlotIdx + 1);
    } else {
      setSessionStamped(Array(sessionSetSize).fill(true));
      const cheer = pickSetCheer(safeSessionSetIdx + 1, lastCheerRef.current);
      lastCheerRef.current = cheer;
      setSessionCheer(cheer);
      setSessionSetCompleted(true);
      setSessionShowConfetti(true);
      playChime("ding");
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
      confettiTimerRef.current = setTimeout(() => {
        setSessionShowConfetti(false);
      }, 2000);
    }
  };

  const handleSentenceNextSet = () => {
    playChime("pop");
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    setSessionShowConfetti(false);
    setSessionSetCompleted(false);
    setSessionSlotIndex(0);
    setOpenSessionRef(false);
    if (safeSessionSetIdx + 1 < sentenceMicroSets.length) {
      setSessionSetIndex(safeSessionSetIdx + 1);
    } else {
      setSessionSetIndex(0);
      setSessionStamped(Array((sentenceMicroSets[0] ?? []).length).fill(false));
    }
  };

  const handleSentenceReplaySet = () => {
    playChime("pop");
    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    setSessionShowConfetti(false);
    setSessionSetCompleted(false);
    setSessionSlotIndex(0);
    setOpenSessionRef(false);
    setSessionStamped(Array(sessionSetSize).fill(false));
  };

  const effectiveSentenceBuddyMood: BuddyMood =
    sessionSetCompleted && sessionShowConfetti
      ? "celebrate"
      : activeSpeech !== null
      ? "listening"
      : buddyReaction;

  const isDistractionFreeSession =
    (!hasGrammarSection || sectionMode === "patterns") &&
    layoutMode === "session" &&
    sentenceMicroSets.length > 0;

  const sessionTopLabel = (() => {
    const badge = activeSentenceItem?.lessonBadge;
    if (badge) {
      if (selectedPublisher !== "all" && hasTextbookMapping) {
        const pubName = ALL_PUBLISHER_MAP[selectedPublisher].shortKo;
        const lessonPart = badge.label.startsWith(`${pubName} `)
          ? badge.label.slice(pubName.length + 1)
          : badge.label;
        return `${grade}학년 · ${pubName} · ${lessonPart} ${badge.title}`;
      }
      return `${grade}학년 · ${badge.label} · ${badge.title}`;
    }
    return `${grade}학년 · ${formatPublisherLabel(grade, selectedPublisher)}`;
  })();

  const tipCopy = tGrade(
    grade,
    "빈칸 [ ___ ]에 단어 칩을 눌러 문장을 완성하고, 듣기 버튼으로 원어민 발음을 2~3번 따라 읽어보세요.",
    "Tap a word chip to fill in the [ ___ ] blank, then listen and repeat the sentence out loud.",
    "Click any word chip to complete the sentence, listen to it aloud, and repeat at your own pace."
  );

  return (
    <div
      className={`${
        isDistractionFreeSession ? "space-y-2.5" : "space-y-4"
      } animate-bounce-in`}
    >
      {/* ── 1. Compact Inline Header & Tip Popover (hidden in 세트 학습) ── */}
      {!isDistractionFreeSession && (
      <div className="space-y-2">
        <div className="flex justify-end">
          <ListenFirstToggle />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            {hasGrammarSection ? (
              <div
                role="tablist"
                aria-label={`${grade}학년 문장 패턴 / 문법 전환`}
                className="inline-flex items-center p-1 rounded-2xl bg-white/90 border border-amber-200/90 shadow-2xs"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={sectionMode === "patterns"}
                  onClick={() => setSectionMode("patterns")}
                  className={`px-3.5 sm:px-4 h-9 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    sectionMode === "patterns"
                      ? theme.segActive
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <MessageCircle size={15} />
                  <span>{grade}학년 문장 패턴 ({gradePatterns.length})</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sectionMode === "grammar"}
                  onClick={() => setSectionMode("grammar")}
                  className={`px-3.5 sm:px-4 h-9 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                    sectionMode === "grammar"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <GraduationCap size={15} />
                  <span>
                    {grade}학년 문법 정리 (
                    {grade === 6
                      ? GRADE6_TEXTBOOK_LESSONS.length
                      : grade === 5
                      ? GRADE5_TEXTBOOK_LESSONS.length
                      : GRADE4_TEXTBOOK_LESSONS.length}
                    )
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${theme.headerIcon}`}
                >
                  <MessageCircle size={19} />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {ui.sentencesPage.headerTitle(grade)}
                </h2>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowTipPopover((v) => !v)}
              aria-expanded={showTipPopover}
              title="학습 방법 보기"
              className={`w-7 h-7 rounded-full border inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                showTipPopover
                  ? "bg-slate-800 text-white border-slate-900"
                  : "bg-white/85 text-slate-500 border-slate-200 hover:text-slate-800 hover:border-slate-300"
              }`}
            >
              <HelpCircle size={14} />
            </button>

            <span className="hidden lg:inline text-xs text-slate-500 truncate max-w-[440px]">
              {tipCopy}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {(!hasGrammarSection || sectionMode === "patterns") && (
              <div className="inline-flex items-center p-0.5 rounded-xl bg-indigo-50/90 border border-indigo-200">
                <button
                  type="button"
                  onClick={() => setLayoutMode("all")}
                  className={`h-8 px-2.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap ${
                    layoutMode === "all"
                      ? "bg-white text-indigo-950 border border-indigo-200 shadow-2xs"
                      : "text-slate-600 hover:text-indigo-950"
                  }`}
                >
                  <LayoutGrid size={12} />
                  <span>전체 보기</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode("session")}
                  className="h-8 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-all whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs"
                >
                  <Layers size={12} />
                  <span>세트 학습</span>
                </button>
              </div>
            )}

            <div className="text-xs font-semibold text-slate-500 whitespace-nowrap">
              {hasGrammarSection && sectionMode === "grammar"
                ? `${filteredGrammarLessons.length}개 단원`
                : selectedPublisher !== "all" && hasTextbookMapping
                ? `${lessonGroups.length}개 단원`
                : `${gradePatterns.length}개 패턴`}
            </div>
          </div>
        </div>

        {showTipPopover && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/95 border border-slate-200 px-4 py-2.5 text-xs sm:text-sm text-slate-700 shadow-xs animate-bounce-in">
            <span>🎧 {tipCopy}</span>
            <button
              type="button"
              onClick={() => setShowTipPopover(false)}
              className="text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer shrink-0"
              aria-label="도움말 닫기"
            >
              <X size={15} />
            </button>
          </div>
        )}
      </div>
      )}

      {/* ── 2. Unified Single-Row Filter Strip (Grades 3 & 4, hidden in 세트 학습) ── */}
      {!isDistractionFreeSession && hasTextbookMapping && (
        <div className="bg-white/85 backdrop-blur-xs rounded-2xl border border-slate-200/80 px-3 sm:px-4 py-2.5 space-y-2 shadow-2xs">
          {/* Compact Textbook Note & Header-Synced Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-slate-700">
              <BookOpen size={14} className="text-slate-500 shrink-0" />
              <span>{grade}학년 교과서</span>
              <span
                className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${
                  selectedPublisher !== "all"
                    ? ALL_PUBLISHER_MAP[selectedPublisher].activeClass
                    : "bg-slate-100 text-slate-700 border-slate-200"
                }`}
              >
                {formatPublisherLabel(grade, selectedPublisher)}
              </span>
              {selectedPublisher === "all" && (
                <span className="text-[11px] font-normal text-slate-400">
                  {activePublishers.length}종 통합 · 내 교과서를 고르면 단원별로 열려요
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {selectedPublisher !== "all" && (
                <button
                  type="button"
                  onClick={() => handleSelectGlobalPublisher("all")}
                  className="h-7 px-2.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-600 cursor-pointer transition-colors"
                >
                  전체 보기
                </button>
              )}
              {onOpenTextbookPicker && (
                <button
                  type="button"
                  onClick={onOpenTextbookPicker}
                  className="h-7 px-2.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-bold text-amber-900 inline-flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>교과서 변경</span>
                  <ChevronDown size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Inline Lesson Chip Bar (when a specific publisher is selected) */}
          {selectedPublisher !== "all" && publisherLessons.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pt-1.5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => handleSelectGlobalLesson("all")}
                className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                  selectedLessonNo === "all"
                    ? "bg-slate-700 text-white border-slate-800"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                전체 단원
              </button>
              {publisherLessons.map((l) => {
                const isSel = selectedLessonNo === l.lesson;
                return (
                  <button
                    key={l.lesson}
                    type="button"
                    title={`L${l.lesson} ${l.title}`}
                    onClick={() => handleSelectGlobalLesson(l.lesson)}
                    className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                      isSel
                        ? ALL_PUBLISHER_MAP[selectedPublisher].activeClass
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    L{l.lesson}
                    {isSel ? ` · ${l.title}` : ""}
                  </button>
                );
              })}
              {selectedLessonNo === "all" && (
                <button
                  type="button"
                  onClick={() => setPreviewAllLessonTips((prev) => !prev)}
                  aria-pressed={previewAllLessonTips}
                  className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ml-auto ${
                    previewAllLessonTips
                      ? "bg-amber-100 text-amber-950 border-amber-300"
                      : "bg-amber-50/70 text-amber-900 border-amber-200/80 hover:bg-amber-100/70"
                  }`}
                >
                  🍯 전체 단원 꿀팁 미리보기
                </button>
              )}
            </div>
          )}

          {/* Single Horizontally Scrollable Grammar Category Row (Grades 4 & 5 Grammar only, scoped counts) */}
          {hasGrammarSection && sectionMode === "grammar" && (
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pt-1.5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGrammarCategory("all")}
                className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                  grammarCategory === "all"
                    ? "bg-indigo-600 text-white border-indigo-700"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                전체 문법 ({grammarCategoryCounts.all ?? 0})
              </button>
              {activeGrammarCategories.map((gc) => {
                const count = grammarCategoryCounts[gc.id] ?? 0;
                if (count === 0 && selectedPublisher !== "all") return null;
                const isSel = grammarCategory === gc.id;
                return (
                  <button
                    key={gc.id}
                    type="button"
                    onClick={() =>
                      setGrammarCategory((prev) =>
                        prev === gc.id ? "all" : gc.id
                      )
                    }
                    className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer inline-flex items-center gap-1 shrink-0 transition-colors ${
                      isSel
                        ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-indigo-50"
                    }`}
                  >
                    <span>{gc.emoji}</span>
                    <span>{gc.labelKo}</span>
                    <span
                      className={`text-[10px] px-1.5 rounded-full ${
                        isSel
                          ? "bg-white/25 text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
              {selectedPublisher === "all" && (
                <button
                  type="button"
                  onClick={() => setPreviewAllLessonTips((prev) => !prev)}
                  aria-pressed={previewAllLessonTips}
                  className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ml-auto ${
                    previewAllLessonTips
                      ? "bg-amber-100 text-amber-950 border-amber-300"
                      : "bg-amber-50/70 text-amber-900 border-amber-200/80 hover:bg-amber-100/70"
                  }`}
                >
                  🍯 전체 단원 꿀팁 미리보기
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── 3A. Grade 4 & 5 Grammar Tab (Grouped Per Lesson, Every Sentence Type Visible) ── */}
      {hasGrammarSection && sectionMode === "grammar" && (
        <div className="space-y-5">
          {filteredGrammarLessons.map((gl) => {
            const lessonKey = `${gl.publisherId}-L${gl.lesson}`;
            const pub = ALL_PUBLISHER_MAP[gl.publisherId];
            const gCat = activeGrammarCategories.find(
              (c) => c.id === gl.grammarCategory
            );
            const linked = linkedPatternByLessonKey.get(
              `${gl.publisherId}-${gl.lesson}`
            );
            const gSubPatterns =
              grade === 6
                ? getSubPatternsForGrade6GrammarLesson(
                    gl as Grade6TextbookLesson,
                    linked?.pattern.id,
                    linked?.match,
                    VOCAB_LOOKUP
                  )
                : grade === 5
                ? getSubPatternsForGrade5GrammarLesson(
                    gl as Grade5TextbookLesson,
                    linked?.pattern.id,
                    linked?.match,
                    VOCAB_LOOKUP
                  )
                : getSubPatternsForGrade4GrammarLesson(
                    gl as Grade4TextbookLesson,
                    linked?.pattern.id,
                    linked?.match,
                    VOCAB_LOOKUP
                  );
            const sentences =
              grade === 6
                ? getGrade6LessonSentences(gl as Grade6TextbookLesson)
                : grade === 5
                ? getGrade5LessonSentences(gl as Grade5TextbookLesson)
                : getGrade4LessonSentences(gl as Grade4TextbookLesson);
            const fallbackHeroSentence = sentences[0] ?? gl.title;
            const collapseKey = `g${grade}g::${lessonKey}`;
            const isCollapsed = Boolean(collapsedLessons[collapseKey]);
            const specialNote = (gl as Grade5TextbookLesson).specialNote;
            const g6SupportWords =
              grade === 6
                ? getGrade6LessonSupportWords(gl as Grade6TextbookLesson)
                : [];
            const supportToggleKey = `g${grade}g-sw::${lessonKey}`;
            const isSupportOpen = Boolean(openLessonSupportWords[supportToggleKey]);
            const lessonQuickTips = canShowLessonQuickTip
              ? getQuickTipsForLesson(grade, gl.publisherId, gl.lesson)
              : [];

            return (
              <section
                key={lessonKey}
                className="rounded-3xl border border-slate-200/80 bg-slate-50/55 p-3.5 sm:p-4 space-y-3"
              >
                {/* Lesson Header */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setCollapsedLessons((prev) => ({
                      ...prev,
                      [collapseKey]: !isCollapsed,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCollapsedLessons((prev) => ({
                        ...prev,
                        [collapseKey]: !isCollapsed,
                      }));
                    }
                  }}
                  className="flex flex-wrap items-center justify-between gap-2 px-1 cursor-pointer select-none"
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span
                      className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${
                        selectedPublisher === gl.publisherId
                          ? pub.activeClass
                          : pub.badgeClass
                      }`}
                    >
                      {pub.shortKo} L{gl.lesson}
                    </span>
                    <span
                      className="font-bold text-slate-900 text-sm sm:text-base font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {gl.title}
                    </span>
                    {gCat && (
                      <span className="text-xs text-slate-500">
                        · {gCat.emoji} {gCat.labelKo}
                      </span>
                    )}
                    {gl.phonics && (
                      <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
                        🔤 {gl.phonics}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    {gSubPatterns.length > 0 && (
                      <span className="text-[11px] font-bold text-slate-400">
                        문장 {gSubPatterns.length}개
                      </span>
                    )}
                    <span className="w-7 h-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-slate-400">
                      {isCollapsed ? (
                        <ChevronDown size={15} />
                      ) : (
                        <ChevronUp size={15} />
                      )}
                    </span>
                  </div>
                </div>

                {!isCollapsed && (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
                    {/* Primary Grammar Rule Summary Hero (No duplicate fill-in-the-blank UI) */}
                    <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 border-l-4 border-l-indigo-500 p-4 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1.5 min-w-0">
                          <div className="text-xs sm:text-sm text-indigo-700">
                            📐 문법 포인트
                          </div>
                          <div
                            className="text-lg sm:text-xl font-bold text-indigo-950 font-english leading-snug"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {gl.grammar}
                          </div>
                          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed break-keep">
                            {gl.grammarKo}
                          </p>
                        </div>
                        {gSubPatterns.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSectionMode("patterns")}
                            className="modu-tactile-btn h-9 px-3 rounded-xl bg-white hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-xs sm:text-sm inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>문장 바꿔 말하기 →</span>
                          </button>
                        )}
                      </div>
                      {specialNote && (
                        <div className="text-xs sm:text-sm text-teal-800 bg-teal-50/80 border border-teal-200/70 rounded-xl px-3 py-2 leading-relaxed break-keep">
                          <span className="mr-1.5">🌏 문화·역사:</span>
                          <span>{specialNote}</span>
                        </div>
                      )}
                    </div>

                    {lessonQuickTips.length > 0 && (
                      <QuickTipCard
                        tips={lessonQuickTips}
                        scopeKey={`g${grade}g-${lessonKey}-${selectedLessonNo}`}
                      />
                    )}

                    {/* Clean Textbook Expressions List with Audio */}
                    {sentences.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="text-xs sm:text-sm text-slate-500">
                          교과서 표현
                        </div>
                        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/70 bg-slate-50/40 px-3.5">
                          {sentences.map((s, si) => {
                            const sid = `g4g-${lessonKey}-${si}`;
                            const isPlay = activeSpeech === sid;
                            const koText = translateTextbookExpression(s);
                            return (
                              <div
                                key={s}
                                className="py-2.5 flex items-center justify-between gap-3"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-baseline gap-x-3 gap-y-0.5 min-w-0">
                                  <span
                                    className="text-base sm:text-lg font-bold text-slate-900 font-english"
                                    style={{
                                      fontFamily: "'Fredoka', sans-serif",
                                    }}
                                  >
                                    {s}
                                  </span>
                                  {koText && (
                                    <span className="text-xs sm:text-sm text-slate-600 leading-relaxed break-keep">
                                      {koText}
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => speak(s, sid)}
                                  title="예문 듣기"
                                  className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                    isPlay
                                      ? "bg-blue-600 text-white"
                                      : "bg-white border border-slate-200 text-blue-600 hover:bg-blue-50"
                                  }`}
                                >
                                  <Play
                                    size={13}
                                    className={
                                      isPlay
                                        ? "fill-white text-white"
                                        : "fill-blue-600 text-blue-600"
                                    }
                                  />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Clickable Key Words */}
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-slate-500 mr-1">
                        Key Words:
                      </span>
                      {gl.keyWords.map((w) => {
                        const kwId = `g4gkw-${lessonKey}-${w}`;
                        return (
                          <button
                            key={w}
                            type="button"
                            onClick={() => speakWord(w, kwId)}
                            className={`px-2.5 py-1 rounded-lg border text-xs sm:text-[13px] font-semibold cursor-pointer font-english transition-colors ${
                              activeSpeech === kwId
                                ? "bg-indigo-600 text-white border-indigo-700"
                                : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-indigo-50"
                            }`}
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {w}
                          </button>
                        );
                      })}
                    </div>

                    {g6SupportWords.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenLessonSupportWords((prev) => ({
                              ...prev,
                              [supportToggleKey]: !isSupportOpen,
                            }))
                          }
                          aria-expanded={isSupportOpen}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/70 px-3 py-1.5 text-xs sm:text-sm text-sky-900 cursor-pointer transition-colors"
                        >
                          <Volume2 size={13} className="text-sky-600" />
                          <span>
                            추가 핵심 단어 (클릭해서 듣기) · {g6SupportWords.length}개
                          </span>
                          {isSupportOpen ? (
                            <ChevronUp size={13} />
                          ) : (
                            <ChevronDown size={13} />
                          )}
                        </button>
                        {isSupportOpen && (
                          <div className="flex flex-wrap gap-1.5">
                            {g6SupportWords.map((sw) => {
                              const swId = `g6gsw-${lessonKey}-${sw}`;
                              const meta = GRADE6_SUPPORT_WORD_META[sw.toLowerCase()];
                              return (
                                <button
                                  key={sw}
                                  type="button"
                                  title={meta ? `${sw} — ${meta.korean}` : sw}
                                  onClick={() => speakWord(sw, swId)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                                    activeSpeech === swId
                                      ? "bg-sky-600 text-white border-sky-700"
                                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                                  }`}
                                >
                                  <span
                                    className="font-english"
                                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                                  >
                                    {sw}
                                  </span>
                                  {meta && (
                                    <span
                                      className={`text-[11px] font-normal ${
                                        activeSpeech === swId
                                          ? "text-sky-100"
                                          : "text-slate-500"
                                      }`}
                                    >
                                      {meta.korean}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* ── 3B-0. Segmented 3–4 Item Micro-Session View (Default, above-the-fold) ── */}
      {(!hasGrammarSection || sectionMode === "patterns") &&
        layoutMode === "session" &&
        sentenceMicroSets.length > 0 && (
          <div className="space-y-2.5 max-w-4xl mx-auto">
            {/* Ultra-Compact Top Study Bar (matches Vocabulary focus bar) */}
            <div className="w-full flex items-center justify-between gap-2 bg-white/95 rounded-2xl border border-indigo-200/90 px-3 py-1.5 shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setLayoutMode("all")}
                  className="h-8 px-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold text-indigo-950 inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap shrink-0"
                >
                  <ChevronLeft size={14} />
                  <span>전체 보기</span>
                </button>
                <span
                  className="text-xs sm:text-sm font-bold text-slate-700 truncate"
                  title={sessionTopLabel}
                >
                  {sessionTopLabel}
                </span>
              </div>
              <div className="shrink-0">
                <ListenFirstToggle />
              </div>
            </div>

            <MicroSessionBar
              compact
              setIndex={safeSessionSetIdx}
              totalSets={sentenceMicroSets.length}
              itemIndex={safeSessionSlotIdx}
              itemsInSet={sessionSetSize}
              completedSlots={normalizedSessionStamped}
              buddyAnimal={buddyAnimal}
              buddyMood={effectiveSentenceBuddyMood}
              buddyBubble={buddyBubble}
              buddyBubbleKey={buddyBubbleKey}
              canSwapBuddy={canSwapBuddy}
              onSwapBuddy={swapBuddy}
              onSelectSlot={(idx) => {
                playChime("pop");
                setSessionSetCompleted(false);
                setSessionShowConfetti(false);
                setOpenSessionRef(false);
                setSessionSlotIndex(idx);
              }}
              accent="indigo"
            />

            {sessionSetCompleted ? (
              <MicroSetCelebrationCard
                compact
                setNumber={safeSessionSetIdx + 1}
                totalSets={sentenceMicroSets.length}
                itemsInSet={sessionSetSize}
                cheerMessage={sessionCheer}
                showConfetti={sessionShowConfetti}
                buddyAnimal={buddyAnimal}
                hasNextSet={safeSessionSetIdx + 1 < sentenceMicroSets.length}
                onNextSet={handleSentenceNextSet}
                onReplaySet={handleSentenceReplaySet}
                onSwitchToAllView={() => setLayoutMode("all")}
                minHeightClass="min-h-[19rem]"
              />
            ) : (
              activeSentenceItem && (
                <div className="space-y-2.5">
                  {/* Active Interactive Sentence Card */}
                  {renderSentenceTypeCard({
                    cardId: activeSentenceItem.cardId,
                    sub: activeSentenceItem.sub,
                    defaultMatch: activeSentenceItem.defaultMatch,
                    slotMap: selectedSlots,
                    setSlotMap: setSelectedSlots,
                    speechPrefix: "slot",
                    focusDisplay: true,
                    onSlotSelect: handleSentenceSlotSelect,
                    onSlotClear: handleSentenceSlotClear,
                    tipNode:
                      activeSentenceItem.quickTips.length > 0 ? (
                        <QuickTipCard
                          variant="inline"
                          tips={activeSentenceItem.quickTips}
                          scopeKey={activeSentenceItem.scopeKey}
                        />
                      ) : undefined,
                  })}

                  {/* Chunky 3D Micro-Session Action Controls (fixed height, zero layout shift) */}
                  <div className="w-full flex items-center justify-between gap-2.5 sm:gap-3 min-h-[46px]">
                    <button
                      type="button"
                      onClick={handleSentenceSessionPrev}
                      disabled={safeSessionSetIdx === 0 && safeSessionSlotIdx === 0}
                      className="h-11 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 border-b-4 active:translate-y-0.5 active:border-b-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-slate-700 text-sm font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <ChevronLeft size={18} />
                      <span>이전</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSentenceSessionRetry}
                      className="h-11 px-3.5 sm:px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 border-2 border-amber-200 border-b-4 border-b-amber-300 active:translate-y-0.5 active:border-b-2 transition-all text-amber-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw size={14} />
                      <span>다시 해볼래요</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSentenceSessionNext}
                      className="h-11 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 border-2 border-indigo-700 border-b-4 border-b-indigo-800 active:translate-y-0.5 active:border-b-2 transition-all text-white text-sm font-bold inline-flex items-center gap-1 cursor-pointer shadow-xs shrink-0"
                    >
                      <span>
                        {safeSessionSlotIdx === sessionSetSize - 1
                          ? "세트 완료!"
                          : "다음"}
                      </span>
                      <ChevronRight size={18} />
                    </button>
                  </div>

                  {/* Collapsible Reference Drawer (Expressions & Key Words) */}
                  {activeSentenceItem.referenceInfo && (
                    <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenSessionRef((v) => !v)}
                        aria-expanded={openSessionRef}
                        className="w-full px-4 py-2 flex items-center justify-between text-xs sm:text-sm font-bold text-slate-600 hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <span>교과서 표현 · 핵심 단어 참고 보기</span>
                        {openSessionRef ? (
                          <ChevronUp size={15} />
                        ) : (
                          <ChevronDown size={15} />
                        )}
                      </button>
                      {openSessionRef && (
                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
                          {activeSentenceItem.referenceInfo.expressions.length >
                            0 && (
                            <div className="divide-y divide-slate-100">
                              {activeSentenceItem.referenceInfo.expressions.map(
                                (ex, i) => {
                                  const exId = `ss-ex-${activeSentenceItem.cardId}-${i}`;
                                  const isExPlay = activeSpeech === exId;
                                  return (
                                    <div
                                      key={i}
                                      className="py-1.5 flex items-center justify-between gap-3"
                                    >
                                      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                                        <span
                                          className="text-sm font-bold text-slate-800 font-english"
                                          style={{
                                            fontFamily: "'Fredoka', sans-serif",
                                          }}
                                        >
                                          {ex.english}
                                        </span>
                                        {ex.korean && (
                                          <span className="text-xs text-slate-500">
                                            {ex.korean}
                                          </span>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => speak(ex.english, exId)}
                                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                          isExPlay
                                            ? "bg-blue-600 text-white"
                                            : "text-blue-500 hover:bg-blue-50"
                                        }`}
                                      >
                                        <Play
                                          size={12}
                                          className={
                                            isExPlay
                                              ? "fill-white text-white"
                                              : "fill-blue-500 text-blue-500"
                                          }
                                        />
                                      </button>
                                    </div>
                                  );
                                }
                              )}
                            </div>
                          )}

                          {activeSentenceItem.referenceInfo.keyWords.length >
                            0 && (
                            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-400 mr-1">
                                Key Words:
                              </span>
                              {activeSentenceItem.referenceInfo.keyWords.map(
                                (w) => {
                                  const kwId = `ss-kw-${activeSentenceItem.cardId}-${w}`;
                                  return (
                                    <button
                                      key={w}
                                      type="button"
                                      onClick={() => speakWord(w, kwId)}
                                      className={`px-2 py-0.5 rounded-md border text-xs font-semibold cursor-pointer font-english transition-colors ${
                                        activeSpeech === kwId
                                          ? "bg-blue-600 text-white border-blue-700"
                                          : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-blue-50"
                                      }`}
                                      style={{
                                        fontFamily: "'Fredoka', sans-serif",
                                      }}
                                    >
                                      {w}
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          )}

                          {activeSentenceItem.referenceInfo.tipLines.length >
                            0 && (
                            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                              <span className="font-bold text-amber-700 shrink-0">
                                🍯 학습 팁:
                              </span>
                              <div className="space-y-0.5">
                                {activeSentenceItem.referenceInfo.tipLines.map(
                                  (line, ti) => (
                                    <p key={ti}>{line}</p>
                                  )
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            )}

            {/* Compact Single-Row Set-Jump Pills (scroll horizontally when many sets) */}
            {sentenceMicroSets.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar w-full justify-start sm:justify-center py-0.5">
                {sentenceMicroSets.map((s, idx) => {
                  const isActive = idx === safeSessionSetIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        playChime("pop");
                        setSessionSetIndex(idx);
                        setSessionSlotIndex(0);
                        setSessionSetCompleted(false);
                        setSessionShowConfetti(false);
                        setOpenSessionRef(false);
                      }}
                      className={`px-2.5 h-7 rounded-xl border text-xs font-bold cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                        isActive
                          ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-indigo-50 hover:border-indigo-300"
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

      {/* ── 3B-1. Publisher Selected: Global Per-Lesson Grouped View (G3, G4 & G5) ── */}
      {(!hasGrammarSection || sectionMode === "patterns") &&
        layoutMode === "all" &&
        selectedPublisher !== "all" &&
        hasTextbookMapping && (
          <div className="space-y-5">
            {lessonGroups.map(({ groupKey, pattern: p, match }) => {
              const pub = ALL_PUBLISHER_MAP[match.publisherId];
              const subPatterns = getSubPatternsForCard(p, match, VOCAB_LOOKUP);
              const activeLessonG6: Grade6TextbookLesson | null =
                p.grade === 6
                  ? findGrade6Lesson(match.publisherId, match.lessonOrder)
                  : null;
              const activeLessonG5: Grade5TextbookLesson | null =
                p.grade === 5
                  ? findGrade5Lesson(match.publisherId, match.lessonOrder)
                  : null;
              const activeLessonG4: Grade4TextbookLesson | null =
                p.grade === 4
                  ? findGrade4Lesson(match.publisherId, match.lessonOrder)
                  : null;
              const activeLessonG3: TextbookLesson | null =
                p.grade === 3
                  ? findTextbookLesson(match.publisherId, match.lessonOrder)
                  : null;
              const activeLesson =
                activeLessonG6 ??
                activeLessonG5 ??
                activeLessonG4 ??
                activeLessonG3;
              const sentences = activeLessonG6
                ? getGrade6LessonSentences(activeLessonG6)
                : activeLessonG5
                ? getGrade5LessonSentences(activeLessonG5)
                : activeLessonG4
                ? getGrade4LessonSentences(activeLessonG4)
                : activeLessonG3
                ? getLessonSentences(activeLessonG3)
                : [];
              const g6SupportWords = activeLessonG6
                ? getGrade6LessonSupportWords(activeLessonG6)
                : [];
              const supportToggleKey = `sp-sw::${groupKey}`;
              const isSupportOpen = Boolean(openLessonSupportWords[supportToggleKey]);
              const exampleItems = sentences.map((s) => ({
                english: s,
                korean: translateTextbookExpression(s),
              }));
              const activeGrammar = hasGrammarSection
                ? match.grammarFocus ?? p.grammarFocus
                : undefined;
              const activeGrammarKo = hasGrammarSection
                ? match.grammarFocusKo ?? p.grammarFocusKo
                : undefined;
              const activePhonics = hasGrammarSection
                ? match.phonicsFocus ??
                  activeLessonG6?.phonics ??
                  activeLessonG5?.phonics ??
                  activeLessonG4?.phonics
                : undefined;
              const activeSpecialNote =
                p.grade === 5
                  ? match.specialNote ?? activeLessonG5?.specialNote
                  : undefined;
              const isGrammarNoteOpen = openGrammarNotes[groupKey] ?? false;
              const tipLines = formatTeacherTipLines(p.teacherTip);
              const isCollapsed = Boolean(collapsedLessons[groupKey]);
              const lessonQuickTips = canShowLessonQuickTip
                ? getQuickTipsForLesson(
                    p.grade,
                    match.publisherId,
                    match.lessonOrder
                  )
                : [];

              return (
                <section
                  key={groupKey}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50/55 p-3.5 sm:p-4 space-y-3"
                >
                  {/* Lesson Header Bar */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      setCollapsedLessons((prev) => ({
                        ...prev,
                        [groupKey]: !isCollapsed,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setCollapsedLessons((prev) => ({
                          ...prev,
                          [groupKey]: !isCollapsed,
                        }));
                      }
                    }}
                    className="flex flex-wrap items-center justify-between gap-2 px-1 cursor-pointer select-none"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${pub.activeClass}`}
                      >
                        {pub.shortKo} {match.lesson}
                      </span>
                      <span
                        className="font-bold text-slate-900 text-sm sm:text-base font-english"
                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                      >
                        {match.title}
                      </span>
                      <span className="text-xs text-slate-500">
                        · {p.curriculumCategory}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                      <span className="text-[11px] font-bold text-slate-400">
                        문장 {subPatterns.length}개
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-slate-400">
                        {isCollapsed ? (
                          <ChevronDown size={15} />
                        ) : (
                          <ChevronUp size={15} />
                        )}
                      </span>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <div className="space-y-3">
                      {/* Every distinct sentence type rendered as its own separate card */}
                      <div className="space-y-2.5">
                        {subPatterns.map((sub, si) =>
                          renderSentenceTypeCard({
                            cardId: `${groupKey}::${sub.id}`,
                            sub,
                            defaultMatch: si === 0 ? match : null,
                            slotMap: selectedSlots,
                            setSlotMap: setSelectedSlots,
                            speechPrefix: "slot",
                            tipNode:
                              si === 0 && lessonQuickTips.length > 0 ? (
                                <QuickTipCard
                                  variant="inline"
                                  tips={lessonQuickTips}
                                  scopeKey={`sp-${groupKey}-${selectedLessonNo}`}
                                />
                              ) : undefined,
                          })
                        )}
                      </div>

                      {/* Shared Once-Per-Lesson Reference Card */}
                      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
                        {/* Grade 4 & 5 collapsible grammar note */}
                        {hasGrammarSection &&
                          (activeGrammar || activePhonics || activeSpecialNote) && (
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenGrammarNotes((prev) => ({
                                  ...prev,
                                  [groupKey]: !isGrammarNoteOpen,
                                }))
                              }
                              className="text-xs font-bold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <GraduationCap size={14} />
                              <span>
                                {isGrammarNoteOpen
                                  ? "문법 포인트 접기 ▴"
                                  : "문법 포인트 보기 ▾"}
                              </span>
                            </button>

                            {isGrammarNoteOpen && (
                              <div className="border-l-4 border-indigo-400 pl-3.5 py-0.5 space-y-1 text-xs sm:text-sm">
                                {activeGrammar && (
                                  <div className="text-indigo-950 leading-relaxed">
                                    <span className="font-bold text-indigo-700 mr-1.5">
                                      📐 문법 포인트:
                                    </span>
                                    <span
                                      className="font-semibold font-english"
                                      style={{
                                        fontFamily: "'Fredoka', sans-serif",
                                      }}
                                    >
                                      {activeGrammar}
                                    </span>
                                  </div>
                                )}
                                {activeGrammarKo && (
                                  <div className="text-slate-600 leading-relaxed">
                                    <span className="font-bold text-slate-700 mr-1.5">
                                      핵심 설명:
                                    </span>
                                    <span>{activeGrammarKo}</span>
                                  </div>
                                )}
                                {activePhonics && (
                                  <div className="text-xs text-amber-800 font-semibold pt-0.5">
                                    <span className="font-bold mr-1">
                                      🔤 파닉스:
                                    </span>
                                    <span>{activePhonics}</span>
                                  </div>
                                )}
                                {activeSpecialNote && (
                                  <div className="text-xs text-teal-800 font-semibold pt-0.5">
                                    <span className="font-bold mr-1">
                                      🌏 문화·역사:
                                    </span>
                                    <span>{activeSpecialNote}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Textbook Expressions (once per lesson, paired English + Korean) */}
                        {exampleItems.length > 0 && (
                          <div className="space-y-1">
                            <div className="text-xs font-bold text-slate-400">
                              교과서 표현
                            </div>
                            <div className="divide-y divide-slate-100">
                              {exampleItems.map((ex, i) => {
                                const exId = `ex-${groupKey}-${i}`;
                                const isExPlay = activeSpeech === exId;
                                return (
                                  <div
                                    key={i}
                                    className="py-1.5 flex items-center justify-between gap-3"
                                  >
                                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                                      <span
                                        className="text-sm sm:text-base font-bold text-slate-800 font-english"
                                        style={{
                                          fontFamily: "'Fredoka', sans-serif",
                                        }}
                                      >
                                        {ex.english}
                                      </span>
                                      {ex.korean && (
                                        <span className="text-xs sm:text-sm text-slate-500">
                                          {ex.korean}
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => speak(ex.english, exId)}
                                      title="예문 듣기"
                                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                        isExPlay
                                          ? "bg-blue-600 text-white"
                                          : "text-blue-500 hover:bg-blue-50"
                                      }`}
                                    >
                                      <Play
                                        size={12}
                                        className={
                                          isExPlay
                                            ? "fill-white text-white"
                                            : "fill-blue-500 text-blue-500"
                                        }
                                      />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Key Words (once per lesson) */}
                        {activeLesson && (
                          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-400 mr-1">
                              Key Words:
                            </span>
                            {activeLesson.keyWords.map((w) => {
                              const kwId = `kw-${groupKey}-${w}`;
                              return (
                                <button
                                  key={w}
                                  type="button"
                                  onClick={() => speakWord(w, kwId)}
                                  className={`px-2 py-0.5 rounded-md border text-xs font-semibold cursor-pointer font-english transition-colors ${
                                    activeSpeech === kwId
                                      ? "bg-blue-600 text-white border-blue-700"
                                      : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-blue-50"
                                  }`}
                                  style={{
                                    fontFamily: "'Fredoka', sans-serif",
                                  }}
                                >
                                  {w}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {g6SupportWords.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 space-y-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenLessonSupportWords((prev) => ({
                                  ...prev,
                                  [supportToggleKey]: !isSupportOpen,
                                }))
                              }
                              aria-expanded={isSupportOpen}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/70 px-3 py-1.5 text-xs font-bold text-sky-900 cursor-pointer transition-colors"
                            >
                              <Volume2 size={13} className="text-sky-600" />
                              <span>
                                추가 핵심 단어 (클릭해서 듣기) · {g6SupportWords.length}개
                              </span>
                              {isSupportOpen ? (
                                <ChevronUp size={13} />
                              ) : (
                                <ChevronDown size={13} />
                              )}
                            </button>
                            {isSupportOpen && (
                              <div className="flex flex-wrap gap-1.5">
                                {g6SupportWords.map((sw) => {
                                  const swId = `sw-${groupKey}-${sw}`;
                                  const meta = GRADE6_SUPPORT_WORD_META[sw.toLowerCase()];
                                  return (
                                    <button
                                      key={sw}
                                      type="button"
                                      title={meta ? `${sw} — ${meta.korean}` : sw}
                                      onClick={() => speakWord(sw, swId)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                                        activeSpeech === swId
                                          ? "bg-sky-600 text-white border-sky-700"
                                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                                      }`}
                                    >
                                      <span
                                        className="font-english"
                                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                                      >
                                        {sw}
                                      </span>
                                      {meta && (
                                        <span
                                          className={`text-[11px] font-normal ${
                                            activeSpeech === swId
                                              ? "text-sky-100"
                                              : "text-slate-500"
                                          }`}
                                        >
                                          {meta.korean}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Scannable Teacher Tip */}
                        <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                          <span className="font-bold text-amber-700 shrink-0">
                            🍯 학습 팁:
                          </span>
                          <div className="space-y-0.5">
                            {tipLines.map((line, ti) => (
                              <p key={ti}>{line}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

      {/* ── 3B-2. All Publishers Selected (or Grade 6): Topic-Grouped View ── */}
      {(!hasGrammarSection || sectionMode === "patterns") &&
        layoutMode === "all" &&
        (selectedPublisher === "all" || !hasTextbookMapping) && (
          <div className="space-y-3.5">
            {gradePatterns.map((p, idx) => {
              const isExpanded = expanded === p.id;
              const activeLessonIdx = selectedLessonByPattern[p.id] ?? null;
              const activeMatch =
                activeLessonIdx !== null
                  ? p.textbookMatches?.[activeLessonIdx] ?? null
                  : null;
              const activePub = activeMatch
                ? ALL_PUBLISHER_MAP[activeMatch.publisherId]
                : null;
              const subPatterns = getSubPatternsForCard(
                p,
                activeMatch,
                VOCAB_LOOKUP
              );
              const activeLessonG6: Grade6TextbookLesson | null =
                activeMatch && p.grade === 6
                  ? findGrade6Lesson(
                      activeMatch.publisherId,
                      activeMatch.lessonOrder
                    )
                  : null;
              const activeLessonG5: Grade5TextbookLesson | null =
                activeMatch && p.grade === 5
                  ? findGrade5Lesson(
                      activeMatch.publisherId,
                      activeMatch.lessonOrder
                    )
                  : null;
              const activeLessonG4: Grade4TextbookLesson | null =
                activeMatch && p.grade === 4
                  ? findGrade4Lesson(
                      activeMatch.publisherId,
                      activeMatch.lessonOrder
                    )
                  : null;
              const activeLessonG3: TextbookLesson | null =
                activeMatch && p.grade === 3
                  ? findTextbookLesson(
                      activeMatch.publisherId,
                      activeMatch.lessonOrder
                    )
                  : null;
              const activeLesson =
                activeLessonG6 ??
                activeLessonG5 ??
                activeLessonG4 ??
                activeLessonG3;
              const g6SupportWords = activeLessonG6
                ? getGrade6LessonSupportWords(activeLessonG6)
                : [];
              const topicSupportToggleKey = `topic-sw::${p.id}::${activeMatch?.publisherId ?? ""}-${activeMatch?.lessonOrder ?? ""}`;
              const isTopicSupportOpen = Boolean(
                openLessonSupportWords[topicSupportToggleKey]
              );

              const exampleItems = (() => {
                if (!activeLesson) return p.examples;
                const koreanBySentence = new Map<string, string>();
                const emojiBySentence = new Map<string, string>();
                for (const ex of p.examples) {
                  koreanBySentence.set(ex.english.toLowerCase(), ex.korean);
                  emojiBySentence.set(ex.english.toLowerCase(), ex.emoji);
                }
                for (const tm of p.textbookMatches ?? []) {
                  koreanBySentence.set(
                    tm.spokenSentence.toLowerCase(),
                    tm.korean
                  );
                }
                const sentences = activeLessonG6
                  ? getGrade6LessonSentences(activeLessonG6)
                  : activeLessonG5
                  ? getGrade5LessonSentences(activeLessonG5)
                  : activeLessonG4
                  ? getGrade4LessonSentences(activeLessonG4)
                  : getLessonSentences(activeLessonG3!);
                return sentences.map((s) => ({
                  english: s,
                  korean:
                    koreanBySentence.get(s.toLowerCase()) ||
                    translateTextbookExpression(s),
                  emoji: emojiBySentence.get(s.toLowerCase()) ?? "💬",
                }));
              })();

              const activeGrammar = hasGrammarSection
                ? activeMatch?.grammarFocus ?? p.grammarFocus
                : undefined;
              const activeGrammarKo = hasGrammarSection
                ? activeMatch?.grammarFocusKo ?? p.grammarFocusKo
                : undefined;
              const activePhonics = hasGrammarSection
                ? activeMatch?.phonicsFocus ??
                  activeLessonG6?.phonics ??
                  activeLessonG5?.phonics ??
                  activeLessonG4?.phonics
                : undefined;
              const activeSpecialNote =
                p.grade === 5
                  ? activeMatch?.specialNote ?? activeLessonG5?.specialNote
                  : undefined;
              const isGrammarNoteOpen =
                openGrammarNotes[p.id] ??
                Boolean(activeMatch && hasGrammarSection);

              const displayPattern = activeMatch?.patternFrame ?? p.pattern;
              const displayKorean = activeMatch ? activeMatch.korean : p.korean;

              const variantGroups = groupTextbookVariants(p.textbookMatches);
              const isVariantsOpen = openVariants[p.id] ?? false;
              const topicNumber = String(idx + 1).padStart(2, "0");
              const tipLines = formatTeacherTipLines(p.teacherTip);
              const cardScopeKey = activeMatch
                ? `${p.id}::${activeMatch.publisherId}-${activeMatch.lessonOrder}`
                : `${p.id}::base`;
              const activeMatchQuickTips = activeMatch
                ? getQuickTipsForLesson(
                    p.grade,
                    activeMatch.publisherId,
                    activeMatch.lessonOrder
                  )
                : [];

              return (
                <div
                  key={p.id}
                  className={`rounded-3xl border-2 transition-all overflow-hidden ${
                    isExpanded
                      ? `${theme.cardActive} bg-slate-50/55`
                      : `${theme.cardHover} bg-white`
                  }`}
                >
                  {/* Topic / Lesson Header Row */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setExpanded(isExpanded ? null : p.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setExpanded(isExpanded ? null : p.id);
                      }
                    }}
                    className="flex items-start justify-between gap-3 px-5 sm:px-6 py-4 cursor-pointer hover:bg-white/60 transition-colors"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-extrabold text-slate-400 tabular-nums">
                          {topicNumber}
                        </span>

                        {(p.textbookMatches ?? []).map((match, mIdx) => {
                          const pub = ALL_PUBLISHER_MAP[match.publisherId];
                          const isActiveLesson = activeLessonIdx === mIdx;
                          return (
                            <button
                              key={`${match.publisherId}-${match.lesson}-${mIdx}`}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleCardLesson(p, mIdx);
                              }}
                              title={`${pub.nameKo} ${match.lesson}: "${match.title}"`}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                                isActiveLesson
                                  ? pub.activeClass
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                              }`}
                            >
                              <span>
                                {pub.shortKo} {match.lesson}
                              </span>
                              {match.isExplicitVariant && (
                                <span
                                  className={`text-[10px] px-1 rounded ${
                                    isActiveLesson
                                      ? "bg-white/25 text-white"
                                      : "bg-rose-50 text-rose-700"
                                  }`}
                                >
                                  변형
                                </span>
                              )}
                            </button>
                          );
                        })}

                        {!activeMatch && (
                          <span className="text-xs text-slate-400">
                            {p.curriculumCategory}
                          </span>
                        )}
                        {activeMatch && activePub && (
                          <span className="text-xs font-bold text-slate-700">
                            · {activePub.shortKo} {activeMatch.lesson}{" "}
                            {activeMatch.title}
                          </span>
                        )}
                      </div>

                      {!isExpanded && (
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <span
                            className="text-lg sm:text-xl font-bold text-slate-900 font-english"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {formatPatternFrame(displayPattern)}
                          </span>
                          <span className="text-xs sm:text-sm text-slate-500">
                            {cleanKoreanDisplay(displayKorean)}
                          </span>
                        </div>
                      )}
                    </div>

                    <span className="w-8 h-8 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-400 shrink-0 mt-0.5">
                      {isExpanded ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </span>
                  </div>

                  {/* Expanded Topic: Separate Cards for Every Distinct Sentence Type + Single Shared Reference */}
                  {isExpanded && (
                    <div className="px-4 sm:px-5 pb-5 pt-2 space-y-3 border-t border-slate-200/70">
                      {activeMatch && (
                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedLessonByPattern((prev) => ({
                                ...prev,
                                [p.id]: null,
                              }))
                            }
                            className="text-xs text-slate-500 hover:text-slate-800 px-2.5 py-1 rounded-lg bg-white border border-slate-200 cursor-pointer"
                          >
                            기본 패턴으로 돌아가기
                          </button>
                        </div>
                      )}

                      {subPatterns.length > 0 ? (
                        <div className="space-y-2.5">
                          {subPatterns.map((sub, si) =>
                            renderSentenceTypeCard({
                              cardId: `${cardScopeKey}::${sub.id}`,
                              sub,
                              defaultMatch: si === 0 ? activeMatch : null,
                              slotMap: selectedSlots,
                              setSlotMap: setSelectedSlots,
                              speechPrefix: "slot",
                              tipNode:
                                si === 0 && activeMatchQuickTips.length > 0 ? (
                                  <QuickTipCard
                                    variant="inline"
                                    tips={activeMatchQuickTips}
                                    scopeKey={`topic-${cardScopeKey}`}
                                  />
                                ) : undefined,
                            })
                          )}
                        </div>
                      ) : (
                        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <div
                              className="text-2xl sm:text-3xl font-bold text-slate-900 font-english"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {formatPatternFrame(displayPattern)}
                            </div>
                            <div className="text-sm text-slate-500 font-medium mt-1">
                              {cleanKoreanDisplay(displayKorean)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              speak(
                                p.canonicalSentences?.[0] ??
                                  p.pattern.replace(/___/g, ""),
                                `slot-${p.id}`
                              )
                            }
                            className="modu-tactile-btn h-11 px-4 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
                          >
                            <Volume2 size={18} />
                            <span>
                              {tGrade(
                                grade,
                                "문장 듣기",
                                "문장 듣기",
                                "Listen"
                              )}
                            </span>
                          </button>
                        </div>
                      )}

                      {/* Shared Once-Per-Lesson/Topic Reference Card */}
                      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
                        {hasGrammarSection &&
                          (activeGrammar || activePhonics || activeSpecialNote) && (
                          <div className="space-y-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenGrammarNotes((prev) => ({
                                  ...prev,
                                  [p.id]: !isGrammarNoteOpen,
                                }))
                              }
                              className="text-xs font-bold text-indigo-700 hover:text-indigo-900 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <GraduationCap size={14} />
                              <span>
                                {isGrammarNoteOpen
                                  ? "문법 포인트 접기 ▴"
                                  : "문법 포인트 보기 ▾"}
                              </span>
                            </button>

                            {isGrammarNoteOpen && (
                              <div className="border-l-4 border-indigo-400 pl-3.5 py-0.5 space-y-1 text-xs sm:text-sm">
                                {activeGrammar && (
                                  <div className="text-indigo-950 leading-relaxed">
                                    <span className="font-bold text-indigo-700 mr-1.5">
                                      📐 문법 포인트:
                                    </span>
                                    <span
                                      className="font-semibold font-english"
                                      style={{
                                        fontFamily: "'Fredoka', sans-serif",
                                      }}
                                    >
                                      {activeGrammar}
                                    </span>
                                  </div>
                                )}
                                {activeGrammarKo && (
                                  <div className="text-slate-600 leading-relaxed">
                                    <span className="font-bold text-slate-700 mr-1.5">
                                      핵심 설명:
                                    </span>
                                    <span>{activeGrammarKo}</span>
                                  </div>
                                )}
                                {activePhonics && (
                                  <div className="text-xs text-amber-800 font-semibold pt-0.5">
                                    <span className="font-bold mr-1">
                                      🔤 파닉스:
                                    </span>
                                    <span>{activePhonics}</span>
                                  </div>
                                )}
                                {activeSpecialNote && (
                                  <div className="text-xs text-teal-800 font-semibold pt-0.5">
                                    <span className="font-bold mr-1">
                                      🌏 문화·역사:
                                    </span>
                                    <span>{activeSpecialNote}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {exampleItems.length > 0 && (
                          <div className="space-y-1.5">
                            <div className="text-xs font-bold text-slate-400">
                              {activeLesson && activeMatch && activePub
                                ? `${activePub.shortKo} ${activeMatch.lesson} 「${activeLesson.title}」 교과서 표현`
                                : tGrade(
                                    grade,
                                    "대표 예문",
                                    "대표 예문 · Sample Examples",
                                    "Sample Sentences"
                                  )}
                            </div>
                            <div className="divide-y divide-slate-100">
                              {exampleItems.map((ex, i) => {
                                const exId = `ex-${p.id}-${i}`;
                                const isExPlay = activeSpeech === exId;
                                return (
                                  <div
                                    key={i}
                                    className="py-1.5 flex items-center justify-between gap-3"
                                  >
                                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                                      <span
                                        className="text-sm sm:text-base font-bold text-slate-800 font-english"
                                        style={{
                                          fontFamily: "'Fredoka', sans-serif",
                                        }}
                                      >
                                        {ex.english}
                                      </span>
                                      {ex.korean && (
                                        <span className="text-xs sm:text-sm text-slate-500">
                                          {ex.korean}
                                        </span>
                                      )}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => speak(ex.english, exId)}
                                      title="예문 듣기"
                                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                        isExPlay
                                          ? "bg-blue-600 text-white"
                                          : "text-blue-500 hover:bg-blue-50"
                                      }`}
                                    >
                                      <Play
                                        size={12}
                                        className={
                                          isExPlay
                                            ? "fill-white text-white"
                                            : "fill-blue-500 text-blue-500"
                                        }
                                      />
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {activeLesson && (
                          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-400 mr-1">
                              Key Words:
                            </span>
                            {activeLesson.keyWords.map((w) => {
                              const kwId = `kw-${p.id}-${w}`;
                              return (
                                <button
                                  key={w}
                                  type="button"
                                  onClick={() => speakWord(w, kwId)}
                                  className={`px-2 py-0.5 rounded-md border text-xs font-semibold cursor-pointer font-english transition-colors ${
                                    activeSpeech === kwId
                                      ? "bg-blue-600 text-white border-blue-700"
                                      : "bg-slate-50 text-slate-700 border-slate-200/80 hover:bg-blue-50"
                                  }`}
                                  style={{
                                    fontFamily: "'Fredoka', sans-serif",
                                  }}
                                >
                                  {w}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {g6SupportWords.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 space-y-2">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenLessonSupportWords((prev) => ({
                                  ...prev,
                                  [topicSupportToggleKey]: !isTopicSupportOpen,
                                }))
                              }
                              aria-expanded={isTopicSupportOpen}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 hover:bg-sky-100/70 px-3 py-1.5 text-xs font-bold text-sky-900 cursor-pointer transition-colors"
                            >
                              <Volume2 size={13} className="text-sky-600" />
                              <span>
                                추가 핵심 단어 (클릭해서 듣기) · {g6SupportWords.length}개
                              </span>
                              {isTopicSupportOpen ? (
                                <ChevronUp size={13} />
                              ) : (
                                <ChevronDown size={13} />
                              )}
                            </button>
                            {isTopicSupportOpen && (
                              <div className="flex flex-wrap gap-1.5">
                                {g6SupportWords.map((sw) => {
                                  const swId = `topicsw-${p.id}-${sw}`;
                                  const meta = GRADE6_SUPPORT_WORD_META[sw.toLowerCase()];
                                  return (
                                    <button
                                      key={sw}
                                      type="button"
                                      title={meta ? `${sw} — ${meta.korean}` : sw}
                                      onClick={() => speakWord(sw, swId)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                                        activeSpeech === swId
                                          ? "bg-sky-600 text-white border-sky-700"
                                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                                      }`}
                                    >
                                      <span
                                        className="font-english"
                                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                                      >
                                        {sw}
                                      </span>
                                      {meta && (
                                        <span
                                          className={`text-[11px] font-normal ${
                                            activeSpeech === swId
                                              ? "text-sky-100"
                                              : "text-slate-500"
                                          }`}
                                        >
                                          {meta.korean}
                                        </span>
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        {variantGroups.length > 0 && (
                          <div className="pt-2 border-t border-slate-100">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenVariants((prev) => ({
                                  ...prev,
                                  [p.id]: !isVariantsOpen,
                                }))
                              }
                              className="text-xs font-bold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>
                                {isVariantsOpen
                                  ? "교과서별 표현 변형 접기 ▴"
                                  : `교과서별 표현 변형 보기 (${variantGroups.length}) ▾`}
                              </span>
                            </button>

                            {isVariantsOpen && (
                              <div className="mt-2 pl-3 border-l-2 border-slate-200 space-y-2">
                                {variantGroups.map((group) => {
                                  const vId = `var-${p.id}-${group.key}`;
                                  const isVPlay = activeSpeech === vId;
                                  return (
                                    <div
                                      key={group.key}
                                      className="flex items-center justify-between gap-3"
                                    >
                                      <div className="space-y-0.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-1">
                                          {group.matches.map((m, mIdx) => {
                                            const pub =
                                              ALL_PUBLISHER_MAP[
                                                m.publisherId
                                              ];
                                            return (
                                              <span
                                                key={`${m.publisherId}-${m.lesson}-${mIdx}`}
                                                className="px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 text-[10px] font-bold"
                                              >
                                                {pub.shortKo} {m.lesson}
                                              </span>
                                            );
                                          })}
                                          {group.hasExplicitVariant && (
                                            <span className="px-1.5 py-0.2 rounded bg-rose-50 text-rose-700 text-[10px] font-bold">
                                              변형
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
                                          <span
                                            className="font-bold text-slate-800 font-english"
                                            style={{
                                              fontFamily:
                                                "'Fredoka', sans-serif",
                                            }}
                                          >
                                            {group.spokenSentence}
                                          </span>
                                          <span className="text-xs text-slate-500">
                                            {group.korean}
                                          </span>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          speak(group.spokenSentence, vId)
                                        }
                                        title="교과서 표현 듣기"
                                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer ${
                                          isVPlay
                                            ? "bg-blue-600 text-white"
                                            : "text-blue-500 hover:bg-blue-50"
                                        }`}
                                      >
                                        <Play
                                          size={12}
                                          className={
                                            isVPlay
                                              ? "fill-white text-white"
                                              : "fill-blue-500 text-blue-500"
                                          }
                                        />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                          <span className="font-bold text-amber-700 shrink-0">
                            🍯 학습 팁:
                          </span>
                          <div className="space-y-0.5">
                            {tipLines.map((line, ti) => (
                              <p key={ti}>{line}</p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
    </div>
  );
}
