"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AnimalBuddy from "@/components/AnimalBuddy";
import { playChime } from "@/lib/soundChimes";
import type { BuddyAnimal } from "@/lib/animalBuddy";
import type { Grade } from "@/lib/types";
import { tGrade } from "@/utils/gradeLanguage";

type HoleKind = "star" | "gold" | "buddy" | "cloud";

interface HolePop {
  id: number;
  kind: HoleKind;
  tapped: boolean;
}

interface FloatingTag {
  id: number;
  text: string;
  tone: "good" | "gold" | "soft";
}

interface Props {
  grade: Grade;
  buddyAnimal: BuddyAnimal;
  onComplete: (bonusPoints: number) => void;
}

const DURATION_MS = 8000;
const SUMMARY_MS = 1500;
const HOLE_COUNT = 6;

export default function StarCatcherBonus({
  grade,
  buddyAnimal,
  onComplete,
}: Props) {
  const [holes, setHoles] = useState<(HolePop | null)[]>(() =>
    Array(HOLE_COUNT).fill(null)
  );
  const [tags, setTags] = useState<(FloatingTag | null)[]>(() =>
    Array(HOLE_COUNT).fill(null)
  );
  const [bonusScore, setBonusScore] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(DURATION_MS);
  const [phase, setPhase] = useState<"intro" | "playing" | "summary">("intro");

  const popIdRef = useRef(0);
  const buddySpawnsRef = useRef(0);
  const scoreRef = useRef(0);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearHole = useCallback((idx: number, popId: number) => {
    setHoles((prev) => {
      if (!prev[idx] || prev[idx]?.id !== popId) return prev;
      const next = [...prev];
      next[idx] = null;
      return next;
    });
  }, []);

  // 8-second countdown timer
  useEffect(() => {
    if (phase !== "playing") return;
    const startedAt = Date.now();
    const tick = setInterval(() => {
      const remaining = Math.max(0, DURATION_MS - (Date.now() - startedAt));
      setTimeLeftMs(remaining);
      if (remaining === 0) {
        clearInterval(tick);
        setHoles(Array(HOLE_COUNT).fill(null));
        setPhase("summary");
        playChime("ding");
      }
    }, 80);
    return () => clearInterval(tick);
  }, [phase]);

  // Spawn items across the 3x2 grid (guarantees 1–2 honey-pot buddies during the 8s window)
  useEffect(() => {
    if (phase !== "playing") return;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const spawn = (forcedKind?: HoleKind) => {
      setHoles((prev) => {
        const emptyIndices = prev
          .map((h, i) => (h === null ? i : -1))
          .filter((i) => i >= 0);
        if (emptyIndices.length === 0) return prev;

        const holeIdx =
          emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        let kind: HoleKind = forcedKind ?? "star";
        if (!forcedKind) {
          const r = Math.random();
          if (r < 0.16 && buddySpawnsRef.current < 2) kind = "buddy";
          else if (r < 0.36) kind = "gold";
          else if (r < 0.56) kind = "cloud";
          else kind = "star";
        }
        if (kind === "buddy") buddySpawnsRef.current += 1;

        const popId = ++popIdRef.current;
        const lifeMs = kind === "buddy" ? 1350 : kind === "gold" ? 1250 : 1450;
        timers.push(setTimeout(() => clearHole(holeIdx, popId), lifeMs));

        const next = [...prev];
        next[holeIdx] = { id: popId, kind, tapped: false };
        return next;
      });
    };

    // Immediate opening pops so the grid feels lively right away
    spawn("star");
    timers.push(setTimeout(() => spawn("gold"), 350));
    // Guarantee at least one honey-pot buddy around 2.5s and 5.2s
    timers.push(
      setTimeout(() => {
        if (buddySpawnsRef.current < 1) spawn("buddy");
      }, 2400)
    );
    timers.push(
      setTimeout(() => {
        if (buddySpawnsRef.current < 2) spawn("buddy");
      }, 5200)
    );

    const spawner = setInterval(() => {
      spawn();
    }, 620);

    return () => {
      clearInterval(spawner);
      timers.forEach((t) => clearTimeout(t));
    };
  }, [phase, clearHole]);

  // Crisp 1.5s summary screen before returning to Sound Pop
  useEffect(() => {
    if (phase !== "summary") return;
    const t = setTimeout(() => {
      if (doneRef.current) return;
      doneRef.current = true;
      onCompleteRef.current(scoreRef.current);
    }, SUMMARY_MS);
    return () => clearTimeout(t);
  }, [phase]);

  const handleTapHole = (idx: number) => {
    if (phase !== "playing") return;
    const current = holes[idx];
    if (!current || current.tapped) return;

    const tagId = ++popIdRef.current;
    let pts = 0;
    let tag: FloatingTag;

    if (current.kind === "buddy") {
      pts = 50;
      tag = { id: tagId, text: "+50 🍯", tone: "gold" };
      playChime("ding");
    } else if (current.kind === "gold") {
      pts = 30;
      tag = { id: tagId, text: "+30 🌟", tone: "gold" };
      playChime("ding");
    } else if (current.kind === "star") {
      pts = 10;
      tag = { id: tagId, text: "+10 ⭐", tone: "good" };
      playChime("pop");
    } else {
      pts = 0;
      tag = { id: tagId, text: "쿨쿨~ +0", tone: "soft" };
      playChime("boop");
    }

    if (pts > 0) {
      scoreRef.current += pts;
      setBonusScore(scoreRef.current);
    }

    setHoles((prev) => {
      const next = [...prev];
      next[idx] = { ...current, tapped: true };
      return next;
    });
    setTags((prev) => {
      const next = [...prev];
      next[idx] = tag;
      return next;
    });

    setTimeout(() => {
      setHoles((prev) => {
        if (prev[idx]?.id !== current.id) return prev;
        const next = [...prev];
        next[idx] = null;
        return next;
      });
    }, 180);

    setTimeout(() => {
      setTags((prev) => {
        if (prev[idx]?.id !== tagId) return prev;
        const next = [...prev];
        next[idx] = null;
        return next;
      });
    }, 650);
  };

  const handleStartBonus = () => {
    playChime("pop");
    scoreRef.current = 0;
    buddySpawnsRef.current = 0;
    setBonusScore(0);
    setTimeLeftMs(DURATION_MS);
    setHoles(Array(HOLE_COUNT).fill(null));
    setTags(Array(HOLE_COUNT).fill(null));
    setPhase("playing");
  };

  const progressPct = Math.max(0, Math.min(100, (timeLeftMs / DURATION_MS) * 100));
  const secondsLeft = Math.ceil(timeLeftMs / 1000);

  if (phase === "intro") {
    return (
      <div className="bg-gradient-to-br from-amber-50 via-yellow-50/75 to-sky-50 rounded-3xl border-2 border-amber-300 shadow-md p-6 sm:p-8 text-center space-y-5 animate-bounce-in">
        <div className="flex flex-col items-center gap-2">
          <AnimalBuddy
            animal={buddyAnimal}
            mood="celebrate"
            holdHoney
            size={88}
            bubble="보너스 타임!"
            bubbleKey={1}
          />
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-xl bg-amber-400 text-amber-950 text-xs sm:text-sm font-black shadow-2xs">
            <span>🌟</span>
            <span>보너스 게임! 별 잡기</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 pt-1 break-keep">
            8초 동안 튀어나오는 별과 친구를 빠르게 눌러보세요!
          </h3>
        </div>

        {/* Compact Visual Point Legend */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-black text-slate-800">
          <span className="px-3 py-1.5 rounded-xl bg-white border-2 border-sky-200 shadow-2xs">
            ⭐ +10
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-yellow-50 border-2 border-yellow-300 text-amber-900 shadow-2xs">
            🌟 +30
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-950 shadow-2xs">
            🍯 친구 +50
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 border-2 border-slate-200 text-slate-600 shadow-2xs">
            ☁️ 조심 (0점)
          </span>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={handleStartBonus}
            className="modu-tactile-btn h-13 px-8 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white border-2 border-orange-500 text-base sm:text-lg font-black inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <span>🚀</span>
            <span>시작하기! (Start)</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-amber-50 via-yellow-50/70 to-sky-50 rounded-3xl border-2 border-amber-300 shadow-md p-5 sm:p-7 space-y-5 animate-bounce-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-amber-400 text-amber-950 text-xs sm:text-sm font-black shadow-2xs">
            <span>🌟</span>
            <span>
              {tGrade(
                grade,
                "보너스 · 별 잡기 대작전!",
                "Bonus · Star Catcher! 별 잡기!",
                "Bonus Round · Star Catcher!"
              )}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-bold break-keep pt-1">
            {tGrade(
              grade,
              "별(10점)·황금별(30점)·꿀단지 친구(50점)를 톡톡 눌러요!",
              "Tap stars (+10), gold stars (+30) & honey buddy (+50)! 구름은 0점이에요!",
              "Tap stars (+10), golden stars (+30), and your honey-pot buddy (+50)!"
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="px-3.5 py-1.5 rounded-xl bg-white border-2 border-amber-300 text-amber-950 text-sm sm:text-base font-black whitespace-nowrap">
            ⭐ +{bonusScore}점
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-sky-100 border-2 border-sky-300 text-sky-900 text-sm sm:text-base font-black whitespace-nowrap tabular-nums">
            ⏱ {secondsLeft}초
          </span>
        </div>
      </div>

      {/* Smooth 8s Countdown Bar */}
      <div className="w-full h-3 rounded-full bg-white/90 border border-amber-200 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-400 transition-[width] duration-75 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {phase === "summary" ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-center">
          <AnimalBuddy
            animal={buddyAnimal}
            mood="celebrate"
            size={96}
            bubble="최고야!"
            bubbleKey={1}
          />
          <div className="text-2xl sm:text-3xl font-black text-amber-950">
            보너스 +{bonusScore}점! 🎉
          </div>
          <p className="text-xs sm:text-sm font-bold text-slate-600 break-keep">
            {tGrade(
              grade,
              "곧 다음 파닉스 문제로 이어서 출발해요!",
              "Heading back to Sound Pop! 연속 정답도 그대로 유지돼요!",
              "Returning to Sound Pop with your streak intact!"
            )}
          </p>
        </div>
      ) : (
        /* Compact 3×2 Whack-a-Mole Grid */
        <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-xl mx-auto py-1">
          {holes.map((hole, idx) => {
            const tag = tags[idx];
            const isGold = hole?.kind === "gold";
            const isBuddy = hole?.kind === "buddy";
            const isCloud = hole?.kind === "cloud";

            return (
              <div key={idx} className="relative flex flex-col items-center">
                {tag && (
                  <span
                    className={`pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap px-2 py-0.5 rounded-lg text-xs font-black shadow-xs motion-safe:animate-bounce-in ${
                      tag.tone === "gold"
                        ? "bg-amber-400 text-amber-950"
                        : tag.tone === "good"
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {tag.text}
                  </span>
                )}

                <button
                  type="button"
                  onPointerDown={() => handleTapHole(idx)}
                  style={{ touchAction: "manipulation" }}
                  aria-label={`Hole ${idx + 1}`}
                  className={`relative w-full h-24 sm:h-28 rounded-3xl border-2 flex items-center justify-center overflow-hidden cursor-pointer select-none transition-all active:scale-95 ${
                    hole && !hole.tapped
                      ? isBuddy
                        ? "bg-amber-100 border-amber-400 ring-4 ring-amber-200 shadow-md"
                        : isGold
                        ? "bg-yellow-100 border-yellow-400 ring-4 ring-yellow-200 shadow-md"
                        : isCloud
                        ? "bg-slate-100 border-slate-300 shadow-xs"
                        : "bg-sky-100 border-sky-300 shadow-sm"
                      : "bg-amber-900/10 border-amber-300/60 border-dashed"
                  }`}
                >
                  {/* Soft bottom mound rim */}
                  <span className="pointer-events-none absolute bottom-0 inset-x-3 h-3 rounded-t-full bg-amber-800/15" />

                  {hole && !hole.tapped ? (
                    <div className="motion-safe:animate-bounce-in flex items-center justify-center">
                      {isBuddy ? (
                        <AnimalBuddy
                          animal={buddyAnimal}
                          mood="celebrate"
                          holdHoney
                          size={66}
                        />
                      ) : isGold ? (
                        <span className="text-5xl sm:text-6xl drop-shadow-[0_0_12px_rgba(250,204,21,0.9)] leading-none">
                          🌟
                        </span>
                      ) : isCloud ? (
                        <span className="text-4xl sm:text-5xl opacity-85 leading-none flex items-center">
                          <span>☁️</span>
                          <span className="text-2xl -ml-3 -mt-4">😴</span>
                        </span>
                      ) : (
                        <span className="text-4xl sm:text-5xl drop-shadow-xs leading-none">
                          ⭐
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="w-12 h-3 rounded-full bg-amber-900/15" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Zero-fail Legend */}
      <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs font-bold text-slate-600">
        <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200">
          ⭐ +10점
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-yellow-300">
          🌟 +30점
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-amber-300">
          🍯 +50점
        </span>
        <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200">
          😴☁️ +0점 (실패 없음!)
        </span>
      </div>
    </div>
  );
}
