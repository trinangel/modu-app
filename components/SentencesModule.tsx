"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import {
  Volume2,
  ChevronDown,
  ChevronUp,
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
  GRADE3_PUBLISHER_MAP,
  PublisherId,
  TextbookLessonMatch,
  vocabularyData,
} from "@/lib/data";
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
  cleanKoreanDisplay,
  formatTeacherTipLines,
  getSentenceTypeBadge,
  getSubPatternsForCard,
  getSubPatternsForGrade4GrammarLesson,
  translateTextbookExpression,
  type SubPatternPractice,
} from "@/lib/sentencePracticeUi";
import { getGradeUiCopy, tGrade } from "@/utils/gradeLanguage";

const PUBLISHER_STORAGE_KEY = "modu-sentence-publisher";

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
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
  GRADE3_PUBLISHERS.map((p) => p.id)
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

export default function SentencesModule({ grade }: Props) {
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
  const [selectedPublisher, setSelectedPublisher] = useState<
    PublisherId | "all"
  >("all");
  const [selectedLessonNo, setSelectedLessonNo] = useState<number | "all">(
    "all"
  );
  const [grammarCategory, setGrammarCategory] = useState<
    Grade4GrammarCategory | "all"
  >("all");
  const [showTipPopover, setShowTipPopover] = useState<boolean>(false);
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
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

  // Hydrate saved textbook publisher preference cleanly after mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PUBLISHER_STORAGE_KEY);
      if (saved && VALID_PUBLISHER_IDS.has(saved as PublisherId)) {
        setSelectedPublisher(saved as PublisherId);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Reset grade-specific transient controls when switching grades (preserve persisted publisher)
  useEffect(() => {
    setSectionMode("patterns");
    setSelectedLessonNo("all");
    setGrammarCategory("all");
    setShowTipPopover(false);
    setOpenGrammarNotes({});
    setGrammarSlots({});
    setCollapsedLessons({});
    setOpenVariants({});
    setSelectedLessonByPattern({});
    setSelectedSlots({});
  }, [grade]);

  // Reset per-lesson transient overrides when publisher/lesson filters change
  useEffect(() => {
    setCollapsedLessons({});
    setSelectedLessonByPattern({});
    setSelectedSlots({});
  }, [selectedPublisher, selectedLessonNo]);

  // Lesson list for the inline Lesson Chip Bar (Grades 3 & 4)
  const publisherLessons = useMemo(() => {
    if (selectedPublisher === "all") return [];
    if (grade === 4) {
      return getGrade4PublisherLessons(selectedPublisher).map((l) => ({
        lesson: l.lesson,
        title: l.title,
      }));
    }
    if (grade === 3) {
      return getPublisherLessons(selectedPublisher).map((l) => ({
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

  const filteredGrammarLessons = useMemo(() => {
    return GRADE4_TEXTBOOK_LESSONS.filter((l) => {
      if (selectedPublisher !== "all" && l.publisherId !== selectedPublisher)
        return false;
      if (selectedLessonNo !== "all" && l.lesson !== selectedLessonNo)
        return false;
      if (grammarCategory !== "all" && l.grammarCategory !== grammarCategory)
        return false;
      return true;
    });
  }, [selectedPublisher, selectedLessonNo, grammarCategory]);

  // Lookup matching Grade 4 SentencePattern + TextbookLessonMatch for each Grade 4 lesson
  const grade4PatternByLessonKey = useMemo(() => {
    const map = new Map<
      string,
      { pattern: SentencePattern; match: TextbookLessonMatch }
    >();
    if (grade !== 4) return map;
    for (const p of gradePatterns) {
      for (const m of p.textbookMatches ?? []) {
        map.set(`${m.publisherId}-${m.lessonOrder}`, { pattern: p, match: m });
      }
    }
    return map;
  }, [grade, gradePatterns]);

  const speak = useCallback((text: string, id: string) => {
    setActiveSpeech(id);
    speakText(text, {
      rate: 0.85,
      isPatternSentence: true,
      onEnd: () => setActiveSpeech(null),
      onError: () => setActiveSpeech(null),
    });
  }, []);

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
    setSelectedPublisher(nextPub);
    setSelectedLessonNo("all");
    try {
      localStorage.setItem(PUBLISHER_STORAGE_KEY, nextPub);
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
  }: {
    cardId: string;
    sub: SubPatternPractice;
    defaultMatch?: TextbookLessonMatch | null;
    slotMap: Record<string, string | null>;
    setSlotMap: React.Dispatch<
      React.SetStateAction<Record<string, string | null>>
    >;
    speechPrefix: string;
  }) => {
    const defaultOptId = resolveDefaultOptionForSub(sub, defaultMatch);
    const activeOptId =
      slotMap[cardId] !== undefined ? slotMap[cardId] : defaultOptId;
    const activeOption =
      sub.options.find((o) => o.id === activeOptId) ?? null;
    const spoken = activeOption
      ? sub.templateEn.replace("{slot}", activeOption.english)
      : sub.templateEn.replace("{slot}", sub.options[0]?.english ?? "");
    const speechId = `${speechPrefix}-${cardId}`;
    const isSpeaking = activeSpeech === speechId;
    const parts = sub.templateEn.split("{slot}");
    const badge = getSentenceTypeBadge(sub);

    return (
      <div
        key={cardId}
        className="bg-white rounded-2xl border border-slate-200/90 hover:border-amber-200/90 p-4 sm:p-5 shadow-2xs space-y-3 transition-colors"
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
        </div>

        {/* Hero Interactive Sentence + Single Audio Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div
              className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug flex flex-wrap items-center gap-x-2 gap-y-1.5 font-english"
              style={{ fontFamily: "'Fredoka', sans-serif" }}
            >
              {parts[0] && <span>{parts[0]}</span>}
              <button
                type="button"
                onClick={() => {
                  if (activeOption) {
                    setSlotMap((prev) => ({ ...prev, [cardId]: null }));
                  }
                }}
                title={
                  activeOption
                    ? "눌러서 빈칸 비우기"
                    : "아래 단어 칩을 눌러 채워보세요"
                }
                className={`inline-flex items-center gap-1.5 px-3.5 py-0.5 rounded-2xl border-2 transition-all cursor-pointer ${
                  activeOption ? theme.slotFilled : theme.slotEmpty
                }`}
              >
                {activeOption ? (
                  <>
                    <span>{activeOption.emoji}</span>
                    <span>{activeOption.english}</span>
                  </>
                ) : (
                  <span>___</span>
                )}
              </button>
              {parts[1] && <span>{parts[1]}</span>}
            </div>

            <div className="text-sm sm:text-base text-slate-500 font-medium mt-1">
              {activeOption ? activeOption.fullKorean : sub.emptyKorean}
            </div>
          </div>

          <button
            type="button"
            onClick={() => speak(spoken, speechId)}
            className={`modu-tactile-btn h-10 sm:h-11 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-bold shrink-0 cursor-pointer transition-all self-start sm:self-center ${
              isSpeaking
                ? "bg-blue-600 text-white ring-4 ring-blue-200 scale-103"
                : "bg-blue-500 hover:bg-blue-600 text-white shadow-2xs"
            }`}
          >
            <Volume2
              size={17}
              className={isSpeaking ? "animate-bounce" : ""}
            />
            <span>
              {tGrade(grade, "문장 듣기", "문장 듣기", "Listen")}
            </span>
          </button>
        </div>

        {/* Grammatically Matching Word-Swap Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {sub.options.map((opt) => {
            const isSel = activeOptId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setSlotMap((prev) => ({ ...prev, [cardId]: opt.id }));
                  speak(
                    sub.templateEn.replace("{slot}", opt.english),
                    speechId
                  );
                }}
                className={`modu-tactile-btn px-3 py-1.5 rounded-2xl border-2 inline-flex items-center gap-1.5 cursor-pointer text-sm font-bold transition-all ${
                  isSel ? theme.chipActive : theme.chipHover
                }`}
              >
                <span className="text-base leading-none">{opt.emoji}</span>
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

  const tipCopy = tGrade(
    grade,
    "빈칸 [ ___ ]에 단어 칩을 눌러 문장을 완성하고, 듣기 버튼으로 원어민 발음을 2~3번 따라 읽어보세요.",
    "Tap a word chip to fill in the [ ___ ] blank, then listen and repeat the sentence out loud.",
    "Click any word chip to complete the sentence, listen to it aloud, and repeat at your own pace."
  );

  return (
    <div className="space-y-4 animate-bounce-in">
      {/* ── 1. Compact Inline Header & Tip Popover ───────────────────── */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            {grade === 4 ? (
              <div
                role="tablist"
                aria-label="4학년 문장 패턴 / 문법 전환"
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
                  <span>4학년 문장 패턴 ({gradePatterns.length})</span>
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
                  <span>4학년 문법 정리 ({GRADE4_TEXTBOOK_LESSONS.length})</span>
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

          <div className="text-xs font-semibold text-slate-500 ml-auto">
            {grade === 4 && sectionMode === "grammar"
              ? `${filteredGrammarLessons.length}개 단원`
              : selectedPublisher !== "all" && hasTextbookMapping
              ? `${lessonGroups.length}개 단원`
              : `${gradePatterns.length}개 패턴`}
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

      {/* ── 2. Unified Single-Row Filter Strip (Grades 3 & 4) ────────── */}
      {hasTextbookMapping && (
        <div className="bg-white/85 backdrop-blur-xs rounded-2xl border border-slate-200/80 px-3 sm:px-4 py-2.5 space-y-2 shadow-2xs">
          {/* Publisher Selector Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 pr-1.5 shrink-0">
              <BookOpen size={14} className="text-slate-400" />
              <span>{grade}학년 교과서</span>
            </span>
            <button
              type="button"
              onClick={() => handleSelectGlobalPublisher("all")}
              className={`h-8 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all shrink-0 ${
                selectedPublisher === "all"
                  ? "bg-slate-800 text-white border-slate-900 shadow-2xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              전체
            </button>
            {GRADE3_PUBLISHERS.map((pub) => {
              const isSelected = selectedPublisher === pub.id;
              return (
                <button
                  key={pub.id}
                  type="button"
                  onClick={() => handleSelectGlobalPublisher(pub.id)}
                  className={`h-8 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all shrink-0 ${
                    isSelected ? pub.activeClass : pub.badgeClass
                  }`}
                >
                  {pub.shortKo}
                </button>
              );
            })}
          </div>

          {/* Inline Lesson Chip Bar (when a specific publisher is selected) */}
          {selectedPublisher !== "all" && publisherLessons.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pt-1.5 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedLessonNo("all")}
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
                    onClick={() =>
                      setSelectedLessonNo((prev) =>
                        prev === l.lesson ? "all" : l.lesson
                      )
                    }
                    className={`h-7 px-2.5 rounded-lg border text-xs font-bold cursor-pointer shrink-0 transition-colors ${
                      isSel
                        ? GRADE3_PUBLISHER_MAP[selectedPublisher].activeClass
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    L{l.lesson}
                    {isSel ? ` · ${l.title}` : ""}
                  </button>
                );
              })}
            </div>
          )}

          {/* Single Horizontally Scrollable Grammar Category Row (Grade 4 Grammar only) */}
          {grade === 4 && sectionMode === "grammar" && (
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
                전체 문법 (12)
              </button>
              {GRADE4_GRAMMAR_CATEGORIES.map((gc) => {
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
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ── 3A. Grade 4 Grammar Tab (Grouped Per Lesson, Every Sentence Type Visible) ── */}
      {grade === 4 && sectionMode === "grammar" && (
        <div className="space-y-5">
          {filteredGrammarLessons.map((gl: Grade4TextbookLesson) => {
            const lessonKey = `${gl.publisherId}-L${gl.lesson}`;
            const pub = GRADE3_PUBLISHER_MAP[gl.publisherId];
            const gCat = GRADE4_GRAMMAR_CATEGORIES.find(
              (c) => c.id === gl.grammarCategory
            );
            const linked = grade4PatternByLessonKey.get(
              `${gl.publisherId}-${gl.lesson}`
            );
            const gSubPatterns = getSubPatternsForGrade4GrammarLesson(
              gl,
              linked?.pattern.id,
              linked?.match,
              VOCAB_LOOKUP
            );
            const sentences = getGrade4LessonSentences(gl);
            const fallbackHeroSentence = sentences[0] ?? gl.title;
            const isCollapsed = Boolean(collapsedLessons[`g4g::${lessonKey}`]);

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
                      [`g4g::${lessonKey}`]: !isCollapsed,
                    }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setCollapsedLessons((prev) => ({
                        ...prev,
                        [`g4g::${lessonKey}`]: !isCollapsed,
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
                  <div className="space-y-3">
                    {/* Separate Interactive Cards for Every Sentence Type */}
                    {gSubPatterns.length > 0 ? (
                      <div className="space-y-2.5">
                        {gSubPatterns.map((sub, si) =>
                          renderSentenceTypeCard({
                            cardId: `${lessonKey}::${sub.id}`,
                            sub,
                            defaultMatch: si === 0 ? linked?.match : null,
                            slotMap: grammarSlots,
                            setSlotMap: setGrammarSlots,
                            speechPrefix: "gslot",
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
                            {fallbackHeroSentence}
                          </div>
                          <div className="text-sm text-slate-500 font-medium mt-1">
                            {translateTextbookExpression(fallbackHeroSentence) ||
                              gl.grammarKo}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speak(fallbackHeroSentence, `gslot-${lessonKey}`)
                          }
                          className="modu-tactile-btn h-10 px-4 rounded-2xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold inline-flex items-center gap-2 shrink-0 cursor-pointer"
                        >
                          <Volume2 size={17} />
                          <span>문장 듣기</span>
                        </button>
                      </div>
                    )}

                    {/* Shared Once-Per-Lesson Reference Card: Grammar Note + 교과서 표현 + Key Words */}
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
                      <div className="border-l-4 border-indigo-400 pl-3.5 py-0.5 space-y-1 text-xs sm:text-sm">
                        <div className="text-indigo-950 leading-relaxed">
                          <span className="font-bold text-indigo-700 mr-1.5">
                            📐 문법 포인트:
                          </span>
                          <span
                            className="font-semibold font-english"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {gl.grammar}
                          </span>
                        </div>
                        <div className="text-slate-600 leading-relaxed">
                          <span className="font-bold text-slate-700 mr-1.5">
                            핵심 설명:
                          </span>
                          <span>{gl.grammarKo}</span>
                        </div>
                      </div>

                      {sentences.length > 0 && (
                        <div className="pt-2.5 border-t border-slate-100 space-y-1">
                          <div className="text-xs font-bold text-slate-400">
                            교과서 표현
                          </div>
                          <div className="divide-y divide-slate-100">
                            {sentences.map((s, si) => {
                              const sid = `g4g-${lessonKey}-${si}`;
                              const isPlay = activeSpeech === sid;
                              const koText = translateTextbookExpression(s);
                              return (
                                <div
                                  key={s}
                                  className="py-1.5 flex items-center justify-between gap-3"
                                >
                                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                                    <span
                                      className="text-sm sm:text-base font-bold text-slate-800 font-english"
                                      style={{
                                        fontFamily: "'Fredoka', sans-serif",
                                      }}
                                    >
                                      {s}
                                    </span>
                                    {koText && (
                                      <span className="text-xs sm:text-sm text-slate-500">
                                        {koText}
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => speak(s, sid)}
                                    title="예문 듣기"
                                    className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                                      isPlay
                                        ? "bg-blue-600 text-white"
                                        : "text-blue-500 hover:bg-blue-50"
                                    }`}
                                  >
                                    <Play
                                      size={12}
                                      className={
                                        isPlay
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

                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-400 mr-1">
                          Key Words:
                        </span>
                        {gl.keyWords.map((w) => {
                          const kwId = `g4gkw-${lessonKey}-${w}`;
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() => speakWord(w, kwId)}
                              className={`px-2 py-0.5 rounded-md border text-xs font-semibold cursor-pointer font-english transition-colors ${
                                activeSpeech === kwId
                                  ? "bg-indigo-600 text-white border-indigo-700"
                                  : "bg-slate-50 text-slate-600 border-slate-200/80 hover:bg-indigo-50"
                              }`}
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {w}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* ── 3B-1. Publisher Selected: Global Per-Lesson Grouped View (G3 & G4, all 8 publishers) ── */}
      {(grade !== 4 || sectionMode === "patterns") &&
        selectedPublisher !== "all" &&
        hasTextbookMapping && (
          <div className="space-y-5">
            {lessonGroups.map(({ groupKey, pattern: p, match }) => {
              const pub = GRADE3_PUBLISHER_MAP[match.publisherId];
              const subPatterns = getSubPatternsForCard(p, match, VOCAB_LOOKUP);
              const activeLessonG4: Grade4TextbookLesson | null =
                p.grade === 4
                  ? findGrade4Lesson(match.publisherId, match.lessonOrder)
                  : null;
              const activeLessonG3: TextbookLesson | null =
                p.grade !== 4
                  ? findTextbookLesson(match.publisherId, match.lessonOrder)
                  : null;
              const activeLesson = activeLessonG4 ?? activeLessonG3;
              const sentences = activeLessonG4
                ? getGrade4LessonSentences(activeLessonG4)
                : activeLessonG3
                ? getLessonSentences(activeLessonG3)
                : [];
              const exampleItems = sentences.map((s) => ({
                english: s,
                korean: translateTextbookExpression(s),
              }));
              const activeGrammar =
                p.grade === 4
                  ? match.grammarFocus ?? p.grammarFocus
                  : undefined;
              const activeGrammarKo =
                p.grade === 4
                  ? match.grammarFocusKo ?? p.grammarFocusKo
                  : undefined;
              const activePhonics =
                p.grade === 4
                  ? match.phonicsFocus ?? activeLessonG4?.phonics
                  : undefined;
              const isGrammarNoteOpen = openGrammarNotes[groupKey] ?? false;
              const tipLines = formatTeacherTipLines(p.teacherTip);
              const isCollapsed = Boolean(collapsedLessons[groupKey]);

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
                          })
                        )}
                      </div>

                      {/* Shared Once-Per-Lesson Reference Card */}
                      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
                        {/* Grade 4 collapsible grammar note */}
                        {grade === 4 && (activeGrammar || activePhonics) && (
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

                        {/* Scannable Teacher Tip */}
                        <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex items-start gap-2 leading-relaxed">
                          <span className="font-bold text-amber-700 shrink-0">
                            💡 학습 팁:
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

      {/* ── 3B-2. All Publishers Selected (or Grades 5–6): Topic-Grouped View ── */}
      {(grade !== 4 || sectionMode === "patterns") &&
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
                ? GRADE3_PUBLISHER_MAP[activeMatch.publisherId]
                : null;
              const subPatterns = getSubPatternsForCard(
                p,
                activeMatch,
                VOCAB_LOOKUP
              );
              const activeLessonG4: Grade4TextbookLesson | null =
                activeMatch && p.grade === 4
                  ? findGrade4Lesson(
                      activeMatch.publisherId,
                      activeMatch.lessonOrder
                    )
                  : null;
              const activeLessonG3: TextbookLesson | null =
                activeMatch && p.grade !== 4
                  ? findTextbookLesson(
                      activeMatch.publisherId,
                      activeMatch.lessonOrder
                    )
                  : null;
              const activeLesson = activeLessonG4 ?? activeLessonG3;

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
                const sentences = activeLessonG4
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

              const activeGrammar =
                p.grade === 4
                  ? activeMatch?.grammarFocus ?? p.grammarFocus
                  : undefined;
              const activeGrammarKo =
                p.grade === 4
                  ? activeMatch?.grammarFocusKo ?? p.grammarFocusKo
                  : undefined;
              const activePhonics =
                p.grade === 4
                  ? activeMatch?.phonicsFocus ?? activeLessonG4?.phonics
                  : undefined;
              const isGrammarNoteOpen =
                openGrammarNotes[p.id] ?? Boolean(activeMatch && p.grade === 4);

              const displayPattern = activeMatch?.patternFrame ?? p.pattern;
              const displayKorean = activeMatch ? activeMatch.korean : p.korean;

              const variantGroups = groupTextbookVariants(p.textbookMatches);
              const isVariantsOpen = openVariants[p.id] ?? false;
              const topicNumber = String(idx + 1).padStart(2, "0");
              const tipLines = formatTeacherTipLines(p.teacherTip);
              const cardScopeKey = activeMatch
                ? `${p.id}::${activeMatch.publisherId}-${activeMatch.lessonOrder}`
                : `${p.id}::base`;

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
                          const pub = GRADE3_PUBLISHER_MAP[match.publisherId];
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
                        {grade === 4 && (activeGrammar || activePhonics) && (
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
                                              GRADE3_PUBLISHER_MAP[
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
                            💡 학습 팁:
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
