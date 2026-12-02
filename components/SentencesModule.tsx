"use client";

import { useState, useCallback, useMemo } from "react";
import { Volume2, ChevronDown, ChevronUp, MessageCircle } from "lucide-react";
import { Grade, ViewId, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";
import { SENTENCE_PATTERNS, GRADE_CURRICULUM_DATA } from "@/lib/data";
import { getGradeUiCopy, tGrade } from "@/utils/gradeLanguage";

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
}

export default function SentencesModule({
  grade,
  setView,
  voiceGender = "female",
}: Props) {
  const gradeMeta = GRADE_CURRICULUM_DATA[grade];
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);

  const gradePatterns = useMemo(
    () => SENTENCE_PATTERNS.filter((p) => p.grade === grade),
    [grade]
  );

  const [expanded, setExpanded] = useState<string | null>(
    gradePatterns[0]?.id || null
  );
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);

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

  return (
    <div className="space-y-6 animate-bounce-in">
      {/* Minimal Sub-Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-rose-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-md shadow-rose-100 shrink-0">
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
      <div className="bg-gradient-to-r from-amber-50 via-rose-50/70 to-orange-50/80 border-2 border-rose-200/80 rounded-3xl p-5 sm:p-6 flex items-center gap-4 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-white border border-rose-200 text-rose-600 flex items-center justify-center shrink-0 shadow-2xs">
          <Volume2 size={24} />
        </div>
        <div className="space-y-0.5">
          <div className="text-base sm:text-lg text-rose-950">
            {tGrade(
              grade,
              "🎧 듣고 따라 읽기 팁 (Listen & Repeat!)",
              "🎧 Listen & Repeat · 듣고 큰 소리로 따라 읽어보세요!",
              "🎧 Listen & Repeat Practice Tip!"
            )}
          </div>
          <p className="text-sm sm:text-base text-slate-700">
            {tGrade(
              grade,
              "각 문장 옆의 🔊 스피커 버튼을 눌러 원어민 발음을 먼저 듣고, 스스로 큰 소리로 2~3번씩 따라 읽으며 문장 패턴을 익혀보세요!",
              "Tap the 🔊 speaker button to listen to native pronunciation, then repeat each sentence out loud 2–3 times! 원어민 소리를 듣고 큰 소리로 따라 읽어보세요!",
              "Click the 🔊 speaker icon next to any pattern or example sentence to hear natural native pronunciation, then shadow it out loud to build fluency!"
            )}
          </p>
        </div>
      </div>

      {/* Patterns Accordion List */}
      <div className="space-y-5">
        {gradePatterns.map((p) => {
          const isExpanded = expanded === p.id;
          return (
            <div
              key={p.id}
              className={`bg-white rounded-3xl border-2 transition-all shadow-xs overflow-hidden ${
                isExpanded
                  ? "border-rose-300 shadow-md ring-2 ring-rose-100"
                  : "border-slate-200 hover:border-rose-200"
              }`}
            >
              {/* Pattern Header */}
              <div
                className="flex items-center justify-between p-6 sm:p-7 cursor-pointer hover:bg-rose-50/40 transition-colors gap-4 flex-wrap sm:flex-nowrap"
                onClick={() => setExpanded(isExpanded ? null : p.id)}
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <div
                    className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 text-white font-bold text-lg sm:text-2xl shadow-sm font-english"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {p.pattern}
                  </div>
                  <div>
                    <div
                      className="text-slate-900 font-bold text-xl sm:text-2xl font-korean"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {p.korean}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-400">
                      {p.curriculumCategory} · {ui.sentencesPage.examplesCount(p.examples.length)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(
                        p.pattern.replace(/___/g, "something"),
                        `pat-${p.id}`
                      );
                    }}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                      activeSpeech === `pat-${p.id}`
                        ? "bg-blue-600 text-white ring-4 ring-blue-200 scale-105"
                        : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white border border-blue-200"
                    }`}
                    title="패턴 발음 듣기"
                  >
                    <Volume2
                      size={22}
                      className={activeSpeech === `pat-${p.id}` ? "animate-bounce" : ""}
                    />
                  </button>

                  <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                    {isExpanded ? <ChevronUp size={22} /> : <ChevronDown size={22} />}
                  </div>
                </div>
              </div>

              {/* Expanded Examples Box */}
              {isExpanded && (
                <div className="px-6 sm:px-7 pb-7 pt-2 space-y-4 bg-gradient-to-b from-white to-rose-50/30 border-t border-rose-100 animate-bounce-in">
                  <div className="space-y-3 pt-2">
                    {p.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-rose-100 shadow-xs hover:border-rose-300 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <span className="text-3xl sm:text-4xl">{ex.emoji}</span>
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
                          onClick={() => speak(ex.english, `ex-${p.id}-${i}`)}
                          className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                            activeSpeech === `ex-${p.id}-${i}`
                              ? "bg-blue-600 text-white ring-2 ring-blue-300"
                              : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white"
                          }`}
                          title="예문 발음 듣기"
                        >
                          <Volume2
                            size={20}
                            className={activeSpeech === `ex-${p.id}-${i}` ? "animate-bounce" : ""}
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
