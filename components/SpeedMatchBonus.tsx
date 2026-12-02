"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { Check, Zap } from "lucide-react";
import { VocabWord, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";

interface Props {
  /** 3 words to match (English <-> Korean) */
  words: VocabWord[];
  voiceGender?: VoiceGender;
  /** Called with bonus points earned when the round ends */
  onDone: (points: number) => void;
}

const BONUS_SECONDS = 15;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function SpeedMatchBonus({
  words,
  voiceGender = "female",
  onDone,
}: Props) {
  const rightOrder = useMemo(() => shuffle(words), [words]);
  const [left, setLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(BONUS_SECONDS);
  const finishedRef = useRef(false);

  const finish = (points: number) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onDone(points);
  };

  // Countdown
  useEffect(() => {
    if (finishedRef.current) return;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, +(t - 0.1).toFixed(2)));
    }, 100);
    return () => clearInterval(id);
  }, []);

  // Time's up
  useEffect(() => {
    if (timeLeft <= 0 && matched.size < words.length) {
      finish(matched.size * 10);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  // All matched
  useEffect(() => {
    if (matched.size === words.length && words.length > 0) {
      const t = setTimeout(
        () => finish(30 + Math.ceil(timeLeft)),
        900
      );
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matched]);

  const pickLeft = (w: VocabWord) => {
    if (matched.has(w.id)) return;
    setLeft(w.id);
    speakText(w.word || w.english, { gender: voiceGender });
  };

  const pickRight = (w: VocabWord) => {
    if (!left || matched.has(w.id)) return;
    if (left === w.id) {
      setMatched((prev) => new Set(prev).add(w.id));
      setLeft(null);
    } else {
      setWrongId(w.id);
      setLeft(null);
      setTimeout(() => setWrongId(null), 500);
    }
  };

  const pct = (timeLeft / BONUS_SECONDS) * 100;
  const done = matched.size === words.length;

  return (
    <div className="bg-gradient-to-br from-amber-50 via-white to-pink-50 rounded-3xl border-2 border-amber-300 p-6 sm:p-8 shadow-md space-y-6 max-w-2xl mx-auto animate-bounce-in">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-white flex items-center justify-center shadow-sm">
            <Zap size={26} fill="white" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl text-amber-950">
              스피드 매치 보너스!
            </h2>
            <p className="text-sm sm:text-base text-slate-500">
              영어와 뜻을 빨리 짝지어요
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => finish(matched.size * 10)}
          className="h-11 px-4 rounded-xl text-sm sm:text-base bg-slate-100 hover:bg-slate-200 text-slate-600 border-2 border-slate-200 cursor-pointer"
        >
          건너뛰기
        </button>
      </div>

      {/* Timer bar */}
      <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <div
          className={`h-full rounded-full transition-all duration-100 ease-linear ${
            pct < 30
              ? "bg-gradient-to-r from-rose-400 to-red-400"
              : "bg-gradient-to-r from-amber-300 to-orange-400"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 sm:gap-6">
        <div className="space-y-3">
          {words.map((w) => {
            const isMatched = matched.has(w.id);
            const isSel = left === w.id;
            return (
              <button
                key={w.id}
                type="button"
                disabled={isMatched}
                onClick={() => pickLeft(w)}
                className={`w-full min-h-[64px] p-3 rounded-2xl border-2 flex items-center justify-between gap-2 transition-all cursor-pointer font-english text-xl sm:text-2xl ${
                  isMatched
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800 opacity-80"
                    : isSel
                    ? "bg-indigo-50 border-indigo-500 ring-2 ring-indigo-200 scale-[1.02]"
                    : "bg-white border-amber-200 hover:border-indigo-300"
                }`}
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                <span className="truncate">{w.word || w.english}</span>
                {isMatched && <Check size={20} strokeWidth={3} />}
              </button>
            );
          })}
        </div>

        <div className="space-y-3">
          {rightOrder.map((w) => {
            const isMatched = matched.has(w.id);
            const isWrong = wrongId === w.id;
            return (
              <button
                key={w.id}
                type="button"
                disabled={isMatched}
                onClick={() => pickRight(w)}
                className={`w-full min-h-[64px] p-3 rounded-2xl border-2 flex items-center justify-between gap-2 transition-all cursor-pointer font-korean text-xl sm:text-2xl ${
                  isMatched
                    ? "bg-emerald-50 border-emerald-300 text-emerald-800 opacity-80"
                    : isWrong
                    ? "bg-amber-50 border-amber-400 scale-[0.97]"
                    : "bg-white border-amber-200 hover:border-indigo-300"
                }`}
                style={{ fontFamily: "'Poor Story', sans-serif" }}
              >
                <span>{w.meaning || w.korean}</span>
                {isMatched && <Check size={20} strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-base sm:text-lg text-amber-900 min-h-[28px]">
        {done
          ? `대단해요! +${30 + Math.ceil(timeLeft)}점 🎉`
          : `${matched.size} / ${words.length} 완료 ⭐ · ${Math.ceil(
              timeLeft
            )}초`}
      </p>
    </div>
  );
}

