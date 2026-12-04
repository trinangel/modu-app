"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import {
  Volume2,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Grade, ViewId, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";
import {
  SENTENCE_PATTERNS,
  SentencePattern,
  SentenceSlotOption,
} from "@/lib/data";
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

function formatPatternFrame(pattern: string): string {
  return pattern.replace(/___/g, "[ ___ ]");
}

function buildSpokenSentence(
  pattern: SentencePattern,
  option: SentenceSlotOption | null
): string {
  if (pattern.slotPractice) {
    if (option) {
      return pattern.slotPractice.templateEn.replace("{slot}", option.english);
    }
    return pattern.slotPractice.templateEn.replace("{slot}", "something");
  }
  return pattern.pattern.replace(/___/g, "something");
}

export default function SentencesModule({
  grade,
  voiceGender = "female",
}: Props) {
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);
  const theme = GRADE_SENTENCE_THEMES[grade] ?? GRADE_SENTENCE_THEMES[3];

  const gradePatterns = useMemo(
    () => SENTENCE_PATTERNS.filter((p) => p.grade === grade),
    [grade]
  );

  const [expanded, setExpanded] = useState<string | null>(
    gradePatterns[0]?.id || null
  );
  const [selectedSlots, setSelectedSlots] = useState<
    Record<string, string | null>
  >({});
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

  // Keep the first pattern of each grade expanded when switching grades
  useEffect(() => {
    setExpanded(gradePatterns[0]?.id || null);
  }, [grade, gradePatterns]);

  const speak = useCallback(
    (text: string, id: string) => {
      setActiveSpeech(id);
      speakText(text, {
        gender: voiceGender,
        rate: 0.85,
        onEnd: () => setActiveSpeech(null),
        onError: () => setActiveSpeech(null),
      });
    },
    [voiceGender]
  );

  const handleSelectSlot = (
    pattern: SentencePattern,
    option: SentenceSlotOption
  ) => {
    setSelectedSlots((prev) => ({
      ...prev,
      [pattern.id]: option.id,
    }));
    const fullSentence = buildSpokenSentence(pattern, option);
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

      {/* Patterns Accordion List */}
      <div className="space-y-5">
        {gradePatterns.map((p) => {
          const isExpanded = expanded === p.id;
          const activeOptionId = selectedSlots[p.id] ?? null;
          const activeOption =
            p.slotPractice?.options.find((o) => o.id === activeOptionId) ??
            null;
          const spokenSentence = buildSpokenSentence(p, activeOption);
          const isSlotSpeaking = activeSpeech === `slot-${p.id}`;

          // Split English slot template into [before, after] around `{slot}`
          const templateParts = p.slotPractice
            ? p.slotPractice.templateEn.split("{slot}")
            : [p.pattern];

          return (
            <div
              key={p.id}
              className={`bg-white rounded-3xl border-2 transition-all shadow-xs overflow-hidden ${
                isExpanded ? theme.cardActive : theme.cardHover
              }`}
            >
              {/* Pattern Header */}
              <div
                className={`flex items-center justify-between p-6 sm:p-7 cursor-pointer transition-colors gap-4 flex-wrap sm:flex-nowrap ${theme.headerHover}`}
                onClick={() => setExpanded(isExpanded ? null : p.id)}
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <div
                    className={`px-5 py-2.5 rounded-2xl bg-gradient-to-r ${theme.patternBadge} text-white font-bold text-lg sm:text-2xl shadow-sm font-english`}
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {formatPatternFrame(p.pattern)}
                  </div>
                  <div>
                    <div
                      className="text-slate-900 font-bold text-xl sm:text-2xl font-korean"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {p.korean}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-500">
                      {p.curriculumCategory} ·{" "}
                      {ui.sentencesPage.examplesCount(p.examples.length)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(spokenSentence, `pat-${p.id}`);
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
                  {p.slotPractice && (
                    <div
                      className={`rounded-3xl border-2 bg-gradient-to-br p-5 sm:p-6 space-y-4 ${theme.previewBg}`}
                    >
                      {/* Top Row: Practice Badge + Reset Slot Button */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs sm:text-sm text-slate-700 shadow-2xs">
                          <Sparkles size={14} className="text-amber-500" />
                          <span>
                            {tGrade(
                              grade,
                              p.slotPractice.slotLabelKo,
                              p.slotPractice.slotLabelBilingual,
                              p.slotPractice.slotLabelEn
                            )}
                          </span>
                        </span>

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
                              : p.slotPractice.baseKorean}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speak(spokenSentence, `slot-${p.id}`)}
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

                      {/* 4 Clickable Swap-In Word Chips */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {p.slotPractice.options.map((opt) => {
                          const isSelected = activeOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectSlot(p, opt)}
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
                    </div>
                    {p.examples.map((ex, i) => (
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
