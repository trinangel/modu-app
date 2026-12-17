"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import {
  Volume2,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  RotateCcw,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { Grade, ViewId, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";
import {
  SENTENCE_PATTERNS,
  SentencePattern,
  SentenceSlotOption,
  SentenceSlotPractice,
  GRADE3_PUBLISHERS,
  GRADE3_PUBLISHER_MAP,
  PublisherId,
  TextbookLessonMatch,
  vocabularyData,
} from "@/lib/data";
import {
  findTextbookLesson,
  getLessonSentences,
  getLessonSlotWords,
  slotKindFor,
  type TextbookLesson,
} from "@/data/grade3Textbooks";
import { getGradeUiCopy, tGrade } from "@/utils/gradeLanguage";

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
}

interface SentenceTheme {
  headerBorder: string;
  headerIcon: string;
  tipBg: string;
  tipBorder: string;
  tipText: string;
  cardActive: string;
  cardHover: string;
  headerHover: string;
  patternBadge: string;
  slotEmpty: string;
  slotFilled: string;
  chipActive: string;
  chipHover: string;
  previewBg: string;
  repeatPromptBg: string;
}

const GRADE_SENTENCE_THEMES: Record<Grade, SentenceTheme> = {
  // 3rd Grade: Soft Pastel Red / Coral
  3: {
    headerBorder: "border-rose-200",
    headerIcon: "bg-rose-100 text-rose-600 shadow-rose-100",
    tipBg: "bg-gradient-to-r from-rose-50/90 via-amber-50/70 to-orange-50/70",
    tipBorder: "border-rose-200/80",
    tipText: "text-rose-950",
    cardActive: "border-rose-300 shadow-md ring-2 ring-rose-100",
    cardHover: "border-slate-200 hover:border-rose-200",
    headerHover: "hover:bg-rose-50/40",
    patternBadge: "from-rose-400 to-orange-400",
    slotEmpty: "bg-rose-100 text-rose-800 border-rose-300",
    slotFilled: "bg-rose-500 text-white border-rose-600",
    chipActive: "bg-rose-500 text-white border-rose-600 shadow-sm",
    chipHover: "bg-white border-rose-200/90 hover:border-rose-400 hover:bg-rose-50/60",
    previewBg: "from-rose-50/70 via-white to-amber-50/50 border-rose-200",
    repeatPromptBg: "bg-rose-50/80 border-rose-200 text-rose-900",
  },
  // 4th Grade: Soft Pastel Yellow / Amber
  4: {
    headerBorder: "border-amber-200",
    headerIcon: "bg-amber-100 text-amber-700 shadow-amber-100",
    tipBg: "bg-gradient-to-r from-amber-50/95 via-yellow-50/80 to-orange-50/60",
    tipBorder: "border-amber-200/90",
    tipText: "text-amber-950",
    cardActive: "border-amber-300 shadow-md ring-2 ring-amber-100",
    cardHover: "border-slate-200 hover:border-amber-200",
    headerHover: "hover:bg-amber-50/40",
    patternBadge: "from-amber-400 to-orange-400",
    slotEmpty: "bg-amber-100 text-amber-900 border-amber-300",
    slotFilled: "bg-amber-500 text-white border-amber-600",
    chipActive: "bg-amber-500 text-white border-amber-600 shadow-sm",
    chipHover: "bg-white border-amber-200/90 hover:border-amber-400 hover:bg-amber-50/60",
    previewBg: "from-amber-50/70 via-white to-yellow-50/50 border-amber-200",
    repeatPromptBg: "bg-amber-50/90 border-amber-200 text-amber-950",
  },
  // 5th Grade: Soft Pastel Green / Emerald
  5: {
    headerBorder: "border-emerald-200",
    headerIcon: "bg-emerald-100 text-emerald-700 shadow-emerald-100",
    tipBg: "bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-lime-50/70",
    tipBorder: "border-emerald-200/80",
    tipText: "text-emerald-950",
    cardActive: "border-emerald-300 shadow-md ring-2 ring-emerald-100",
    cardHover: "border-slate-200 hover:border-emerald-200",
    headerHover: "hover:bg-emerald-50/40",
    patternBadge: "from-emerald-500 to-teal-500",
    slotEmpty: "bg-emerald-100 text-emerald-900 border-emerald-300",
    slotFilled: "bg-emerald-600 text-white border-emerald-700",
    chipActive: "bg-emerald-600 text-white border-emerald-700 shadow-sm",
    chipHover: "bg-white border-emerald-200/90 hover:border-emerald-400 hover:bg-emerald-50/60",
    previewBg: "from-emerald-50/70 via-white to-teal-50/50 border-emerald-200",
    repeatPromptBg: "bg-emerald-50/80 border-emerald-200 text-emerald-950",
  },
  // 6th Grade: Soft Pastel Blue / Sky
  6: {
    headerBorder: "border-sky-200",
    headerIcon: "bg-sky-100 text-sky-700 shadow-sky-100",
    tipBg: "bg-gradient-to-r from-sky-50/90 via-blue-50/70 to-indigo-50/70",
    tipBorder: "border-sky-200/80",
    tipText: "text-sky-950",
    cardActive: "border-sky-300 shadow-md ring-2 ring-sky-100",
    cardHover: "border-slate-200 hover:border-sky-200",
    headerHover: "hover:bg-sky-50/40",
    patternBadge: "from-sky-500 to-indigo-500",
    slotEmpty: "bg-sky-100 text-sky-900 border-sky-300",
    slotFilled: "bg-sky-600 text-white border-sky-700",
    chipActive: "bg-sky-600 text-white border-sky-700 shadow-sm",
    chipHover: "bg-white border-sky-200/90 hover:border-sky-400 hover:bg-sky-50/60",
    previewBg: "from-sky-50/70 via-white to-indigo-50/50 border-sky-200",
    repeatPromptBg: "bg-sky-50/80 border-sky-200 text-sky-950",
  },
};

