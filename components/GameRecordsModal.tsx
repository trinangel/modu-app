"use client";

import { useEffect } from "react";
import { Trash2, Trophy, X } from "lucide-react";
import type { Grade } from "@/lib/types";
import {
  formatScoreDate,
  getTopScoresForMode,
  type ScoreRecord,
} from "@/lib/scoreboard";
import { tGrade } from "@/utils/gradeLanguage";

interface Props {
  isOpen: boolean;
  grade: Grade;
  records: ScoreRecord[];
  onClearAll: () => void;
  onClose: () => void;
}

const GAME_MODES = [
  { mode: "snake" as const, emoji: "🐛", label: "단어 뱀 게임" },
  { mode: "quiz" as const, emoji: "🎯", label: "4지선다 퀴즈" },
  { mode: "maze" as const, emoji: "🐥", label: "미로 추격전" },
  { mode: "pairs" as const, emoji: "🔗", label: "단어 짝맞추기" },
  { mode: "soundpop" as const, emoji: "🫧", label: "사운드 팝" },
];

export default function GameRecordsModal({
  isOpen,
  grade,
  records,
  onClearAll,
  onClose,
}: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-game-records-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl border-2 border-amber-200 max-w-5xl w-full max-h-[86vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4 animate-bounce-in"
      >
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2
            id="account-game-records-title"
            className="text-xl sm:text-2xl font-jua-readable text-slate-900 flex items-center gap-2"
          >
            <Trophy size={22} className="text-amber-500 shrink-0" />
            <span>
              {tGrade(
                grade,
                "내 게임 기록 보기",
                "내 게임 기록 · Scoreboard",
                "My Game Records"
              )}
            </span>
          </h2>

          <div className="flex items-center gap-2.5">
            {records.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="h-9 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-jua-readable inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Trash2 size={14} />
                <span>전체 기록 초기화</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {records.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-amber-200/80 bg-amber-50/40 p-6 text-center text-sm sm:text-base font-jua-readable text-slate-600">
            아직 저장된 게임 기록이 없어요! 게임을 플레이하면 최고 점수가 자동으로 저장돼요.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {GAME_MODES.map(({ mode, emoji, label }) => {
              const topList = getTopScoresForMode(records, mode, 3);
              const best = topList[0]?.score ?? 0;
              return (
                <div
                  key={mode}
                  className="rounded-2xl border-2 border-amber-100 bg-amber-50/35 p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-amber-100 pb-2">
                    <span className="text-sm sm:text-[15px] font-jua-readable text-slate-800 flex items-center gap-1.5 truncate">
                      <span>{emoji}</span>
                      <span className="truncate">{label}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs whitespace-nowrap">
                      {best}점
                    </span>
                  </div>

                  {topList.length === 0 ? (
                    <div className="text-xs sm:text-sm font-jua-readable text-slate-400 py-2 text-center">
                      아직 기록 없음
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {topList.map((rec, idx) => (
                        <div
                          key={rec.id}
                          className="flex items-center justify-between gap-1.5 text-xs bg-white px-2.5 py-1.5 rounded-xl border border-amber-100"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span>
                              {idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}
                            </span>
                            <span className="text-amber-950 font-jua-readable whitespace-nowrap">
                              {rec.score}점
                            </span>
                            {rec.bestStreak > 0 && (
                              <span className="text-orange-700 whitespace-nowrap">
                                🔥{rec.bestStreak}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            {formatScoreDate(rec.dateIso)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
