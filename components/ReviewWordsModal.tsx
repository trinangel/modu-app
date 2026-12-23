"use client";

import { useEffect, useMemo } from "react";
import { Check, RotateCcw, Trash2, Volume2, X } from "lucide-react";
import { SUPPORT_WORDS, vocabularyData } from "@/lib/data";
import { speakText } from "@/lib/tts";

interface Props {
  isOpen: boolean;
  wordIds: string[];
  onClose: () => void;
  onRemoveWord: (wordId: string) => void;
  onClearAll: () => void;
  onGoToMyWordbook: () => void;
}

export default function ReviewWordsModal({
  isOpen,
  wordIds,
  onClose,
  onRemoveWord,
  onClearAll,
  onGoToMyWordbook,
}: Props) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const wordLookup = useMemo(() => {
    const map = new Map<string, (typeof vocabularyData)[number]>();
    for (const w of vocabularyData) {
      if (!map.has(w.id)) map.set(w.id, w);
    }
    for (const w of SUPPORT_WORDS) {
      if (!map.has(w.id)) map.set(w.id, w);
    }
    return map;
  }, []);

  const reviewWords = useMemo(() => {
    return wordIds
      .map((id) => wordLookup.get(id))
      .filter((w): w is (typeof vocabularyData)[number] => Boolean(w));
  }, [wordIds, wordLookup]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-words-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] overflow-y-auto rounded-3xl bg-white border-2 border-rose-200/90 shadow-2xl p-5 sm:p-6 space-y-4 animate-bounce-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2
              id="review-words-modal-title"
              className="text-2xl font-jua-readable text-slate-900 flex items-center gap-2"
            >
              <RotateCcw size={22} className="text-rose-500 shrink-0" />
              <span>다시 볼 단어</span>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-sm">
                {reviewWords.length}개
              </span>
            </h2>
            <p className="text-sm font-jua-readable text-slate-500">
              헷갈렸던 단어나 게임에서 여러 번 틀린 단어를 한 번 더 복습해 보세요.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {reviewWords.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="h-9 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-jua-readable inline-flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Trash2 size={14} />
                <span>전체 비우기</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {reviewWords.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-rose-200/80 bg-rose-50/40 p-6 text-center space-y-3">
            <p className="text-base font-jua-readable text-slate-700">
              아직 다시 볼 단어가 없어요!
            </p>
            <p className="text-sm font-jua-readable text-slate-500">
              자가 점검에서 &lsquo;헷갈려요&rsquo;로 표시했거나 게임에서 여러 번 틀린 단어가 자동으로 모여요.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToMyWordbook();
              }}
              className="modu-tactile-btn h-11 px-5 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-base font-jua-readable cursor-pointer"
            >
              내 단어장 자가 점검 가기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {reviewWords.map((word) => {
              const en = word.word || word.english;
              const ko = word.meaning || word.korean;
              return (
                <div
                  key={word.id}
                  className="rounded-2xl border-2 border-amber-100 bg-amber-50/35 px-4 py-3 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div
                      className="text-lg font-bold text-slate-900 font-english truncate"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {en}
                    </div>
                    <div className="text-sm font-jua-readable text-slate-600 truncate">
                      {ko}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakText(en, { rate: 0.85 })}
                      aria-label={`${en} 발음 듣기`}
                      className="w-9 h-9 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWord(word.id)}
                      className="h-9 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-jua-readable inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Check size={14} />
                      <span>알아요</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
