"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { playChime } from "@/lib/soundChimes";
import {
  Volume2,
  Eye,
  RotateCcw,
  CheckCircle2,
  RefreshCw,
  BookOpen,
  Plus,
  ListChecks,
  ArrowRight,
  Layers,
  ChevronLeft,
  Keyboard,
  Lightbulb,
} from "lucide-react";
import { VocabWord, VoiceGender } from "@/lib/types";
import { vocabularyData, GRADE3_WORDS } from "@/lib/data";
import { speakText } from "@/lib/tts";
import { addReviewWordId, removeReviewWordId } from "@/lib/reviewWords";

type CheckStyle = "reveal" | "options" | "typing";
type CheckOutcome = "got_it" | "review_again";
type TypingState = "idle" | "try_again" | "space_hint" | "matched" | "gave_up";

interface Props {
  words: VocabWord[];
  collectionName: string;
  collectionEmoji: string;
  voiceGender?: VoiceGender;
  onExitToCards: () => void;
  onGoToVocabulary: () => void;
  onOpenWordPicker: () => void;
}

const GOT_IT_MESSAGES = [
  "멋져요! 자신 있게 기억해냈어요! 🌟",
  "최고예요! 단어가 머릿속에 쏙 들어왔어요! ✨",
  "아주 잘했어요! 차근차근 실력이 자라고 있어요! 🎉",
  "훌륭해요! 다음 단어도 가볍게 확인해 볼까요? 💛",
];

const REVIEW_AGAIN_MESSAGES = [
  "좋아요! 한 번 더 보면 금방 익숙해질 거예요! 🌱",
  "천천히 익혀도 괜찮아요! 다시 볼 목록에 담아둘게요 💛",
  "솔직하게 체크한 것도 정말 멋진 공부예요! ✨",
  "괜찮아요! 조금 이따가 한 번 더 만나면 꼭 기억날 거예요 🌈",
];

/**
 * Deterministic hash-based shuffle so word options stay stable during re-renders
 * (e.g., when tapping the audio button) while varying cleanly per card & round.
 */
function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds 3 simple English word options (1 target + 2 well-matched distractors)
 * from the active grade/category vocabulary pool.
 */
function buildWordOptions(target: VocabWord, roundSeed: number): VocabWord[] {
  const targetEn = (target.word || target.english).trim().toLowerCase();
  const seen = new Set<string>([targetEn]);

  const sameCatPool: VocabWord[] = [];
  const sameGradePool: VocabWord[] = [];
  const fallbackPool: VocabWord[] = [];

  const sourcePool = vocabularyData.length >= 4 ? vocabularyData : GRADE3_WORDS;
  for (const w of sourcePool) {
    const en = (w.word || w.english).trim().toLowerCase();
    if (!en || seen.has(en)) continue;

    const sameCategory =
      (w.category || w.theme) === (target.category || target.theme);
    const sameGrade = w.grade === target.grade;

    if (sameCategory && sameGrade) {
      sameCatPool.push(w);
    } else if (sameGrade) {
      sameGradePool.push(w);
    } else {
      fallbackPool.push(w);
    }
  }

  const orderedCandidates = [
    ...deterministicShuffle(sameCatPool, `${target.id}-cat-${roundSeed}`),
    ...deterministicShuffle(sameGradePool, `${target.id}-grd-${roundSeed}`),
    ...deterministicShuffle(fallbackPool, `${target.id}-all-${roundSeed}`),
  ];

  const distractors: VocabWord[] = [];
  for (const cand of orderedCandidates) {
    const en = (cand.word || cand.english).trim().toLowerCase();
    if (seen.has(en)) continue;
    seen.add(en);
    distractors.push(cand);
    if (distractors.length >= 2) break;
  }

  return deterministicShuffle(
    [target, ...distractors],
    `${target.id}-opts-${roundSeed}`
  );
}

