"use client";

import React from "react";
import { LayoutGrid, RefreshCw, RotateCcw, ChevronRight } from "lucide-react";
import AnimalBuddy, { type BuddyMood } from "@/components/AnimalBuddy";
import type { BuddyAnimal } from "@/lib/animalBuddy";
import { playChime } from "@/lib/soundChimes";

interface MicroSessionBarProps {
  setIndex: number;
  totalSets: number;
  itemIndex: number;
  itemsInSet: number;
  completedSlots: boolean[];
  buddyAnimal: BuddyAnimal;
  buddyMood: BuddyMood;
  buddyBubble: string | null;
  buddyBubbleKey: number;
  canSwapBuddy: boolean;
  onSwapBuddy: () => void;
  onSelectSlot?: (idx: number) => void;
  onSwitchToAllView?: () => void;
  accent?: "amber" | "indigo" | "teal";
  /** Override the default label on the right toggle button */
  allViewLabel?: string;
  /** Tighter height for distraction-free above-the-fold study views */
  compact?: boolean;
}

const ACCENT_STYLES: Record<
  "amber" | "indigo" | "teal",
  {
    border: string;
    setBadge: string;
    barFill: string;
    slotActiveRing: string;
    allBtn: string;
  }
> = {
  amber: {
    border: "border-amber-200/90",
    setBadge: "bg-amber-100 text-amber-900 border-amber-200",
    barFill: "from-amber-400 to-orange-500",
    slotActiveRing: "ring-2 ring-amber-400 ring-offset-1",
    allBtn: "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200",
  },
  indigo: {
    border: "border-indigo-200/90",
    setBadge: "bg-indigo-50 text-indigo-900 border-indigo-200",
    barFill: "from-indigo-400 to-blue-500",
    slotActiveRing: "ring-2 ring-indigo-400 ring-offset-1",
    allBtn: "bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200",
  },
  teal: {
    border: "border-teal-200/90",
    setBadge: "bg-teal-50 text-teal-900 border-teal-200",
    barFill: "from-teal-400 to-emerald-500",
    slotActiveRing: "ring-2 ring-teal-400 ring-offset-1",
    allBtn: "bg-teal-50 hover:bg-teal-100 text-teal-900 border-teal-200",
  },
};

