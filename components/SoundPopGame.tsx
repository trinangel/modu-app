"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Headphones,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import AnimalBuddy, {
  useAnimalBuddy,
  type BuddyMood,
} from "@/components/AnimalBuddy";
import StarCatcherBonus from "@/components/StarCatcherBonus";
import { BUDDY_LABEL_KO } from "@/lib/animalBuddy";
import { recordGameScore } from "@/lib/scoreboard";
import { playChime } from "@/lib/soundChimes";
import {
  buildSoundPopChoices,
  buildSoundPopRound,
  getSoundPopFocusOptions,
  type SoundPopItem,
} from "@/lib/soundPopData";
import { formatPublisherLabel } from "@/lib/textbookSelection";
import { speakText } from "@/lib/tts";
import type { Grade, PublisherId } from "@/lib/types";
import { tGrade } from "@/utils/gradeLanguage";

interface Props {
  grade: Grade;
  selectedPublisher?: PublisherId | "all";
  initialLessonNo?: number | "all";
  studentNickname?: string | null;
  soundEnabled: boolean;
  onToggleSound: (next: boolean) => void;
  onOpenTextbookPicker?: () => void;
  onExit: () => void;
}

const ROUND_SIZE_OPTIONS = [10, 15, 20] as const;
type RoundSize = (typeof ROUND_SIZE_OPTIONS)[number];
const BONUS_EVERY = 4;

const CORRECT_BUBBLES = [
  "멋져!",
  "최고야!",
  "완벽해!",
  "정확해!",
  "잘했어!",
  "딩동댕!",
  "굿 잡!",
  "천재인가 봐!",
] as const;

const STREAK_BUBBLES = [
  "연속 정답!",
  "완전 잘해!",
  "불타오른다!",
  "대단해!",
] as const;

const RETRY_BUBBLES = [
  "한 번 더!",
  "괜찮아!",
  "다시 들어볼까?",
  "아깝다!",
  "조금만 더!",
] as const;

function pickVariedBubble(
  pool: readonly string[],
  lastText: string | null
): string {
  const candidates = pool.filter((p) => p !== lastText);
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(Math.random() * list.length)];
}

function maskFixedText(text: string): string {
  return text.replace(/[A-Za-z]/g, "•");
}