// ── Textbook-lesson driven slot options (fill-in-the-blank from a lesson's Key Words) ──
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

function buildLessonSlotPractice(
  patternId: string,
  base: SentenceSlotPractice,
  lesson: TextbookLesson
): SentenceSlotPractice | null {
  const kind = slotKindFor(patternId, base.templateEn);
  if (!kind) return null;
  const words = getLessonSlotWords(kind, lesson);
  if (words.length < 2) return null;
  const options: SentenceSlotOption[] = words.map((w) => {
    const v = VOCAB_LOOKUP.get(w.word.toLowerCase());
    const korean = v?.korean ?? w.word;
    return {
      id: w.word.toLowerCase(),
      english: w.english,
      korean,
      emoji: v?.emoji ?? "💬",
      fullKorean: base.baseKorean.replace("[ ___ ]", korean),
    };
  });
  return { ...base, options };
}

function getActiveSlotPractice(
  p: SentencePattern,
  match: TextbookLessonMatch | null | undefined
): SentenceSlotPractice | undefined {
  const base = match?.slotPractice ?? p.slotPractice;
  if (!base) return undefined;
  if (!match) return base;
  const lesson = findTextbookLesson(match.publisherId, match.lessonOrder);
  return (lesson ? buildLessonSlotPractice(p.id, base, lesson) : null) ?? base;
}

function resolveDefaultSlotId(
  p: SentencePattern,
  match: TextbookLessonMatch
): string | null {
  const sp = getActiveSlotPractice(p, match);
  if (!sp) return null;
  const target = match.spokenSentence.trim().toLowerCase();
  const hit = sp.options.find(
    (o) => sp.templateEn.replace("{slot}", o.english).toLowerCase() === target
  );
  if (hit) return hit.id;
  if (match.defaultSlotId && sp.options.some((o) => o.id === match.defaultSlotId)) {
    return match.defaultSlotId;
  }
  return null;
}

function formatPatternFrame(pattern: string): string {
  return pattern.replace(/___/g, "[ ___ ]");
}