export function MicroSessionBar({
  setIndex,
  totalSets,
  itemIndex,
  itemsInSet,
  completedSlots,
  buddyAnimal,
  buddyMood,
  buddyBubble,
  buddyBubbleKey,
  canSwapBuddy,
  onSwapBuddy,
  onSelectSlot,
  onSwitchToAllView,
  accent = "amber",
  allViewLabel = "전체 보기",
  compact = false,
}: MicroSessionBarProps) {
  const styles = ACCENT_STYLES[accent];
  const completedCount = completedSlots.filter(Boolean).length;
  const pct =
    itemsInSet > 0
      ? Math.max(
          Math.round((completedCount / itemsInSet) * 100),
          Math.round(((itemIndex + 1) / itemsInSet) * 100)
        )
      : 0;

  return (
    <div
      className={`relative w-full rounded-2xl bg-white border-2 ${styles.border} ${
        compact
          ? "min-h-[72px] px-3 py-2 gap-2.5"
          : "min-h-[84px] sm:min-h-[88px] px-3 sm:px-4 py-2.5 gap-3"
      } flex items-center shadow-xs overflow-visible`}
    >
      {/* AnimalBuddy Companion (reused from components/AnimalBuddy.tsx) */}
      <div className={`relative shrink-0 flex items-center justify-center ${compact ? "pt-0.5" : "pt-1"}`}>
        {canSwapBuddy ? (
          <button
            type="button"
            onClick={() => {
              playChime("pop");
              onSwapBuddy();
            }}
            title="눌러서 공부 친구 바꾸기"
            aria-label="공부 친구 바꾸기"
            className="group relative rounded-2xl p-0.5 hover:bg-amber-50/80 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-300"
          >
            <AnimalBuddy
              animal={buddyAnimal}
              mood={buddyMood}
              size={compact ? 52 : 60}
              bubble={buddyBubble}
              bubbleKey={buddyBubbleKey}
            />
            <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-white border border-amber-200 text-amber-700 flex items-center justify-center shadow-2xs opacity-80 group-hover:opacity-100">
              <RefreshCw size={10} />
            </span>
          </button>
        ) : (
          <AnimalBuddy
            animal={buddyAnimal}
            mood={buddyMood}
            size={compact ? 52 : 60}
            bubble={buddyBubble}
            bubbleKey={buddyBubbleKey}
          />
        )}
      </div>

      {/* Progress & 3–4 Slot Sticker/Stamp Bar */}
      <div className={`flex-1 min-w-0 ${compact ? "space-y-1.5" : "space-y-2"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`px-2 py-0.5 rounded-lg border text-[11px] sm:text-xs font-bold whitespace-nowrap ${styles.setBadge}`}
            >
              {setIndex + 1} / {Math.max(1, totalSets)} 세트
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-700 tabular-nums whitespace-nowrap">
              {itemIndex + 1} / {Math.max(1, itemsInSet)}
            </span>
          </div>

          {/* 3–4 Slot Sticker/Stamp Row */}
          <div
            className="flex items-center gap-1.5"
            aria-label={`스탬프 ${completedCount} / ${itemsInSet}`}
          >
            {Array.from({ length: itemsInSet }).map((_, idx) => {
              const stamped = Boolean(completedSlots[idx]);
              const isCurrent = idx === itemIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectSlot?.(idx)}
                  disabled={!onSelectSlot}
                  title={`${idx + 1}번 항목${stamped ? " (완료)" : ""}`}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border flex items-center justify-center text-sm sm:text-base transition-all ${
                    onSelectSlot ? "cursor-pointer hover:scale-105" : "cursor-default"
                  } ${
                    stamped
                      ? "bg-amber-100 border-amber-300 shadow-2xs animate-star-pulse"
                      : "bg-slate-50 border-slate-200 text-slate-300"
                  } ${isCurrent ? styles.slotActiveRing : ""}`}
                >
                  <span aria-hidden="true">{stamped ? "⭐" : "☆"}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slim Progress Bar */}
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${styles.barFill} rounded-full transition-all duration-300`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Optional Quick Toggle to Full List */}
      {onSwitchToAllView && (
        <button
          type="button"
          onClick={onSwitchToAllView}
          className={`hidden sm:inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border border-b-4 active:translate-y-0.5 active:border-b-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${styles.allBtn}`}
        >
          <LayoutGrid size={13} />
          <span>{allViewLabel}</span>
        </button>
      )}
    </div>
  );
}

// Deterministic confetti specs so render output is pure and flicker-free
const CONFETTI_PIECES: ReadonlyArray<{
  left: string;
  color: string;
  delay: string;
  size: string;
  round: boolean;
}> = [
  { left: "6%", color: "#f59e0b", delay: "0ms", size: "w-2.5 h-2.5", round: true },
  { left: "12%", color: "#ef4444", delay: "90ms", size: "w-2 h-3.5", round: false },
  { left: "18%", color: "#10b981", delay: "40ms", size: "w-2.5 h-2.5", round: true },
  { left: "24%", color: "#3b82f6", delay: "140ms", size: "w-2 h-3", round: false },
  { left: "31%", color: "#a855f7", delay: "20ms", size: "w-2.5 h-2.5", round: true },
  { left: "37%", color: "#f97316", delay: "160ms", size: "w-2 h-3.5", round: false },
  { left: "43%", color: "#eab308", delay: "70ms", size: "w-3 h-2", round: false },
  { left: "49%", color: "#ec4899", delay: "110ms", size: "w-2.5 h-2.5", round: true },
  { left: "55%", color: "#06b6d4", delay: "10ms", size: "w-2 h-3.5", round: false },
  { left: "61%", color: "#22c55e", delay: "150ms", size: "w-2.5 h-2.5", round: true },
  { left: "67%", color: "#f59e0b", delay: "60ms", size: "w-2 h-3", round: false },
  { left: "73%", color: "#6366f1", delay: "130ms", size: "w-2.5 h-2.5", round: true },
  { left: "79%", color: "#f43f5e", delay: "30ms", size: "w-3 h-2", round: false },
  { left: "85%", color: "#14b8a6", delay: "100ms", size: "w-2.5 h-2.5", round: true },
  { left: "91%", color: "#fbbf24", delay: "80ms", size: "w-2 h-3.5", round: false },
  { left: "95%", color: "#8b5cf6", delay: "120ms", size: "w-2.5 h-2.5", round: true },
];

interface MicroSetCelebrationCardProps {
  setNumber: number;
  totalSets: number;
  itemsInSet: number;
  cheerMessage: string;
  showConfetti: boolean;
  buddyAnimal: BuddyAnimal;
  hasNextSet: boolean;
  onNextSet: () => void;
  onReplaySet: () => void;
  onSwitchToAllView?: () => void;
  minHeightClass?: string;
  compact?: boolean;
}

export function MicroSetCelebrationCard({
  setNumber,
  totalSets,
  itemsInSet,
  cheerMessage,
  showConfetti,
  buddyAnimal,
  hasNextSet,
  onNextSet,
  onReplaySet,
  onSwitchToAllView,
  minHeightClass = "min-h-[24rem]",
  compact = false,
}: MicroSetCelebrationCardProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-3xl border-2 border-amber-300 bg-gradient-to-b from-amber-50 via-white to-orange-50/70 ${
        compact ? "p-4 sm:p-5 gap-3" : "p-6 sm:p-8 gap-4"
      } flex flex-col items-center justify-center text-center shadow-sm ${minHeightClass}`}
    >
      {/* Lightweight 2-second CSS confetti burst (hidden under prefers-reduced-motion) */}
      {showConfetti && (
        <div
          aria-hidden="true"
          className="micro-confetti-layer pointer-events-none absolute inset-0 overflow-hidden"
        >
          {CONFETTI_PIECES.map((piece, i) => (
            <span
              key={i}
              className={`micro-confetti-piece absolute top-0 ${piece.size} ${
                piece.round ? "rounded-full" : "rounded-xs"
              }`}
              style={{
                left: piece.left,
                backgroundColor: piece.color,
                animationDelay: piece.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Static celebratory badge (cleanly visible for reduced-motion users too) */}
      <span className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-900 text-xs sm:text-sm font-bold">
        <span>🎉</span>
        <span>{setNumber}세트 완료!</span>
      </span>

      {/* Celebrating AnimalBuddy */}
      <div className="relative z-10">
        <AnimalBuddy
          animal={buddyAnimal}
          mood={showConfetti ? "celebrate" : "happy"}
          size={compact ? 88 : 104}
        />
      </div>

      {/* Filled Stamp Row */}
      <div
        className="relative z-10 flex items-center justify-center gap-2"
        aria-label={`별 ${itemsInSet}개 모두 획득`}
      >
        {Array.from({ length: itemsInSet }).map((_, idx) => (
          <span
            key={idx}
            className="w-10 h-10 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-xl shadow-2xs"
          >
            ⭐
          </span>
        ))}
      </div>

      {/* Warm Korean Cheer */}
      <div className="relative z-10 space-y-1 max-w-md">
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900 break-keep leading-snug">
          {cheerMessage}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 break-keep">
          {hasNextSet
            ? `다음은 ${setNumber + 1} / ${totalSets} 세트예요.`
            : `총 ${totalSets}개 세트를 멋지게 완주했어요!`}
        </p>
      </div>

      {/* Chunky 3D-Pressable Actions */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onReplaySet}
          className="h-11 px-4 rounded-2xl bg-white hover:bg-slate-50 border-2 border-slate-200 border-b-4 active:translate-y-0.5 active:border-b-2 text-slate-700 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <RotateCcw size={15} />
          <span>이 세트 다시 보기</span>
        </button>

        <button
          type="button"
          onClick={onNextSet}
          className="h-11 px-5 rounded-2xl bg-amber-500 hover:bg-amber-600 border-2 border-amber-600 border-b-4 border-b-amber-700 active:translate-y-0.5 active:border-b-2 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all shadow-xs"
        >
          <span>
            {hasNextSet
              ? `다음 세트 풀기 (${setNumber + 1}/${totalSets})`
              : "처음 세트부터 다시 풀기"}
          </span>
          <ChevronRight size={17} />
        </button>
      </div>

      {onSwitchToAllView && (
        <button
          type="button"
          onClick={onSwitchToAllView}
          className="relative z-10 text-xs font-bold text-slate-500 hover:text-amber-800 underline underline-offset-2 cursor-pointer"
        >
          전체 목록 한눈에 보기
        </button>
      )}
    </div>
  );
}