export default function SelfCheckPanel({
  words,
  collectionName,
  collectionEmoji,
  voiceGender = "female",
  onExitToCards,
  onGoToVocabulary,
  onOpenWordPicker,
}: Props) {
  // Stable signature of the active collection's words so switching collections resets cleanly
  const wordsSignature = useMemo(
    () => words.map((w) => w.id).join(","),
    [words]
  );

  const [sessionWords, setSessionWords] = useState<VocabWord[]>(words);
  const [isReviewRound, setIsReviewRound] = useState<boolean>(false);
  const [roundSeed, setRoundSeed] = useState<number>(1);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [checkStyle, setCheckStyle] = useState<CheckStyle>("reveal");
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState<string>("");
  const [typingState, setTypingState] = useState<TypingState>("idle");
  const [hintLettersShown, setHintLettersShown] = useState<number>(0);
  const [results, setResults] = useState<Record<string, CheckOutcome>>({});
  const [isComplete, setIsComplete] = useState<boolean>(false);

  const [speakingWord, setSpeakingWord] = useState<boolean>(false);
  const [speakingExample, setSpeakingExample] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: CheckOutcome;
    message: string;
  } | null>(null);

  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevWordsSignatureRef = useRef<string>(wordsSignature);
  const typingInputRef = useRef<HTMLInputElement | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // Reset session only when the active collection's word list actually changes
  useEffect(() => {
    if (prevWordsSignatureRef.current === wordsSignature) return;
    prevWordsSignatureRef.current = wordsSignature;
    clearAdvanceTimer();
    setSessionWords(words);
    setIsReviewRound(false);
    setCurrentIndex(0);
    setIsRevealed(false);
    setSelectedOptionId(null);
    setTypedAnswer("");
    setTypingState("idle");
    setHintLettersShown(0);
    setResults({});
    setIsComplete(false);
    setFeedback(null);
    setRoundSeed((s) => s + 1);
  }, [wordsSignature, words, clearAdvanceTimer]);

  // Cleanup timers and speech on unmount
  useEffect(() => {
    return () => {
      clearAdvanceTimer();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [clearAdvanceTimer]);

  const safeIndex = Math.min(currentIndex, Math.max(0, sessionWords.length - 1));
  const currentWord = sessionWords[safeIndex];

  // Auto-focus typing input when in typing mode on an unrevealed card
  useEffect(() => {
    if (checkStyle === "typing" && !isRevealed && !isComplete) {
      typingInputRef.current?.focus();
    }
  }, [checkStyle, isRevealed, isComplete, currentWord?.id]);

  const wordOptions = useMemo(() => {
    if (!currentWord) return [];
    return buildWordOptions(currentWord, roundSeed);
  }, [currentWord, roundSeed]);

  const playTargetAudio = useCallback(
    (text: string, isExample = false, wordSlug?: string) => {
      if (!text.trim()) return;
      if (isExample) {
        setSpeakingExample(true);
        setSpeakingWord(false);
      } else {
        setSpeakingWord(true);
        setSpeakingExample(false);
      }
      speakText(text, {
        gender: voiceGender,
        rate: 0.85,
        isExample,
        wordSlug,
        onEnd: () => {
          setSpeakingWord(false);
          setSpeakingExample(false);
        },
        onError: () => {
          setSpeakingWord(false);
          setSpeakingExample(false);
        },
      });
    },
    [voiceGender]
  );

  const startSession = useCallback(
    (nextWords: VocabWord[], reviewOnly: boolean) => {
      clearAdvanceTimer();
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setSessionWords(nextWords);
      setIsReviewRound(reviewOnly);
      setRoundSeed((s) => s + 1);
      setCurrentIndex(0);
      setIsRevealed(false);
      setSelectedOptionId(null);
      setTypedAnswer("");
      setTypingState("idle");
      setHintLettersShown(0);
      setResults({});
      setIsComplete(false);
      setFeedback(null);
    },
    [clearAdvanceTimer]
  );

  const advanceToNext = useCallback(() => {
    clearAdvanceTimer();
    setFeedback(null);
    if (safeIndex + 1 >= sessionWords.length) {
      setIsComplete(true);
    } else {
      setCurrentIndex(safeIndex + 1);
      setIsRevealed(false);
      setSelectedOptionId(null);
      setTypedAnswer("");
      setTypingState("idle");
      setHintLettersShown(0);
    }
  }, [clearAdvanceTimer, safeIndex, sessionWords.length]);

  const handleMarkOutcome = useCallback(
    (outcome: CheckOutcome) => {
      if (!currentWord || feedback) return;

      setResults((prev) => ({
        ...prev,
        [currentWord.id]: outcome,
      }));
      if (outcome === "review_again") {
        addReviewWordId(currentWord.id);
      } else {
        removeReviewWordId(currentWord.id);
      }

      const pool =
        outcome === "got_it" ? GOT_IT_MESSAGES : REVIEW_AGAIN_MESSAGES;
      const message = pool[(safeIndex + roundSeed) % pool.length];
      setFeedback({ type: outcome, message });
      playChime(outcome === "got_it" ? "ding" : "boop");

      clearAdvanceTimer();
      advanceTimerRef.current = setTimeout(() => {
        advanceToNext();
      }, 850);
    },
    [
      currentWord,
      feedback,
      safeIndex,
      roundSeed,
      clearAdvanceTimer,
      advanceToNext,
    ]
  );

  const handleSelectOption = (option: VocabWord) => {
    if (isRevealed) return;
    setSelectedOptionId(option.id);
    setIsRevealed(true);
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentWord || isRevealed) return;
    const rawTarget = (currentWord.word || currentWord.english).trim();
    const normTarget = rawTarget.toLowerCase().replace(/\s+/g, " ");
    const normTyped = typedAnswer.trim().toLowerCase().replace(/\s+/g, " ");

    if (!normTyped) {
      typingInputRef.current?.focus();
      return;
    }

    if (normTyped === normTarget) {
      setTypingState("matched");
      setIsRevealed(true);
      return;
    }

    if (
      normTarget.includes(" ") &&
      normTyped.replace(/\s+/g, "") === normTarget.replace(/\s+/g, "")
    ) {
      setTypingState("space_hint");
      typingInputRef.current?.focus();
      return;
    }

    setTypingState("try_again");
    typingInputRef.current?.focus();
  };

  const handleRevealHintLetter = () => {
    if (!currentWord) return;
    const compactLen = (currentWord.word || currentWord.english)
      .replace(/\s+/g, "")
      .length;
    setHintLettersShown((prev) =>
      Math.min(Math.max(1, compactLen - 1), prev + 1)
    );
    typingInputRef.current?.focus();
  };

  const handleShowAnswerFromTyping = () => {
    setTypingState("gave_up");
    setIsRevealed(true);
  };

  const gotItCount = useMemo(
    () =>
      sessionWords.filter((w) => results[w.id] === "got_it").length,
    [sessionWords, results]
  );

  const reviewAgainCount = useMemo(
    () =>
      sessionWords.filter((w) => results[w.id] === "review_again").length,
    [sessionWords, results]
  );

  // ─────────────────────────────────────────────────────────────
  // 1. Friendly Empty State (when no starred words yet)
  // ─────────────────────────────────────────────────────────────
  if (words.length === 0) {
    return (
      <div className="w-full space-y-4 animate-bounce-in">
        <div className="flex items-center justify-between bg-white p-4 sm:p-5 rounded-3xl border border-amber-200 shadow-xs">
          <button
            type="button"
            onClick={onExitToCards}
            className="flex items-center gap-2 text-slate-700 hover:text-slate-950 font-normal text-base sm:text-lg bg-slate-100 hover:bg-slate-200 px-5 py-2.5 rounded-2xl transition-colors cursor-pointer"
          >
            <ChevronLeft size={20} /> 단어장으로 돌아가기
          </button>
          <span className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 text-base sm:text-lg font-normal px-4 py-1.5 rounded-xl border border-amber-200">
            <span>{collectionEmoji}</span>
            <span>셀프 체크</span>
          </span>
        </div>

        <div className="bg-white rounded-3xl border-2 border-amber-200/80 py-14 px-8 sm:px-12 text-center space-y-6 shadow-xs">
          <div className="w-22 h-22 rounded-3xl bg-gradient-to-tr from-amber-100 to-yellow-50 border border-amber-200 flex items-center justify-center text-5xl mx-auto shadow-2xs">
            ⭐
          </div>

          <div className="space-y-2.5">
            <h3 className="text-2xl sm:text-3xl font-normal text-slate-800">
              별표 단어를 먼저 담아 보세요!
            </h3>
            <p className="text-slate-600 text-base sm:text-lg font-normal leading-relaxed max-w-xl mx-auto">
              아직 <span className="text-amber-900">&lsquo;{collectionName}&rsquo;</span>에 저장된 단어가 없어요.
              단어 카드의 <span className="text-amber-600">⭐ 별표</span>를 눌러 나만의 단어를 모으면
              부담 없이 연습하는 <span className="text-emerald-700">셀프 체크</span>가 열려요!
            </p>
          </div>

          <div className="flex items-center justify-center gap-3.5 flex-wrap pt-1">
            <button
              type="button"
              onClick={onGoToVocabulary}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white font-normal px-6 py-3.5 rounded-2xl transition-all shadow-xs text-base sm:text-lg cursor-pointer"
            >
              <BookOpen size={19} />
              <span>교과서 단어장에서 별표하기</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onExitToCards();
                onOpenWordPicker();
              }}
              className="inline-flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-normal px-6 py-3.5 rounded-2xl transition-all text-base sm:text-lg cursor-pointer"
            >
              <Plus size={19} />
              <span>여기서 바로 단어 담기</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // 2. Quick Completion Summary
  // ─────────────────────────────────────────────────────────────
  if (isComplete) {
    const gotItWords = sessionWords.filter((w) => results[w.id] === "got_it");
    const reviewWords = sessionWords.filter(
      (w) => results[w.id] === "review_again"
    );
    const allGotIt = reviewWords.length === 0 && gotItWords.length > 0;

    return (
      <div className="w-full bg-white rounded-3xl border-2 border-amber-200/90 p-6 sm:p-9 shadow-sm space-y-6 animate-bounce-in">
        {/* Celebration Header */}
        <div className="text-center space-y-3">
          <div className="w-22 h-22 rounded-3xl bg-gradient-to-tr from-emerald-100 via-amber-50 to-sky-100 border border-amber-200 flex items-center justify-center text-5xl mx-auto shadow-xs">
            {allGotIt ? "🏆" : "🌟"}
          </div>
          <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-950 border border-amber-200 px-4 py-1.5 rounded-full text-sm sm:text-base font-normal">
            <span>{collectionEmoji}</span>
            <span>
              {collectionName}
              {isReviewRound ? " · 다시 보기 복습" : " · 셀프 체크"}
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-normal text-slate-800 tracking-tight">
            셀프 체크 완료!
          </h2>
          <p className="text-base sm:text-lg text-slate-600 font-normal max-w-xl mx-auto leading-relaxed">
            {allGotIt
              ? "모든 단어를 멋지게 확인했어요! 스스로 해낸 내가 정말 자랑스러워요!"
              : "끝까지 차근차근 확인했어요! '다시 볼래요' 단어만 한 번 더 살펴보면 금방 내 단어가 돼요."}
          </p>
        </div>

        {/* Summary Stat Boxes */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-5 text-center">
            <div className="text-base sm:text-lg font-normal text-amber-900">전체 확인</div>
            <div className="text-3xl sm:text-4xl font-normal text-amber-950 mt-1">
              {sessionWords.length}
              <span className="text-lg ml-1">개</span>
            </div>
          </div>

          <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl p-5 text-center">
            <div className="text-base sm:text-lg font-normal text-emerald-800">잘했어요</div>
            <div className="text-3xl sm:text-4xl font-normal text-emerald-700 mt-1">
              {gotItWords.length}
              <span className="text-lg ml-1">개</span>
            </div>
          </div>

          <div className="bg-sky-50/80 border border-sky-200/80 rounded-2xl p-5 text-center">
            <div className="text-base sm:text-lg font-normal text-sky-800">다시 볼래요</div>
            <div className="text-3xl sm:text-4xl font-normal text-sky-700 mt-1">
              {reviewWords.length}
              <span className="text-lg ml-1">개</span>
            </div>
          </div>
        </div>

        {/* Word-by-Word Recap Chips (Clickable to listen) */}
        <div className="space-y-4">
          {reviewWords.length > 0 && (
            <div className="bg-sky-50/60 border border-sky-200/80 rounded-2xl p-5 space-y-3">
              <div className="text-base sm:text-lg font-normal text-sky-900 flex items-center gap-2">
                <span>🌱</span>
                <span>다시 볼래요 단어 (눌러서 발음 듣기)</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {reviewWords.map((w) => {
                  const en = w.word || w.english;
                  const ko = w.meaning || w.korean;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => playTargetAudio(en)}
                      className="inline-flex items-center gap-2.5 bg-white hover:bg-sky-100/70 border border-sky-200 px-4 py-2.5 rounded-xl transition-colors cursor-pointer shadow-2xs"
                    >
                      <span
                        className="text-base sm:text-lg font-bold text-slate-800 font-english"
                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                      >
                        {en}
                      </span>
                      <span className="text-sm sm:text-base font-normal text-slate-600">
                        {ko}
                      </span>
                      <Volume2 size={16} className="text-sky-600" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {gotItWords.length > 0 && (
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-5 space-y-3">
              <div className="text-base sm:text-lg font-normal text-emerald-900 flex items-center gap-2">
                <span>🌟</span>
                <span>잘했어요 단어</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {gotItWords.map((w) => {
                  const en = w.word || w.english;
                  const ko = w.meaning || w.korean;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => playTargetAudio(en)}
                      className="inline-flex items-center gap-2.5 bg-white hover:bg-emerald-100/60 border border-emerald-200 px-4 py-2.5 rounded-xl transition-colors cursor-pointer shadow-2xs"
                    >
                      <span
                        className="text-base sm:text-lg font-bold text-slate-800 font-english"
                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                      >
                        {en}
                      </span>
                      <span className="text-sm sm:text-base font-normal text-slate-600">
                        {ko}
                      </span>
                      <Volume2 size={16} className="text-emerald-600" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Summary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 pt-2">
          {reviewWords.length > 0 && (
            <button
              type="button"
              onClick={() => startSession(reviewWords, true)}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white font-normal px-6 py-4 rounded-2xl transition-all shadow-sm text-base sm:text-lg cursor-pointer"
            >
              <RefreshCw size={18} />
              <span>&lsquo;다시 볼래요&rsquo;만 다시 체크 ({reviewWords.length}개)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => startSession(words, false)}
            className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white font-normal px-6 py-4 rounded-2xl transition-all shadow-sm text-base sm:text-lg cursor-pointer"
          >
            <RotateCcw size={18} />
            <span>전체 단어 다시 체크하기</span>
          </button>

          <button
            type="button"
            onClick={onExitToCards}
            className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-normal px-6 py-4 rounded-2xl transition-all text-base sm:text-lg cursor-pointer"
          >
            <Layers size={18} />
            <span>카드 보기로 돌아가기</span>
          </button>
        </div>
      </div>
    );
  }

  if (!currentWord) return null;

  // ─────────────────────────────────────────────────────────────
  // 3. Active One-Word-at-a-Time Self-Check Card
  // ─────────────────────────────────────────────────────────────
  const targetWord = currentWord.word || currentWord.english;
  const targetMeaning = currentWord.meaning || currentWord.korean;

  const progressPercent = Math.round(
    ((safeIndex + (feedback ? 1 : 0)) / sessionWords.length) * 100
  );

  const selectedOptionCorrect =
    selectedOptionId !== null && selectedOptionId === currentWord.id;

  return (
    <div className="w-full space-y-4 animate-bounce-in">
      {/* Top Progress & Style Strip (No timers, no hearts!) */}
      <div className="bg-white rounded-3xl border border-amber-200/90 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={onExitToCards}
              className="flex items-center gap-2 text-slate-700 hover:text-slate-950 font-normal text-base sm:text-lg bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-2xl transition-colors cursor-pointer"
            >
              <ChevronLeft size={20} /> 단어장으로 돌아가기
            </button>
            <span className="inline-flex items-center gap-2 bg-amber-100/90 text-amber-950 text-base sm:text-lg font-normal px-4 py-1.5 rounded-xl border border-amber-200">
              <span>{collectionEmoji}</span>
              <span>{isReviewRound ? "다시 보기 셀프 체크" : "셀프 체크"}</span>
            </span>
            <span className="text-base sm:text-lg font-normal text-slate-700">
              {safeIndex + 1} / {sessionWords.length} 단어
            </span>
          </div>

          {/* Gentle Session Counters */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/80 text-sm sm:text-base font-normal px-3.5 py-1.5 rounded-xl">
              🌟 잘했어요 {gotItCount}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-sky-50 text-sky-800 border border-sky-200/80 text-sm sm:text-base font-normal px-3.5 py-1.5 rounded-xl">
              🌱 다시 볼래요 {reviewAgainCount}
            </span>
          </div>
        </div>

        {/* Calm Progress Bar */}
        <div className="bg-slate-100 rounded-full h-3 overflow-hidden shadow-inner">
          <div
            className="bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.max(8, progressPercent)}%` }}
          />
        </div>

        {/* Prompt Explanation + Mode Toggle (Tap to Reveal / Word Options / Typing) */}
        <div className="flex items-center justify-between gap-3 flex-wrap pt-0.5">
          <span className="text-base sm:text-lg font-normal text-slate-700">
            {checkStyle === "typing"
              ? "철자를 직접 입력해서 확인해 보세요!"
              : "이 뜻의 영어 단어는 무엇일까요?"}
          </span>

          <div
            className="inline-flex items-center bg-slate-100/90 p-1 rounded-2xl border border-slate-200/80 flex-wrap"
            role="group"
            aria-label="확인 방식 선택"
          >
            <button
              type="button"
              onClick={() => setCheckStyle("reveal")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm sm:text-base font-normal transition-all cursor-pointer ${
                checkStyle === "reveal"
                  ? "bg-white text-amber-950 shadow-2xs border border-amber-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Eye size={16} />
              <span>탭해서 확인</span>
            </button>
            <button
              type="button"
              onClick={() => setCheckStyle("options")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm sm:text-base font-normal transition-all cursor-pointer ${
                checkStyle === "options"
                  ? "bg-white text-indigo-900 shadow-2xs border border-indigo-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ListChecks size={16} />
              <span>단어 보기</span>
            </button>
            <button
              type="button"
              onClick={() => setCheckStyle("typing")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-sm sm:text-base font-normal transition-all cursor-pointer ${
                checkStyle === "typing"
                  ? "bg-white text-emerald-900 shadow-2xs border border-emerald-200"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Keyboard size={16} />
              <span>철자 쓰기</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Self-Check Card */}
      <div className="bg-white rounded-3xl border-2 border-amber-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Prompt Header: Large Korean Meaning + Clean Speaker Icon */}
        <div className="flex flex-col items-center text-center space-y-4 pt-1">
          {/* Large Korean Meaning */}
          <div
            className="text-5xl sm:text-6xl font-normal text-slate-800 tracking-tight leading-tight font-korean"
            style={{ fontFamily: "'Poor Story', sans-serif" }}
          >
            {targetMeaning}
          </div>

          {/* Clean Speaker Icon Button (uses active female/male voiceGender) */}
          <button
            type="button"
            onClick={() => playTargetAudio(targetWord, false)}
            aria-label="발음 듣기"
            title="발음 듣기"
            className={`w-13 h-13 rounded-2xl flex items-center justify-center transition-all cursor-pointer border-2 ${
              speakingWord
                ? "bg-blue-600 text-white border-blue-600 shadow-md ring-4 ring-blue-200 scale-105"
                : "bg-blue-50 hover:bg-blue-500 text-blue-600 hover:text-white border-blue-200 hover:border-blue-500 shadow-2xs"
            }`}
          >
            <Volume2
              size={24}
              className={speakingWord ? "motion-safe:animate-bounce" : ""}
            />
          </button>
        </div>

        {/* Hidden Area OR Revealed English Word */}
        {!isRevealed ? (
          <div>
            {checkStyle === "reveal" ? (
              <button
                type="button"
                onClick={() => setIsRevealed(true)}
                className="w-full py-6 sm:py-7 px-6 rounded-3xl border-2 border-dashed border-amber-300 bg-gradient-to-br from-amber-50/70 via-yellow-50/40 to-orange-50/40 hover:from-amber-100/70 hover:to-orange-100/60 hover:border-amber-400 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs group-hover:scale-110 transition-transform">
                  <Eye size={24} />
                </div>
                <div className="text-xl sm:text-2xl font-normal text-amber-950">
                  탭해서 영어 단어 확인하기
                </div>
                <div className="text-base font-normal text-amber-900/75">
                  소리나 뜻을 보고 떠올린 뒤 눌러보세요!
                </div>
              </button>
            ) : checkStyle === "options" ? (
              <div className="bg-indigo-50/50 border-2 border-indigo-100 rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="text-center text-lg sm:text-xl font-normal text-indigo-950">
                  알맞은 영어 단어를 골라보세요!
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {wordOptions.map((opt) => {
                    const optWord = opt.word || opt.english;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        className="py-5 px-5 rounded-2xl bg-white hover:bg-indigo-50 border-2 border-indigo-200/90 hover:border-indigo-400 text-slate-800 hover:text-indigo-950 shadow-2xs hover:shadow-sm transition-all cursor-pointer text-center"
                      >
                        <span
                          className="text-2xl sm:text-3xl font-bold tracking-wide font-english"
                          style={{ fontFamily: "'Fredoka', sans-serif" }}
                        >
                          {optWord}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setIsRevealed(true)}
                    className="text-sm sm:text-base font-normal text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer"
                  >
                    바로 영어 단어 보기
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const wordGroups = targetWord.trim().split(/\s+/).filter(Boolean);
                const typedCompact = typedAnswer.replace(/\s+/g, "").toLowerCase();
                let globalLetterIdx = 0;

                return (
                  <form
                    onSubmit={handleTypingSubmit}
                    className="bg-emerald-50/55 border-2 border-emerald-200/80 rounded-3xl p-5 sm:p-6 space-y-4"
                  >
                    {/* Live Spelling Letter Tiles (no answer spoiler, shows length & hints) */}
                    <div className="flex items-center justify-center flex-wrap gap-x-5 gap-y-2">
                      {wordGroups.map((group, groupIdx) => (
                        <div
                          key={groupIdx}
                          className="flex items-center gap-1.5 flex-wrap justify-center"
                        >
                          {Array.from(group).map((expectedChar, charIdx) => {
                            const slotIndex = globalLetterIdx++;
                            const typedChar = typedCompact[slotIndex];
                            const hasTyped = typedChar !== undefined;
                            const isCorrectChar =
                              hasTyped &&
                              typedChar === expectedChar.toLowerCase();
                            const showHint =
                              !hasTyped && slotIndex < hintLettersShown;

                            return (
                              <span
                                key={`${groupIdx}-${charIdx}`}
                                className={`w-8 h-10 sm:w-9 sm:h-11 rounded-xl border-2 flex items-center justify-center text-xl sm:text-2xl font-bold font-english transition-all ${
                                  hasTyped
                                    ? typingState === "try_again" && !isCorrectChar
                                      ? "bg-rose-50 border-rose-300 text-rose-700"
                                      : typingState === "try_again" && isCorrectChar
                                      ? "bg-emerald-50 border-emerald-400 text-emerald-700"
                                      : "bg-white border-emerald-400 text-slate-800 shadow-2xs"
                                    : showHint
                                    ? "bg-amber-50 border-amber-300 text-amber-800"
                                    : "bg-white/80 border-slate-200 text-slate-300"
                                }`}
                                style={{ fontFamily: "'Fredoka', sans-serif" }}
                              >
                                {hasTyped
                                  ? typedChar
                                  : showHint
                                  ? expectedChar
                                  : ""}
                              </span>
                            );
                          })}
                        </div>
                      ))}
                    </div>

                    {/* Input & Submit Row */}
                    <div className="flex flex-col sm:flex-row items-stretch gap-2.5 max-w-2xl mx-auto">
                      <input
                        ref={typingInputRef}
                        type="text"
                        value={typedAnswer}
                        onChange={(e) => {
                          setTypedAnswer(e.target.value);
                          if (typingState !== "idle") {
                            setTypingState("idle");
                          }
                        }}
                        placeholder={
                          wordGroups.length > 1
                            ? "띄어쓰기를 포함해 영어로 써보세요..."
                            : "영어 스펠링을 입력해 보세요..."
                        }
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        className="flex-1 h-12 sm:h-13 px-5 rounded-2xl bg-white border-2 border-emerald-300 focus:border-emerald-500 text-center text-xl sm:text-2xl font-bold text-slate-800 placeholder:text-slate-400 placeholder:text-base placeholder:font-normal focus:outline-none focus:ring-3 focus:ring-emerald-200/70 font-english"
                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                      />
                      <button
                        type="submit"
                        disabled={!typedAnswer.trim()}
                        className="h-12 sm:h-13 px-7 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-45 text-white font-normal text-base sm:text-lg shadow-xs transition-all cursor-pointer shrink-0"
                      >
                        정답 확인
                      </button>
                    </div>

                    {/* Gentle Feedback on Retry / Spacing */}
                    {typingState === "try_again" && (
                      <div className="text-center text-sm sm:text-base text-rose-700 font-normal animate-fadeIn">
                        조금 다른 부분이 있어요! 다시 한 번 써 보거나 힌트를 눌러 보세요 😊
                      </div>
                    )}
                    {typingState === "space_hint" && (
                      <div className="text-center text-sm sm:text-base text-amber-800 font-normal animate-fadeIn">
                        💡 철자는 딱 맞았어요! 단어 사이에 띄어쓰기 한 칸을 넣어 보세요!
                      </div>
                    )}

                    {/* Zero-stress Hint & Reveal Helpers */}
                    <div className="flex items-center justify-center gap-4 flex-wrap">
                      <button
                        type="button"
                        onClick={handleRevealHintLetter}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-amber-100/90 hover:bg-amber-200/80 text-amber-950 border border-amber-300/80 text-sm sm:text-base font-normal transition-colors cursor-pointer"
                      >
                        <Lightbulb size={15} />
                        <span>글자 힌트 보기</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShowAnswerFromTyping}
                        className="text-sm sm:text-base font-normal text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer"
                      >
                        정답 바로 보기
                      </button>
                    </div>
                  </form>
                );
              })()
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn">
            {/* Gentle Option / Typing Feedback Banner */}
            {selectedOptionId !== null && (
              <div
                className={`rounded-2xl px-5 py-3.5 text-center text-base sm:text-lg font-normal border ${
                  selectedOptionCorrect
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                {selectedOptionCorrect
                  ? "🌟 딱 맞았어요! 영어 단어를 정확하게 찾았어요!"
                  : `💛 괜찮아요! 정답은 '${targetWord}'예요. 소리 내어 한 번 읽어볼까요?`}
              </div>
            )}

            {(typingState === "matched" || typingState === "gave_up") && (
              <div
                className={`rounded-2xl px-5 py-3.5 text-center text-base sm:text-lg font-normal border ${
                  typingState === "matched"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-amber-50 border-amber-200 text-amber-950"
                }`}
              >
                {typingState === "matched"
                  ? hintLettersShown > 0
                    ? `✨ 힌트를 참고해서 '${targetWord}' 철자를 완성했어요!`
                    : `🌟 대단해요! '${targetWord}' 철자를 정확하게 썼어요!`
                  : `💛 괜찮아요! '${targetWord}' 철자를 눈에 한 번 담아두고 가요!`}
              </div>
            )}

            {/* Revealed English Word Box */}
            <div className="rounded-3xl bg-gradient-to-br from-amber-50/90 via-white to-sky-50/60 border-2 border-amber-200 p-6 sm:p-8 text-center space-y-4 shadow-2xs">
              <div
                className="text-4xl sm:text-5xl font-bold text-slate-800 tracking-wide font-english"
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                {targetWord}
              </div>

              {currentWord.phonics && (
                <div className="inline-block bg-white/90 border border-amber-200/80 text-amber-900 text-base sm:text-lg font-normal px-4 py-1.5 rounded-full">
                  {currentWord.phonics}
                </div>
              )}

              {/* Compact Example Sentence (if available) */}
              {currentWord.exampleSentence && (
                <div className="bg-white/90 border border-slate-200/70 rounded-2xl px-5 py-4 mt-2 flex items-center justify-between gap-4 text-left max-w-2xl mx-auto">
                  <div className="min-w-0">
                    <div
                      className="text-base sm:text-lg font-bold text-slate-800 font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {currentWord.exampleSentence}
                    </div>
                    {currentWord.exampleKorean && (
                      <div className="text-sm sm:text-base text-slate-600 font-normal mt-1">
                        {currentWord.exampleKorean}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      playTargetAudio(
                        currentWord.exampleSentence,
                        true,
                        targetWord
                      )
                    }
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer border ${
                      speakingExample
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white border-blue-200"
                    }`}
                    title="예문 듣기"
                  >
                    <Volume2
                      size={20}
                      className={speakingExample ? "motion-safe:animate-bounce" : ""}
                    />
                  </button>
                </div>
              )}
            </div>

            {/* Encouraging Penalty-Free Feedback Banner OR Self-Check Buttons */}
            {feedback ? (
              <button
                type="button"
                onClick={advanceToNext}
                className={`w-full rounded-2xl p-5 sm:p-6 border-2 flex items-center justify-between gap-4 text-left transition-all cursor-pointer animate-bounce-in ${
                  feedback.type === "got_it"
                    ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                    : "bg-sky-50 border-sky-300 text-sky-950"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className="text-3xl">
                    {feedback.type === "got_it" ? "🌟" : "🌱"}
                  </span>
                  <div>
                    <div className="text-lg sm:text-xl font-normal">
                      {feedback.message}
                    </div>
                    <div className="text-sm sm:text-base font-normal opacity-80 mt-0.5">
                      잠시 후 다음 단어로 이동해요 (누르면 바로 이동)
                    </div>
                  </div>
                </div>
                <ArrowRight size={24} className="shrink-0" />
              </button>
            ) : (
              <div className="space-y-3">
                <div className="text-center text-base sm:text-lg font-normal text-slate-600">
                  이 단어, 스스로 체크해 볼까요?
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => handleMarkOutcome("got_it")}
                    className="py-5 px-6 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border-2 border-emerald-300 hover:border-emerald-400 text-emerald-950 transition-all flex items-center justify-center gap-3.5 shadow-2xs hover:shadow-sm cursor-pointer group"
                  >
                    <CheckCircle2
                      size={26}
                      className="text-emerald-600 group-hover:scale-110 transition-transform"
                    />
                    <div className="text-left">
                      <div className="text-xl sm:text-2xl font-normal leading-tight">
                        잘했어요
                      </div>
                      <div className="text-sm sm:text-base font-normal text-emerald-800/85 mt-0.5">
                        Got it · 잘 기억나요!
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMarkOutcome("review_again")}
                    className="py-5 px-6 rounded-2xl bg-sky-50 hover:bg-sky-100 border-2 border-sky-300 hover:border-sky-400 text-sky-950 transition-all flex items-center justify-center gap-3.5 shadow-2xs hover:shadow-sm cursor-pointer group"
                  >
                    <RefreshCw
                      size={26}
                      className="text-sky-600 group-hover:rotate-45 transition-transform"
                    />
                    <div className="text-left">
                      <div className="text-xl sm:text-2xl font-normal leading-tight">
                        다시 볼래요
                      </div>
                      <div className="text-sm sm:text-base font-normal text-sky-800/85 mt-0.5">
                        Review again · 한 번 더 볼래요
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