function buildSpokenSentence(
  pattern: SentencePattern,
  slotPractice: SentenceSlotPractice | undefined,
  option: SentenceSlotOption | null
): string {
  if (slotPractice) {
    if (option) {
      return slotPractice.templateEn.replace("{slot}", option.english);
    }
    if (pattern.canonicalSentences && pattern.canonicalSentences.length > 0) {
      return pattern.canonicalSentences[0];
    }
    return slotPractice.templateEn.replace(
      "{slot}",
      slotPractice.options[0]?.english ?? ""
    );
  }
  return pattern.canonicalSentences?.[0] ?? pattern.pattern.replace(/___/g, "");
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

  const [selectedPublisher, setSelectedPublisher] = useState<
    PublisherId | "all"
  >("all");
  const [selectedLessonByPattern, setSelectedLessonByPattern] = useState<
    Record<string, number | null>
  >({});
  const [openVariants, setOpenVariants] = useState<Record<string, boolean>>({});
  const [expanded, setExpanded] = useState<string | null>(
    gradePatterns[0]?.id || null
  );
  const [selectedSlots, setSelectedSlots] = useState<
    Record<string, string | null>
  >({});
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

  const publisherLessonCounts = useMemo(() => {
    const counts = new Map<PublisherId, number>();
    for (const p of gradePatterns) {
      for (const m of p.textbookMatches ?? []) {
        counts.set(m.publisherId, (counts.get(m.publisherId) ?? 0) + 1);
      }
    }
    return counts;
  }, [gradePatterns]);

  const filteredPatterns = useMemo(() => {
    if (selectedPublisher === "all" || !hasTextbookMapping) {
      return gradePatterns;
    }
    const minLessonOrder = (pattern: SentencePattern): number => {
      const orders = (pattern.textbookMatches ?? [])
        .filter((m) => m.publisherId === selectedPublisher)
        .map((m) => m.lessonOrder);
      return orders.length > 0 ? Math.min(...orders) : Number.MAX_SAFE_INTEGER;
    };
    return gradePatterns
      .filter((p) =>
        p.textbookMatches?.some((m) => m.publisherId === selectedPublisher)
      )
      .slice()
      .sort((a, b) => minLessonOrder(a) - minLessonOrder(b));
  }, [gradePatterns, hasTextbookMapping, selectedPublisher]);

  // Reset publisher filter, per-card lessons, and variant toggles when switching grades
  useEffect(() => {
    setSelectedPublisher("all");
    setSelectedLessonByPattern({});
    setSelectedSlots({});
    setOpenVariants({});
  }, [grade]);

  // Keep an active visible pattern expanded whenever the filtered list changes
  useEffect(() => {
    setExpanded((prev) => {
      if (prev && filteredPatterns.some((p) => p.id === prev)) return prev;
      return filteredPatterns[0]?.id || null;
    });
  }, [filteredPatterns]);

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
    if (nextPub === "all") {
      setSelectedLessonByPattern({});
      setSelectedSlots({});
      return;
    }
    const nextLessons: Record<string, number | null> = {};
    const nextSlots: Record<string, string | null> = {};
    for (const p of gradePatterns) {
      const mIdx = (p.textbookMatches ?? []).findIndex(
        (m) => m.publisherId === nextPub
      );
      if (mIdx >= 0 && p.textbookMatches) {
        nextLessons[p.id] = mIdx;
        nextSlots[p.id] = resolveDefaultSlotId(p, p.textbookMatches[mIdx]);
      } else {
        nextLessons[p.id] = null;
        nextSlots[p.id] = null;
      }
    }
    setSelectedLessonByPattern(nextLessons);
    setSelectedSlots(nextSlots);
  };

  const handleToggleCardLesson = (pattern: SentencePattern, mIdx: number) => {
    const isAlreadyActive = selectedLessonByPattern[pattern.id] === mIdx;
    if (isAlreadyActive) {
      setSelectedLessonByPattern((prev) => ({
        ...prev,
        [pattern.id]: null,
      }));
      setSelectedSlots((prev) => ({
        ...prev,
        [pattern.id]: null,
      }));
      return;
    }
    const match = pattern.textbookMatches?.[mIdx];
    setSelectedLessonByPattern((prev) => ({
      ...prev,
      [pattern.id]: mIdx,
    }));
    setSelectedSlots((prev) => ({
      ...prev,
      [pattern.id]: match ? resolveDefaultSlotId(pattern, match) : null,
    }));
    setExpanded(pattern.id);
  };

  const handleSelectSlot = (
    pattern: SentencePattern,
    slotPractice: SentenceSlotPractice | undefined,
    option: SentenceSlotOption
  ) => {
    setSelectedSlots((prev) => ({
      ...prev,
      [pattern.id]: option.id,
    }));
    const fullSentence = buildSpokenSentence(pattern, slotPractice, option);
    speak(fullSentence, `slot-${pattern.id}`);
  };

  const handleClearSlot = (patternId: string) => {
    setSelectedSlots((prev) => ({
      ...prev,
      [patternId]: null,
    }));
  };

  return (
    <div className="space-y-6 animate-bounce-in">
      {/* Sub-Page Header */}
      <div
        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border shadow-sm ${theme.headerBorder}`}
      >
        <div className="flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-md shrink-0 ${theme.headerIcon}`}
          >
            <MessageCircle size={28} />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-normal text-slate-900 tracking-tight">
              {ui.sentencesPage.headerTitle(grade)}
            </h2>
            <p className="text-sm sm:text-base text-slate-500">
              {ui.sentencesPage.headerSub}
            </p>
          </div>
        </div>
      </div>

      {/* Encouraging Listen & Repeat Note Banner */}
      <div
        className={`${theme.tipBg} border-2 ${theme.tipBorder} rounded-3xl p-5 sm:p-6 flex items-center gap-4 shadow-2xs`}
      >
        <div
          className={`w-12 h-12 rounded-2xl bg-white border flex items-center justify-center shrink-0 shadow-2xs ${theme.headerBorder} ${theme.tipText}`}
        >
          <Volume2 size={24} />
        </div>
        <div className="space-y-0.5">
          <div className={`text-base sm:text-lg ${theme.tipText}`}>
            {tGrade(
              grade,
              "🎧 듣고 따라 읽기 팁 (Listen & Repeat!)",
              "🎧 Listen & Repeat · 단어를 바꿔 넣으며 따라 읽어보세요!",
              "🎧 Listen & Repeat Practice Tip!"
            )}
          </div>
          <p className="text-sm sm:text-base text-slate-700 break-keep">
            {tGrade(
              grade,
              "빈칸 [ ___ ]에 들어갈 단어 칩을 톡 눌러 문장을 완성해 보세요! 바뀐 문장의 원어민 소리를 듣고 큰 소리로 2~3번 따라 읽으며 익혀요.",
              "Tap any word chip below to swap it into the [ ___ ] blank, listen to the new sentence, and repeat it out loud 2–3 times! 단어 칩을 눌러 문장을 바꿔 읽어요.",
              "Click any word chip to fill in the [ ___ ] slot, hear the full sentence spoken aloud, and repeat it softly at your own pace!"
            )}
          </p>
        </div>
      </div>

      {/* Publisher Filter Bar (for textbook-aligned grades) */}
      {hasTextbookMapping && (
        <div className="bg-white rounded-3xl border-2 border-slate-200/80 p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-800">
              <BookOpen size={18} className="text-rose-500 shrink-0" />
              <span>교과서 출판사별 모아보기</span>
              <span className="text-xs sm:text-sm font-normal text-slate-500">
                2022 개정 3학년 8종 교과서 (출판사를 누르면 단원 순서대로 보여요)
              </span>
            </div>
            {selectedPublisher !== "all" && (
              <button
                type="button"
                onClick={() => handleSelectGlobalPublisher("all")}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 cursor-pointer"
              >
                전체 보기 ({gradePatterns.length}주제)
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelectGlobalPublisher("all")}
              className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                selectedPublisher === "all"
                  ? "bg-slate-800 text-white border-slate-900 shadow-xs"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
              }`}
            >
              전체 (8종 · {gradePatterns.length}주제)
            </button>
            {GRADE3_PUBLISHERS.map((pub) => {
              const isSelected = selectedPublisher === pub.id;
              const lessonCount = publisherLessonCounts.get(pub.id) ?? 0;
              return (
                <button
                  key={pub.id}
                  type="button"
                  onClick={() => handleSelectGlobalPublisher(pub.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected ? pub.activeClass : pub.badgeClass
                  }`}
                >
                  <span>{pub.shortKo}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.2 rounded-md ${
                      isSelected
                        ? "bg-white/25 text-white"
                        : "bg-white/80 text-slate-600"
                    }`}
                  >
                    {lessonCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Patterns Accordion List */}
      <div className="space-y-5">
        {filteredPatterns.map((p, idx) => {
          const isExpanded = expanded === p.id;
          const activeLessonIdx = selectedLessonByPattern[p.id] ?? null;
          const activeMatch =
            activeLessonIdx !== null
              ? p.textbookMatches?.[activeLessonIdx] ?? null
              : null;
          const activePub = activeMatch
            ? GRADE3_PUBLISHER_MAP[activeMatch.publisherId]
            : null;
          const activeSlotPractice = getActiveSlotPractice(p, activeMatch);
          const activeLesson = activeMatch
            ? findTextbookLesson(activeMatch.publisherId, activeMatch.lessonOrder)
            : null;
          const exampleItems = (() => {
            if (!activeLesson) return p.examples;
            const koreanBySentence = new Map<string, string>();
            const emojiBySentence = new Map<string, string>();
            for (const ex of p.examples) {
              koreanBySentence.set(ex.english.toLowerCase(), ex.korean);
              emojiBySentence.set(ex.english.toLowerCase(), ex.emoji);
            }
            for (const tm of p.textbookMatches ?? []) {
              koreanBySentence.set(tm.spokenSentence.toLowerCase(), tm.korean);
            }
            return getLessonSentences(activeLesson).map((s) => ({
              english: s,
              korean: koreanBySentence.get(s.toLowerCase()) ?? "",
              emoji: emojiBySentence.get(s.toLowerCase()) ?? "💬",
            }));
          })();
          const displayPattern = activeMatch?.patternFrame ?? p.pattern;
          const displayKorean = activeMatch ? activeMatch.korean : p.korean;

          const activeOptionId = selectedSlots[p.id] ?? null;
          const activeOption =
            activeSlotPractice?.options.find((o) => o.id === activeOptionId) ??
            null;
          const headerSpokenSentence =
            activeMatch?.spokenSentence ??
            buildSpokenSentence(p, activeSlotPractice, activeOption);
          const slotSpokenSentence = buildSpokenSentence(
            p,
            activeSlotPractice,
            activeOption
          );
          const isSlotSpeaking = activeSpeech === `slot-${p.id}`;
          const variantGroups = groupTextbookVariants(p.textbookMatches);
          const isVariantsOpen =
            openVariants[p.id] ??
            (selectedPublisher !== "all" &&
              variantGroups.some((g) =>
                g.matches.some((m) => m.publisherId === selectedPublisher)
              ));
          const topicNumber = String(
            gradePatterns.findIndex((gp) => gp.id === p.id) + 1 || idx + 1
          ).padStart(2, "0");

          // Split English slot template into [before, after] around `{slot}`
          const templateParts = activeSlotPractice
            ? activeSlotPractice.templateEn.split("{slot}")
            : [displayPattern];

          return (
            <div
              key={p.id}
              className={`bg-white rounded-3xl border-2 transition-all shadow-xs overflow-hidden ${
                isExpanded ? theme.cardActive : theme.cardHover
              }`}
            >
              {/* Pattern Header */}
              <div
                className={`flex items-start justify-between p-5 sm:p-7 cursor-pointer transition-colors gap-4 flex-wrap sm:flex-nowrap ${theme.headerHover}`}
                onClick={() => setExpanded(isExpanded ? null : p.id)}
              >
                <div className="space-y-2.5 min-w-0 flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-600 tabular-nums shrink-0">
                      {topicNumber}
                    </span>
                    <div
                      className={`px-4 sm:px-5 py-2 rounded-2xl bg-gradient-to-r ${theme.patternBadge} text-white font-bold text-base sm:text-xl shadow-sm font-english break-words`}
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {formatPatternFrame(displayPattern)}
                    </div>
                    <div className="min-w-0">
                      <div
                        className="text-slate-900 font-bold text-lg sm:text-2xl font-korean"
                        style={{ fontFamily: "'Poor Story', sans-serif" }}
                      >
                        {displayKorean}
                      </div>
                      <div className="text-xs sm:text-sm text-slate-500">
                        {p.curriculumCategory}
                        {p.topicTitleEn ? ` (${p.topicTitleEn})` : ""} ·{" "}
                        {ui.sentencesPage.examplesCount(p.examples.length)}
                      </div>
                    </div>
                  </div>

                  {/* Clickable Textbook Publisher & Lesson Badges (syncs card sentence structure) */}
                  {p.textbookMatches && p.textbookMatches.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {p.textbookMatches.map((match, mIdx) => {
                        const pub = GRADE3_PUBLISHER_MAP[match.publisherId];
                        const isActiveLesson = activeLessonIdx === mIdx;
                        const isDimmed =
                          (activeLessonIdx !== null && !isActiveLesson) ||
                          (activeLessonIdx === null &&
                            selectedPublisher !== "all" &&
                            selectedPublisher !== match.publisherId);
                        return (
                          <button
                            key={`${match.publisherId}-${match.lesson}-${mIdx}`}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCardLesson(p, mIdx);
                            }}
                            title={`${pub.nameKo} ${match.lesson}: "${match.title}" (클릭하여 문장 구조 적용)`}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                              isActiveLesson ? pub.activeClass : pub.badgeClass
                            } ${isDimmed ? "opacity-50 hover:opacity-100" : ""}`}
                          >
                            <span>
                              {pub.shortKo} {match.lesson}
                            </span>
                            {match.isExplicitVariant && (
                              <span
                                className={`text-[10px] px-1 py-0.2 rounded ${
                                  isActiveLesson
                                    ? "bg-white/25 text-white"
                                    : "bg-white/90 text-rose-700 border border-rose-200"
                                }`}
                              >
                                변형
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(headerSpokenSentence, `pat-${p.id}`);
                    }}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      activeSpeech === `pat-${p.id}`
                        ? "bg-blue-600 text-white ring-4 ring-blue-200 scale-105"
                        : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white border border-blue-200"
                    }`}
                    title="문장 발음 듣기"
                  >
                    <Volume2
                      size={22}
                      className={
                        activeSpeech === `pat-${p.id}` ? "animate-bounce" : ""
                      }
                    />
                  </button>

                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                    {isExpanded ? (
                      <ChevronUp size={22} />
                    ) : (
                      <ChevronDown size={22} />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Interactive Slot-Substitution Studio & Examples */}
              {isExpanded && (
                <div className="px-6 sm:px-7 pb-7 pt-4 space-y-5 bg-gradient-to-b from-white to-slate-50/40 border-t border-slate-100 animate-bounce-in">
                  {/* Guided Slot-Substitution Builder */}
                  {activeSlotPractice && (
                    <div
                      className={`rounded-3xl border-2 bg-gradient-to-br p-5 sm:p-6 space-y-4 ${theme.previewBg}`}
                    >
                      {/* Top Row: Practice Badge + Active Textbook Indicator + Reset Slot Button */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm text-slate-700 shadow-2xs">
                            <Sparkles size={14} className="text-amber-500" />
                            <span>
                              {tGrade(
                                grade,
                                activeSlotPractice.slotLabelKo,
                                activeSlotPractice.slotLabelBilingual,
                                activeSlotPractice.slotLabelEn
                              )}
                            </span>
                          </span>
                          {activeMatch && activePub && (
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-bold ${activePub.activeClass}`}
                            >
                              <span>
                                {activePub.shortKo} {activeMatch.lesson} 적용 중
                              </span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {activeMatch && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLessonByPattern((prev) => ({
                                  ...prev,
                                  [p.id]: null,
                                }));
                                handleClearSlot(p.id);
                              }}
                              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs text-slate-600 cursor-pointer transition-colors"
                            >
                              <span>기본 패턴으로</span>
                            </button>
                          )}
                          {activeOption && (
                            <button
                              type="button"
                              onClick={() => handleClearSlot(p.id)}
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs sm:text-sm text-slate-600 cursor-pointer transition-colors"
                            >
                              <RotateCcw size={13} />
                              <span>
                                {tGrade(
                                  grade,
                                  "[ ___ ] 비우기",
                                  "Reset [ ___ ]",
                                  "Reset Blank"
                                )}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Live Preview Sentence + Korean Meaning + Listen CTA */}
                      <div className="bg-white rounded-2xl border-2 border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                        <div className="space-y-1.5 min-w-0">
                          {/* English Sentence Frame with Highlighted Slot */}
                          <div
                            className="text-xl sm:text-3xl font-bold text-slate-900 leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1 font-english"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            <span>{templateParts[0]}</span>
                            <span
                              key={activeOption?.id ?? "empty"}
                              className={`inline-flex items-center gap-1.5 px-3.5 py-0.5 rounded-xl border-2 transition-all animate-bounce-in ${
                                activeOption
                                  ? theme.slotFilled
                                  : theme.slotEmpty
                              }`}
                            >
                              {activeOption ? (
                                <>
                                  <span>{activeOption.emoji}</span>
                                  <span>{activeOption.english}</span>
                                </>
                              ) : (
                                <span>[ ___ ]</span>
                              )}
                            </span>
                            {templateParts[1] && <span>{templateParts[1]}</span>}
                          </div>

                          {/* Updated Korean Translation */}
                          <div
                            className="text-base sm:text-xl font-bold text-slate-700 font-korean"
                            style={{ fontFamily: "'Poor Story', sans-serif" }}
                          >
                            {activeOption
                              ? activeOption.fullKorean
                              : activeSlotPractice.baseKorean}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            speak(slotSpokenSentence, `slot-${p.id}`)
                          }
                          className={`modu-tactile-btn h-12 px-5 rounded-2xl flex items-center justify-center gap-2 text-sm sm:text-base font-bold shrink-0 cursor-pointer transition-all ${
                            isSlotSpeaking
                              ? "bg-blue-600 text-white ring-4 ring-blue-200 scale-105"
                              : "bg-blue-500 hover:bg-blue-600 text-white shadow-sm"
                          }`}
                          title="완성된 문장 듣기"
                        >
                          <Volume2
                            size={20}
                            className={isSlotSpeaking ? "animate-bounce" : ""}
                          />
                          <span>
                            {tGrade(
                              grade,
                              "문장 듣기",
                              "Listen · 듣기",
                              "Listen"
                            )}
                          </span>
                        </button>
                      </div>

                      {/* Clickable Swap-In Word Chips */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {activeSlotPractice.options.map((opt) => {
                          const isSelected = activeOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                handleSelectSlot(p, activeSlotPractice, opt)
                              }
                              className={`modu-tactile-btn p-3 sm:p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col gap-1 cursor-pointer ${
                                isSelected ? theme.chipActive : theme.chipHover
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-xl sm:text-2xl leading-none">
                                  {opt.emoji}
                                </span>
                                <span
                                  className={`text-sm sm:text-base font-bold leading-tight font-english ${
                                    isSelected ? "text-white" : "text-slate-900"
                                  }`}
                                  style={{
                                    fontFamily: "'Fredoka', sans-serif",
                                  }}
                                >
                                  {opt.english}
                                </span>
                              </div>
                              <span
                                className={`text-xs sm:text-sm font-bold pl-0.5 font-korean ${
                                  isSelected
                                    ? "text-white/90"
                                    : "text-slate-600"
                                }`}
                                style={{
                                  fontFamily: "'Poor Story', sans-serif",
                                }}
                              >
                                {opt.korean}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Low-Anxiety Listen & Repeat Self-Study Prompt */}
                      <div
                        className={`rounded-2xl border px-4 py-2.5 text-xs sm:text-sm flex items-center justify-between gap-2 flex-wrap ${theme.repeatPromptBg}`}
                      >
                        <span>
                          {tGrade(
                            grade,
                            "🗣️ 단어를 눌러 소리를 듣고, 부담 없이 입으로 한 번 따라 말해 보세요!",
                            "🗣️ Listen & Repeat softly at your own pace! 소리를 듣고 편하게 따라 말해 보세요!",
                            "🗣️ Listen & Repeat out loud at your own pace — try all 4 word swaps!"
                          )}
                        </span>
                        <span className="opacity-75 whitespace-nowrap">
                          {activeOption
                            ? tGrade(
                                grade,
                                "✅ 문장 완성!",
                                "✅ Ready · 문장 완성!",
                                "✅ Ready to Repeat"
                              )
                            : tGrade(
                                grade,
                                "👆 위 단어 칩을 눌러보세요",
                                "👆 Tap a chip · 단어를 눌러보세요",
                                "👆 Pick a word chip above"
                              )}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Supporting Textbook Example Sentences */}
                  <div className="space-y-2.5">
                    <div className="text-xs sm:text-sm font-bold text-slate-500 px-1">
                      {tGrade(
                        grade,
                        "📖 함께 익히는 대표 예문",
                        "📖 Sample Examples · 대표 예문",
                        "📖 Sample Sentences"
                      )}
                      {activeLesson && activeMatch && activePub && (
                        <span className="ml-1.5 text-slate-600">
                          · {activePub.shortKo} {activeMatch.lesson} 「{activeLesson.title}」 교과서 표현
                        </span>
                      )}
                    </div>
                    {exampleItems.map((ex, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs hover:border-slate-300 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-3xl sm:text-4xl">
                            {ex.emoji}
                          </span>
                          <div>
                            <div
                              className="font-bold text-slate-900 text-lg sm:text-2xl leading-snug font-english"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {ex.english}
                            </div>
                            <div
                              className="text-slate-600 text-base sm:text-xl font-bold mt-0.5 font-korean"
                              style={{ fontFamily: "'Poor Story', sans-serif" }}
                            >
                              {ex.korean}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speak(ex.english, `ex-${p.id}-${i}`)}
                          className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                            activeSpeech === `ex-${p.id}-${i}`
                              ? "bg-blue-600 text-white ring-2 ring-blue-300"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white border border-blue-100"
                          }`}
                          title="예문 발음 듣기"
                        >
                          <Volume2
                            size={20}
                            className={
                              activeSpeech === `ex-${p.id}-${i}`
                                ? "animate-bounce"
                                : ""
                            }
                          />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Active Textbook Lesson Key Words */}
                  {activeLesson && activeMatch && activePub && (
                    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 space-y-2.5">
                      <div className="text-xs sm:text-sm font-bold text-slate-600 flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] ${activePub.activeClass}`}
                        >
                          {activePub.shortKo} {activeMatch.lesson}
                        </span>
                        <span>
                          핵심 단어 (Key Words) · {activeLesson.keyWords.length}개
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeLesson.keyWords.map((w) => {
                          const kwId = `kw-${p.id}-${w}`;
                          return (
                            <button
                              key={w}
                              type="button"
                              onClick={() => speakWord(w, kwId)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-sm font-semibold cursor-pointer transition-all font-english ${
                                activeSpeech === kwId
                                  ? "bg-blue-600 text-white border-blue-700"
                                  : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-blue-50 hover:border-blue-300"
                              }`}
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              <Volume2 size={12} className="text-blue-500" />
                              <span>{w}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Compact Collapsible Textbook-Specific Phrasing Variants */}
                  {variantGroups.length > 0 && (
                    <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenVariants((prev) => ({
                            ...prev,
                            [p.id]: !isVariantsOpen,
                          }))
                        }
                        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left bg-slate-50/75 hover:bg-slate-100/80 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700">
                          <BookOpen size={15} className="text-slate-500" />
                          <span>
                            {isVariantsOpen
                              ? "교과서별 표현 변형 접기"
                              : `교과서별 표현 변형 보기 (${variantGroups.length}개)`}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                          {isVariantsOpen ? (
                            <ChevronUp size={16} />
                          ) : (
                            <ChevronDown size={16} />
                          )}
                        </span>
                      </button>

                      {isVariantsOpen && (
                        <div className="divide-y divide-slate-100 border-t border-slate-100">
                          {variantGroups.map((group) => {
                            const isVariantSpeaking =
                              activeSpeech === `var-${p.id}-${group.key}`;
                            return (
                              <div
                                key={group.key}
                                className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/50 transition-colors"
                              >
                                <div className="space-y-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {group.matches.map((m, mIdx) => {
                                      const pub =
                                        GRADE3_PUBLISHER_MAP[m.publisherId];
                                      return (
                                        <span
                                          key={`${m.publisherId}-${m.lesson}-${mIdx}`}
                                          className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${
                                            selectedPublisher === m.publisherId
                                              ? pub.activeClass
                                              : pub.badgeClass
                                          }`}
                                        >
                                          {pub.shortKo} {m.lesson}
                                        </span>
                                      );
                                    })}
                                    {group.hasExplicitVariant && (
                                      <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-bold">
                                        추가 변형
                                      </span>
                                    )}
                                  </div>
                                  <div
                                    className="font-bold text-slate-900 text-base sm:text-lg font-english"
                                    style={{
                                      fontFamily: "'Fredoka', sans-serif",
                                    }}
                                  >
                                    {group.spokenSentence}
                                  </div>
                                  <div className="text-xs sm:text-sm text-slate-600">
                                    {group.korean}
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    speak(
                                      group.spokenSentence,
                                      `var-${p.id}-${group.key}`
                                    )
                                  }
                                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                                    isVariantSpeaking
                                      ? "bg-blue-600 text-white ring-2 ring-blue-300"
                                      : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white border border-blue-100"
                                  }`}
                                  title="교과서 표현 듣기"
                                >
                                  <Volume2
                                    size={18}
                                    className={
                                      isVariantSpeaking ? "animate-bounce" : ""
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

                  {/* Teacher's Tip Box */}
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-sm sm:text-base text-amber-900 flex items-center gap-2.5">
                    <span className="text-lg">💡</span>
                    <span>{p.teacherTip}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