function ItemVisual({
  item,
  sizeClass = "w-12 h-12 text-3xl",
}: {
  item: SoundPopItem;
  sizeClass?: string;
}) {
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    setImgErr(false);
  }, [item.iconKey, item.word]);

  const raw = item.iconKey?.trim() ?? "";
  const src = raw
    ? raw.startsWith("/")
      ? raw
      : `/icons/${raw.endsWith(".svg") ? raw : `${raw}.svg`}`
    : null;

  if (src && !imgErr) {
    return (
      <div
        className={`${sizeClass} rounded-2xl bg-white border border-amber-200/80 flex items-center justify-center p-1.5 shrink-0 overflow-hidden`}
      >
        <img
          src={src}
          alt={item.word}
          className="w-full h-full object-contain pointer-events-none select-none"
          onError={() => setImgErr(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-2xl bg-white border border-amber-200/80 flex items-center justify-center shrink-0 select-none`}
    >
      <span>{item.emoji || "🔤"}</span>
    </div>
  );
}

export default function SoundPopGame({
  grade,
  selectedPublisher = "all",
  initialLessonNo = "all",
  studentNickname = null,
  soundEnabled,
  onToggleSound,
  onOpenTextbookPicker,
  onExit,
}: Props) {
  const { animal, swap, canSwap } = useAnimalBuddy(studentNickname);

  const focusOptions = useMemo(
    () => getSoundPopFocusOptions(grade, selectedPublisher),
    [grade, selectedPublisher]
  );

  const [selectedFocusIds, setSelectedFocusIds] = useState<string[]>([]);
  const [roundSize, setRoundSize] = useState<RoundSize>(15);
  const [roundSizeManual, setRoundSizeManual] = useState(false);
  const [phase, setPhase] = useState<"pick" | "playing" | "summary">("pick");
  const [pickerOpen, setPickerOpen] = useState(false);

  // Play loop state
  const [questions, setQuestions] = useState<SoundPopItem[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [answered, setAnswered] = useState(false);
  const [wrongTiles, setWrongTiles] = useState<Set<string>>(new Set());
  const [hardModeMask, setHardModeMask] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctSinceBonus, setCorrectSinceBonus] = useState(0);
  const [showStarCatcher, setShowStarCatcher] = useState(false);
  const [isSpeakingWord, setIsSpeakingWord] = useState(false);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [bestForMode, setBestForMode] = useState(0);

  // Animal buddy mood + micro-speech bubble
  const [reactionMood, setReactionMood] = useState<BuddyMood | null>(null);
  const [buddyBubble, setBuddyBubble] = useState<string | null>(null);
  const [buddyBubbleKey, setBuddyBubbleKey] = useState(0);

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const moodTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastBubbleRef = useRef<string | null>(null);
  const recordedRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (moodTimerRef.current) {
      clearTimeout(moodTimerRef.current);
      moodTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Pre-select matching lesson focus when options or initialLessonNo change
  useEffect(() => {
    if (focusOptions.length === 0) {
      setSelectedFocusIds([]);
      return;
    }
    if (initialLessonNo !== "all") {
      const matched = focusOptions.find(
        (opt) => opt.sourceKind === "textbook" && opt.lessonNo === initialLessonNo
      );
      if (matched) {
        setSelectedFocusIds([matched.id]);
        if (!roundSizeManual) setRoundSize(10);
        return;
      }
    }
    const initialIds = focusOptions.slice(0, 2).map((o) => o.id);
    setSelectedFocusIds(initialIds);
    if (!roundSizeManual) {
      setRoundSize(initialIds.length >= 2 ? 15 : 10);
    }
  }, [focusOptions, initialLessonNo, roundSizeManual]);

  const currentItem = questions[qIndex] ?? null;

  const triggerBuddyReaction = useCallback(
    (mood: BuddyMood, bubble: string | null, durationMs = 1200) => {
      if (moodTimerRef.current) clearTimeout(moodTimerRef.current);
      setReactionMood(mood);
      if (bubble) {
        setBuddyBubble(bubble);
        setBuddyBubbleKey((k) => k + 1);
      }
      moodTimerRef.current = setTimeout(() => {
        setReactionMood(null);
      }, durationMs);
    },
    []
  );

  const playWordAudio = useCallback(
    (word: string, force = false) => {
      if (!force && !soundEnabled) return;
      setIsSpeakingWord(true);
      speakText(word, {
        rate: 0.84,
        onEnd: () => setIsSpeakingWord(false),
        onError: () => setIsSpeakingWord(false),
      });
    },
    [soundEnabled]
  );

  // Auto-play audio when a new question opens
  useEffect(() => {
    if (phase !== "playing" || showStarCatcher || !currentItem) return;
    if (!soundEnabled) return;
    const t = setTimeout(() => {
      playWordAudio(currentItem.word);
    }, 180);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, showStarCatcher, qIndex, currentItem?.id]);

  // Build choices whenever currentItem changes
  useEffect(() => {
    if (!currentItem) {
      setChoices([]);
      return;
    }
    setChoices(buildSoundPopChoices(currentItem, grade, focusOptions));
  }, [currentItem, grade, focusOptions]);

  const startRound = useCallback(
    (focusIdsToUse: string[], overrideSize?: RoundSize) => {
      clearTimers();
      const effectiveSize =
        overrideSize ??
        (roundSizeManual
          ? roundSize
          : focusIdsToUse.length === 0 || focusIdsToUse.length >= 2
          ? 15
          : 10);
      const round = buildSoundPopRound(focusOptions, focusIdsToUse, effectiveSize);
      if (round.length === 0) return;
      recordedRef.current = false;
      setSelectedFocusIds(focusIdsToUse);
      setRoundSize(effectiveSize);
      setQuestions(round);
      setQIndex(0);
      setAnswered(false);
      setWrongTiles(new Set());
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setCorrectSinceBonus(0);
      setShowStarCatcher(false);
      setIsNewHighScore(false);
      setReactionMood(null);
      setPickerOpen(false);
      setPhase("playing");
    },
    [clearTimers, focusOptions, roundSize, roundSizeManual]
  );

  const advanceToNextQuestion = useCallback(() => {
    setAnswered(false);
    setWrongTiles(new Set());
    setReactionMood(null);
    setQIndex((prev) => {
      if (prev + 1 >= questions.length) {
        setPhase("summary");
        return prev;
      }
      return prev + 1;
    });
  }, [questions.length]);

  // Record score once when reaching summary
  useEffect(() => {
    if (phase !== "summary" || recordedRef.current) return;
    recordedRef.current = true;
    const res = recordGameScore({
      gameMode: "soundpop",
      grade,
      score,
      bestStreak,
      wordsCount: questions.length,
    });
    setIsNewHighScore(res.isNewHighScore);
    setBestForMode(res.bestForMode);
  }, [phase, grade, score, bestStreak, questions.length]);

  const toggleFocusId = (id: string) => {
    playChime("pop");
    setSelectedFocusIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      if (!roundSizeManual) {
        setRoundSize(next.length === 0 || next.length >= 2 ? 15 : 10);
      }
      return next;
    });
  };

  const handleSelectTile = (tile: string) => {
    if (!currentItem || answered || showStarCatcher) return;
    const isCorrect = tile.toLowerCase() === currentItem.targetTile.toLowerCase();

    if (isCorrect) {
      playChime("ding");
      setAnswered(true);
      const nextStreak = streak + 1;
      const nextCorrectSinceBonus = correctSinceBonus + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setCorrectSinceBonus(nextCorrectSinceBonus);
      setScore((s) => s + 20 + Math.min(nextStreak, 5) * 5);

      const bubblePool = nextStreak >= 3 ? STREAK_BUBBLES : CORRECT_BUBBLES;
      const bubble = pickVariedBubble(bubblePool, lastBubbleRef.current);
      lastBubbleRef.current = bubble;
      triggerBuddyReaction(nextStreak >= 3 ? "celebrate" : "happy", bubble, 1250);

      const willTriggerBonus =
        nextCorrectSinceBonus % BONUS_EVERY === 0 && qIndex + 1 < questions.length;

      advanceTimerRef.current = setTimeout(() => {
        if (willTriggerBonus) {
          setShowStarCatcher(true);
        } else {
          advanceToNextQuestion();
        }
      }, 1350);
    } else {
      playChime("boop");
      setStreak(0);
      setWrongTiles((prev) => new Set(prev).add(tile));
      const retryBubble = pickVariedBubble(RETRY_BUBBLES, lastBubbleRef.current);
      lastBubbleRef.current = retryBubble;
      triggerBuddyReaction("retry", retryBubble, 1200);
    }
  };

  const handleStarCatcherComplete = useCallback(
    (bonusPoints: number) => {
      if (bonusPoints > 0) {
        setScore((s) => s + bonusPoints);
      }
      setShowStarCatcher(false);
      advanceToNextQuestion();
    },
    [advanceToNextQuestion]
  );

  const effectiveMood: BuddyMood =
    phase === "summary"
      ? "celebrate"
      : reactionMood ?? (isSpeakingWord ? "listening" : "idle");

  const activeFocusLabel =
    selectedFocusIds.length === 0 || selectedFocusIds.length === focusOptions.length
      ? tGrade(grade, "전체 섞기", "Mix All · 전체 섞기", "All Mixed")
      : focusOptions
          .filter((o) => selectedFocusIds.includes(o.id))
          .slice(0, 3)
          .map((o) => o.soundLabel)
          .join(" / ") + (selectedFocusIds.length > 3 ? ` 외 ${selectedFocusIds.length - 3}` : "");

  const renderFocusPickerCard = (compact = false) => (
    <div
      className={`bg-white rounded-3xl border-2 border-rose-200/90 shadow-xs space-y-4 ${
        compact ? "p-4 sm:p-5" : "p-5 sm:p-7"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-base sm:text-lg font-normal text-slate-900 inline-flex items-center gap-2">
            <span>🫧</span>
            <span>
              {tGrade(
                grade,
                "1단계 · 연습할 파닉스 소리를 골라요",
                "Step 1 · Choose Phonics Focus · 파닉스 소리 선택",
                "Step 1 · Choose Phonics Focus"
              )}
            </span>
          </span>
          <span className="px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-xs font-bold inline-flex items-center gap-1">
            <BookOpen size={12} />
            <span>
              {grade}학년 · {formatPublisherLabel(grade, selectedPublisher)}
            </span>
          </span>
        </div>

        {onOpenTextbookPicker && (
          <button
            type="button"
            onClick={onOpenTextbookPicker}
            className="px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800 cursor-pointer inline-flex items-center gap-1"
          >
            <span>교과서 변경</span>
            <ChevronDown size={13} />
          </button>
        )}
      </div>

      <p className="text-xs sm:text-sm text-slate-600 break-keep">
        {tGrade(
          grade,
          "하나 이상 선택하거나 '전체 섞기'를 눌러 바로 시작해요! (1개만 골라도 재미있게 풀 수 있어요)",
          "Pick one or more phonics targets, or tap Mix All to jump right in! 하나만 골라도 보기가 자동 생성돼요.",
          "Select one or more phonics targets, or hit Mix All to start right away."
        )}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {focusOptions.map((opt) => {
          const isSelected = selectedFocusIds.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleFocusId(opt.id)}
              className={`modu-tactile-btn p-3 rounded-2xl border-2 text-left cursor-pointer flex flex-col gap-1 ${
                isSelected
                  ? "bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-200"
                  : "bg-slate-50/70 border-slate-200 text-slate-800 hover:border-rose-300"
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 w-full">
                <span
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold ${
                    isSelected
                      ? "bg-rose-500 text-white"
                      : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {opt.badge}
                </span>
                <span className="text-[11px] font-bold text-slate-500">
                  {opt.items.length}단어
                </span>
              </div>
              <div
                className="text-base sm:text-lg font-bold text-slate-900 font-english truncate"
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                {opt.soundLabel}
              </div>
              <div className="text-xs text-slate-600 truncate break-keep">
                {opt.titleKo}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <AnimalBuddy animal={animal} mood="idle" size={50} />
            <div className="text-xs sm:text-sm text-slate-700 font-bold">
              <span>내 친구: {BUDDY_LABEL_KO[animal]}</span>
            </div>
            {canSwap && (
              <button
                type="button"
                onClick={() => {
                  playChime("pop");
                  swap();
                }}
                className="px-2.5 py-1 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-900 cursor-pointer"
              >
                친구 바꾸기 ↻
              </button>
            )}
          </div>

          {/* Round-Length Selector (10 / 15 / 20 questions) */}
          <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1">
            <span className="text-xs font-bold text-slate-500 px-1 whitespace-nowrap">
              문제 수
            </span>
            {ROUND_SIZE_OPTIONS.map((sz) => {
              const active = roundSize === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => {
                    playChime("pop");
                    setRoundSize(sz);
                    setRoundSizeManual(true);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-black cursor-pointer transition-colors whitespace-nowrap ${
                    active
                      ? "bg-rose-500 text-white shadow-2xs"
                      : "bg-white text-slate-600 hover:bg-rose-50 border border-slate-200"
                  }`}
                >
                  {sz}문제
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playChime("pop");
              startRound([], roundSizeManual ? roundSize : 15);
            }}
            className="modu-tactile-btn h-11 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white border-2 border-indigo-600 text-sm sm:text-base font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>🌈</span>
            <span>
              {tGrade(grade, "전체 섞기", "Mix All · 전체 섞기", "Mix All")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playChime("pop");
              startRound(selectedFocusIds, roundSize);
            }}
            className="modu-tactile-btn h-11 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 text-white border-2 border-rose-600 text-sm sm:text-base font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles size={16} />
            <span>
              {selectedFocusIds.length > 0
                ? tGrade(
                    grade,
                    `선택 시작 (${selectedFocusIds.length}개 · ${roundSize}문제)`,
                    `Start (${selectedFocusIds.length} · ${roundSize}Q)`,
                    `Start (${selectedFocusIds.length} · ${roundSize}Q)`
                  )
                : tGrade(
                    grade,
                    `바로 시작! (${roundSize}문제)`,
                    `Start Sound Pop! (${roundSize}Q)`,
                    `Start Sound Pop! (${roundSize}Q)`
                  )}
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  // ── PHASE 1: FOCUS PICKER ──────────────────────────────────────────────────
  if (phase === "pick") {
    return (
      <div className="space-y-4 animate-bounce-in">
        {renderFocusPickerCard(false)}
      </div>
    );
  }

  // ── PHASE 3: SUMMARY SCREEN ────────────────────────────────────────────────
  if (phase === "summary") {
    return (
      <div className="max-w-2xl mx-auto animate-bounce-in">
        <div className="bg-white rounded-3xl border-2 border-rose-200 p-6 sm:p-8 text-center space-y-5 shadow-sm">
          <div className="flex flex-col items-center gap-2">
            <AnimalBuddy
              animal={animal}
              mood="celebrate"
              size={96}
              bubble="최고야!"
              bubbleKey={999}
            />
            {isNewHighScore && (
              <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1 rounded-lg text-xs font-black shadow-xs">
                🎉 {tGrade(grade, "신기록 달성!", "NEW HIGH SCORE!", "NEW HIGH SCORE!")}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              {tGrade(
                grade,
                "사운드 팝 클리어! 참 잘했어요! 🎉",
                "Sound Pop Clear! 참 잘했어요! 🎉",
                "Sound Pop Clear! Awesome Work! 🎉"
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-bold">
              {activeFocusLabel}
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            <span className="px-4 py-2 rounded-xl bg-amber-50 border-2 border-amber-200 text-base sm:text-lg font-black text-amber-900">
              ⭐ {score}점
            </span>
            <span className="px-4 py-2 rounded-xl bg-orange-50 border-2 border-orange-200 text-base sm:text-lg font-black text-orange-700">
              🔥 최고 {bestStreak}x
            </span>
            {bestForMode > 0 && (
              <span className="px-4 py-2 rounded-xl bg-yellow-50 border-2 border-yellow-300 text-base sm:text-lg font-black text-yellow-900">
                🏆 최고 {bestForMode}점
              </span>
            )}
          </div>

          {/* Practiced Words Tap-to-Listen Review */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-left">
            {questions.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => playWordAudio(item.word, true)}
                className="p-2.5 rounded-2xl bg-slate-50 hover:bg-rose-50 border border-slate-200 hover:border-rose-300 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <ItemVisual item={item} sizeClass="w-9 h-9 text-xl" />
                <div className="min-w-0 flex-1">
                  <div
                    className="text-sm font-bold text-slate-900 truncate font-english"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {item.word}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {item.targetTile} · {item.meaningKo}
                  </div>
                </div>
                <Volume2 size={14} className="text-blue-500 shrink-0" />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => startRound(selectedFocusIds, roundSize)}
              className="modu-tactile-btn h-11 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-2 border-emerald-600 text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={16} />
              <span>다시 하기 (새 단어)</span>
            </button>
            <button
              type="button"
              onClick={() => setPhase("pick")}
              className="modu-tactile-btn h-11 px-5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 text-sm font-bold cursor-pointer"
            >
              파닉스 소리 다시 고르기
            </button>
            <button
              type="button"
              onClick={onExit}
              className="modu-tactile-btn h-11 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border-2 border-slate-200 text-sm font-bold cursor-pointer"
            >
              다른 게임 고르기
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── PHASE 2: ACTIVE GAMEPLAY (+ STAR CATCHER BONUS) ────────────────────────
  const progressPct = Math.round(((qIndex + (answered ? 1 : 0)) / Math.max(1, questions.length)) * 100);
  const remainingToBonus = BONUS_EVERY - (correctSinceBonus % BONUS_EVERY);

  return (
    <div className="space-y-3.5 animate-bounce-in">
      {/* Compact Collapsible Focus Switcher Strip */}
      <div className="bg-white/95 rounded-2xl border border-rose-200/80 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="px-2.5 py-0.5 rounded-lg bg-rose-100 text-rose-900 text-xs font-bold whitespace-nowrap">
            🫧 {activeFocusLabel}
          </span>
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">
            {qIndex + 1} / {questions.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="px-3 py-1 rounded-xl bg-slate-50 hover:bg-rose-50 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
        >
          <span>소리 범위 변경</span>
          {pickerOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {pickerOpen && renderFocusPickerCard(true)}

      {showStarCatcher ? (
        <StarCatcherBonus
          grade={grade}
          buddyAnimal={animal}
          onComplete={handleStarCatcherComplete}
        />
      ) : (
        currentItem && (
          <div className="bg-white rounded-3xl border-2 border-rose-200/90 p-5 sm:p-7 shadow-xs space-y-5">
            {/* HUD Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-amber-50 border-2 border-amber-200 text-amber-950 text-xs sm:text-sm font-black whitespace-nowrap">
                  ⭐ {score}점
                </span>
                <span
                  className={`px-3 py-1 rounded-xl border-2 text-xs sm:text-sm font-black whitespace-nowrap transition-colors ${
                    streak >= 5
                      ? "bg-gradient-to-r from-amber-400 to-orange-500 text-white border-orange-500 shadow-xs"
                      : streak >= 3
                      ? "bg-orange-100 text-orange-800 border-orange-300"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  🔥 {streak}x
                </span>
                {qIndex + 1 < questions.length && (
                  <span className="px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold whitespace-nowrap">
                    🌟 보너스까지 {remainingToBonus}개
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={hardModeMask}
                  onClick={() => {
                    playChime("pop");
                    setHardModeMask((v) => !v);
                  }}
                  title="주변 글자를 가리고 소리로만 맞춰요!"
                  className={`modu-tactile-btn h-9 px-3 rounded-xl border-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    hardModeMask
                      ? "bg-indigo-600 text-white border-indigo-700"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Headphones size={14} />
                  <span>글자 가리기 {hardModeMask ? "ON" : "OFF"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSound(!soundEnabled)}
                  className={`h-9 w-9 rounded-xl border-2 flex items-center justify-center cursor-pointer ${
                    soundEnabled
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-slate-100 text-slate-500 border-slate-300"
                  }`}
                  title={soundEnabled ? "소리 끄기" : "소리 켜기"}
                >
                  {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400 transition-[width] duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Center Word Stage with Buddy */}
            <div className="bg-slate-50/80 border-2 border-slate-200/80 rounded-3xl p-5 sm:p-6 flex flex-col items-center gap-4 text-center">
              <div className="w-full flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <AnimalBuddy
                    animal={animal}
                    mood={effectiveMood}
                    size={72}
                    bubble={buddyBubble}
                    bubbleKey={buddyBubbleKey}
                  />
                  <div className="text-left space-y-1">
                    <span className="inline-block px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-500">
                      {currentItem.focusLabel}
                    </span>
                    {canSwap && (
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            playChime("pop");
                            swap();
                          }}
                          className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer"
                        >
                          {BUDDY_LABEL_KO[animal]} 바꾸기 ↻
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Fixed-height listening cue → reveals illustration + Korean meaning ONLY on correct answer (zero layout shift) */}
                <div className="flex-1 min-w-[210px] h-[68px] flex items-center justify-center px-2">
                  {answered ? (
                    <div className="motion-safe:animate-bounce-in inline-flex items-center gap-3 px-4 py-2 rounded-2xl bg-emerald-50 border-2 border-emerald-300 shadow-2xs max-w-full">
                      <ItemVisual item={currentItem} sizeClass="w-12 h-12 text-3xl" />
                      <div className="text-left min-w-0">
                        <div
                          className="text-base sm:text-lg font-bold text-emerald-950 leading-tight font-english truncate"
                          style={{ fontFamily: "'Fredoka', sans-serif" }}
                        >
                          {currentItem.word}
                        </div>
                        <div
                          className="text-lg sm:text-xl font-bold text-emerald-800 leading-tight font-korean truncate"
                          style={{ fontFamily: "'Poor Story', sans-serif" }}
                        >
                          {currentItem.meaningKo}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/90 border border-slate-200/90 text-xs sm:text-sm font-bold text-slate-600 break-keep">
                      <span>🎧</span>
                      <span>
                        {tGrade(
                          grade,
                          "소리를 듣고 빈칸에 알맞은 소리를 골라보세요!",
                          "Listen first! 소리를 듣고 빈칸에 알맞은 소리를 골라보세요!",
                          "Listen carefully and pop the missing sound tile!"
                        )}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => playWordAudio(currentItem.word, true)}
                  className={`modu-tactile-btn h-11 px-4 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer border-2 shrink-0 ${
                    isSpeakingWord
                      ? "bg-blue-600 text-white border-blue-700 ring-4 ring-blue-200 motion-safe:animate-pulse"
                      : "bg-blue-500 hover:bg-blue-600 text-white border-blue-600"
                  }`}
                >
                  <Volume2 size={18} />
                  <span>발음 듣기</span>
                </button>
              </div>

              {/* Color-Coded Word Frame: Mint/Teal Fixed + Sunny Amber Missing Slot */}
              <div
                className={`py-2 px-3 rounded-2xl flex flex-wrap items-center justify-center gap-2 text-3xl sm:text-5xl font-bold font-english transition-[background-color,box-shadow] ${
                  isSpeakingWord
                    ? "bg-blue-50/70 ring-2 ring-blue-200"
                    : ""
                }`}
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                {currentItem.segments.map((seg, idx) => {
                  if (seg.type === "fixed") {
                    const display =
                      hardModeMask && !answered
                        ? maskFixedText(seg.text)
                        : seg.text;
                    return (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-2xl bg-teal-50 text-teal-900 border-b-4 border-teal-300 tracking-wide"
                      >
                        {display}
                      </span>
                    );
                  }
                  const placeholder = seg.text.length >= 2 ? "__" : "_";
                  return (
                    <span
                      key={idx}
                      className={`min-w-[2.4ch] px-3.5 py-1.5 rounded-2xl border-2 text-center transition-all ${
                        answered
                          ? "bg-amber-100 border-amber-400 text-amber-950 scale-105"
                          : "bg-amber-50/90 border-dashed border-amber-400 text-amber-700"
                      }`}
                    >
                      {answered ? seg.text : placeholder}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* 4 Chunky 3D-Pressable Sound Tile Choices */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {choices.map((tile) => {
                const isWrong = wrongTiles.has(tile);
                const isRightRevealed =
                  answered && tile.toLowerCase() === currentItem.targetTile.toLowerCase();

                return (
                  <button
                    key={tile}
                    type="button"
                    disabled={answered || isWrong}
                    onClick={() => handleSelectTile(tile)}
                    className={`modu-tactile-btn h-16 sm:h-18 rounded-2xl border-2 text-2xl sm:text-3xl font-bold font-english flex items-center justify-center cursor-pointer disabled:cursor-default transition-all ${
                      isRightRevealed
                        ? "bg-emerald-500 text-white border-emerald-600 ring-4 ring-emerald-200 scale-103"
                        : isWrong
                        ? "bg-rose-50 text-rose-400 border-rose-200 opacity-65 line-through"
                        : "bg-amber-50 hover:bg-amber-100 text-amber-950 border-amber-300"
                    }`}
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
}
