"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import {
  Gamepad2,
  ChevronLeft,
  Volume2,
  VolumeX,
  Check,
  Sparkles,
  RotateCcw,
  FolderOpen,
  BookOpen,
  Play,
  Trophy,
  ArrowRight,
  Trash2,
  HelpCircle,
  X,
} from "lucide-react";
import {
  Grade,
  ViewId,
  VoiceGender,
  WordCollection,
  GameWordSource,
  VocabWord,
} from "@/lib/types";
import { GRADE3_WORDS, vocabularyData } from "@/lib/data";
import { GRADE3_CATEGORIES } from "@/data/grade3Vocab";
import { getWordsForGameSource } from "@/lib/collections";
import { speakText } from "@/lib/tts";
import SpeedMatchBonus from "./SpeedMatchBonus";
import MysteryCupsBonus, { CupOutcome } from "./MysteryCupsBonus";
import MazeChaseGame from "./MazeChaseGame";
import WordSnakeGame from "./WordSnakeGame";
import { getGradeUiCopy, tGrade } from "@/utils/gradeLanguage";
import {
  ScoreRecord,
  loadScoreboard,
  recordGameScore,
  getTopScoresForMode,
  getBestScoreForMode,
  clearScoreboardForMode,
  formatScoreDate,
} from "@/lib/scoreboard";

const QUIZ_SECONDS = 12;
const QUIZ_QUESTIONS = 10;
const BONUS_EVERY = 4;

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  collections: WordCollection[];
  initialCollectionId?: string | null;
}

type GameMode = "pairs" | "quiz" | "maze" | "snake";
type GameStage = "select" | "playing" | "summary";

const CHEER_MESSAGES = [
  "참 잘했어요! 👏",
  "정답이에요! ✨",
  "멋져요! 척척 박사네요! 🌟",
  "완벽해요! 🎉",
  "짝꿍을 정확히 찾았어요! 💛",
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function MatchingGameModule({
  grade,
  setView,
  voiceGender = "female",
  collections,
  initialCollectionId = null,
}: Props) {
  // Deck source state: either a custom collection or curriculum dataset
  const [selectedSource, setSelectedSource] = useState<GameWordSource>(() => {
    if (initialCollectionId) {
      const col = collections.find((c) => c.id === initialCollectionId);
      if (col && col.wordIds.length >= 2) {
        return { type: "collection", collectionId: initialCollectionId };
      }
    }
    return { type: "category", grade: 3, category: "All" };
  });

  const [gameMode, setGameMode] = useState<GameMode>("pairs");
  const [stage, setStage] = useState<GameStage>("select");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);

  // Active round state
  const [roundWords, setRoundWords] = useState<VocabWord[]>([]);
  const [shuffledMeanings, setShuffledMeanings] = useState<VocabWord[]>([]);

  // Pair matching state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [mismatchPair, setMismatchPair] = useState<{
    leftId: string;
    rightId: string;
  } | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>(
    "왼쪽 영어 단어와 오른쪽 한국어 뜻의 짝을 찾아 눌러보세요!"
  );
  const [feedbackTone, setFeedbackTone] = useState<
    "neutral" | "success" | "retry"
  >("neutral");

  // 4-Choice Quiz state
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizOptions, setQuizOptions] = useState<VocabWord[]>([]);
  const [quizSelectedId, setQuizSelectedId] = useState<string | null>(null);
  const [quizAnsweredCorrect, setQuizAnsweredCorrect] = useState<boolean>(false);

  // Arcade quiz show state: timer, streak, score, bonus round
  const [timeLeft, setTimeLeft] = useState<number>(QUIZ_SECONDS);
  const [quizTimedOut, setQuizTimedOut] = useState<boolean>(false);
  const [quizMissed, setQuizMissed] = useState<boolean>(false);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [bonusActive, setBonusActive] = useState<boolean>(false);
  const [bonusWords, setBonusWords] = useState<VocabWord[]>([]);
  const [roundStarted, setRoundStarted] = useState<boolean>(false);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);

  // Mystery-cup bonus effects that carry over to the next few questions
  interface QuizEffect {
    mult: number;
    timeDelta: number;
    remaining: number;
  }
  const NO_EFFECT: QuizEffect = { mult: 1, timeDelta: 0, remaining: 0 };
  const effectRef = useRef<QuizEffect>(NO_EFFECT);
  const [activeEffect, setActiveEffect] = useState<QuizEffect>(NO_EFFECT);
  const [quizMaxTime, setQuizMaxTime] = useState<number>(QUIZ_SECONDS);

  // Local device scoreboard state
  const [scoreRecords, setScoreRecords] = useState<ScoreRecord[]>([]);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);

  // Load scoreboard on mount and whenever returning to the selection screen;
  // automatically record scores when a round reaches the summary screen.
  useEffect(() => {
    if (stage === "select") {
      setScoreRecords(loadScoreboard());
      setIsNewHighScore(false);
    } else if (stage === "summary") {
      const finalScore =
        gameMode === "quiz"
          ? score
          : gameMode === "pairs"
          ? roundWords.length * 20
          : gameMode === "maze"
          ? roundWords.length * 25
          : score;
      if (finalScore > 0) {
        const res = recordGameScore({
          gameMode,
          grade,
          score: finalScore,
          bestStreak:
            gameMode === "quiz" ? bestStreak : roundWords.length,
          wordsCount: roundWords.length,
        });
        setScoreRecords(res.records);
        setIsNewHighScore(res.isNewHighScore);
      } else {
        setScoreRecords(loadScoreboard());
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  // Resolve full pool of words for the selected source
  const sourcePool = useMemo(
    () => getWordsForGameSource(selectedSource, collections),
    [selectedSource, collections]
  );

  // Label for current deck
  const activeDeckLabel = useMemo(() => {
    if (selectedSource.type === "collection") {
      const col = collections.find((c) => c.id === selectedSource.collectionId);
      return col ? `${col.emoji} ${col.name}` : "나만의 단어장";
    }
    if (selectedSource.type === "category") {
      if (!selectedSource.category || selectedSource.category === "All") {
        return selectedSource.grade === 3
          ? "🌱 3학년 전체 필수 단어"
          : `🎒 ${selectedSource.grade}학년 전체 단어`;
      }
      const catMeta = GRADE3_CATEGORIES.find(
        (c) => c.key === selectedSource.category
      );
      return `${catMeta?.emoji || "📚"} ${selectedSource.category}`;
    }
    return "⭐ 전체 저장 단어";
  }, [selectedSource, collections]);

  const speakWord = useCallback(
    (text: string, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (!soundEnabled) return;
      speakText(text, {
        gender: voiceGender,
        rate: 0.85,
      });
    },
    [soundEnabled, voiceGender]
  );

  // Generate 4 options for a quiz question
  const buildQuizOptions = useCallback(
    (target: VocabWord, pool: VocabWord[]) => {
      const distractorsPool =
        pool.length >= 4
          ? pool.filter((w) => w.id !== target.id)
          : GRADE3_WORDS.filter((w) => w.id !== target.id);
      const distractors = shuffleArray(distractorsPool).slice(0, 3);
      return shuffleArray([target, ...distractors]);
    },
    []
  );

  // Start a new round with up to 5 words from the selected pool
  const startNewRound = useCallback(
    (overrideSource?: GameWordSource, overrideMode?: GameMode) => {
      const src = overrideSource ?? selectedSource;
      const mode = overrideMode ?? gameMode;
      const pool = getWordsForGameSource(src, collections);
      if (pool.length < 2) return;

      const count =
        mode === "pairs"
          ? Math.min(5, pool.length)
          : mode === "quiz"
          ? Math.min(QUIZ_QUESTIONS, pool.length)
          : Math.min(5, pool.length);
      const picked = shuffleArray(pool).slice(0, count);

      setRoundWords(picked);
      setShuffledMeanings(shuffleArray(picked));
      setMatchedIds(new Set());
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setMismatchPair(null);
      setFeedbackMsg(
        mode === "pairs"
          ? ui.gamePage.pairsPromptDefault
          : tGrade(
              grade,
              "영어 단어를 보고 알맞은 한국어 뜻을 골라보세요!",
              "Pick the matching Korean meaning! 알맞은 뜻을 골라보세요!",
              "Choose the correct meaning for each English word before time runs out!"
            )
      );
      setFeedbackTone("neutral");

      // Setup quiz state as well
      setQuizIndex(0);
      setQuizSelectedId(null);
      setQuizAnsweredCorrect(false);
      setQuizTimedOut(false);
      setQuizMissed(false);
      setTimeLeft(QUIZ_SECONDS);
      setQuizMaxTime(QUIZ_SECONDS);
      effectRef.current = { mult: 1, timeDelta: 0, remaining: 0 };
      setActiveEffect({ mult: 1, timeDelta: 0, remaining: 0 });
      setStreak(0);
      setBestStreak(0);
      setScore(0);
      setBonusActive(false);
      setRoundStarted(false);
      setShowHowToPlay(false);
      if (picked.length > 0) {
        setQuizOptions(buildQuizOptions(picked[0], pool));
      }

      setStage("playing");
    },
    [selectedSource, gameMode, collections, buildQuizOptions]
  );

  // Handle Pair Matching Evaluation
  const evaluatePair = useCallback(
    (leftId: string, rightId: string) => {
      if (leftId === rightId) {
        // Correct Match!
        const matchedWord = roundWords.find((w) => w.id === leftId);
        if (matchedWord) {
          speakWord(matchedWord.word || matchedWord.english);
        }
        const cheer =
          CHEER_MESSAGES[Math.floor(Math.random() * CHEER_MESSAGES.length)];
        setFeedbackMsg(cheer);
        setFeedbackTone("success");
        setSelectedLeftId(null);
        setSelectedRightId(null);

        setMatchedIds((prev) => {
          const next = new Set(prev);
          next.add(leftId);
          if (next.size === roundWords.length) {
            setTimeout(() => {
              setStage("summary");
            }, 650);
          }
          return next;
        });
      } else {
        // Gentle retry feedback
        setMismatchPair({ leftId, rightId });
        setFeedbackMsg("아하! 다시 한번 짝을 찾아볼까요? 💡");
        setFeedbackTone("retry");
        setTimeout(() => {
          setMismatchPair(null);
          setSelectedLeftId(null);
          setSelectedRightId(null);
        }, 650);
      }
    },
    [roundWords, speakWord]
  );

  const handleSelectLeft = (wordId: string) => {
    if (matchedIds.has(wordId) || mismatchPair) return;
    const wordObj = roundWords.find((w) => w.id === wordId);
    if (wordObj) speakWord(wordObj.word || wordObj.english);

    if (selectedLeftId === wordId) {
      setSelectedLeftId(null);
      return;
    }
    setSelectedLeftId(wordId);
    if (selectedRightId) {
      evaluatePair(wordId, selectedRightId);
    }
  };

  const handleSelectRight = (wordId: string) => {
    if (matchedIds.has(wordId) || mismatchPair) return;
    if (selectedRightId === wordId) {
      setSelectedRightId(null);
      return;
    }
    setSelectedRightId(wordId);
    if (selectedLeftId) {
      evaluatePair(selectedLeftId, wordId);
    }
  };

  // ── Arcade quiz helpers ──
  const goToQuestion = useCallback(
    (idx: number) => {
      setQuizIndex(idx);
      setQuizSelectedId(null);
      setQuizAnsweredCorrect(false);
      setQuizTimedOut(false);
      setQuizMissed(false);
      const eff = effectRef.current;
      const maxTime =
        eff.remaining > 0
          ? Math.max(5, QUIZ_SECONDS + eff.timeDelta)
          : QUIZ_SECONDS;
      setQuizMaxTime(maxTime);
      setTimeLeft(maxTime);
      setQuizOptions(buildQuizOptions(roundWords[idx], sourcePool));
      setFeedbackMsg("영어 단어를 보고 알맞은 한국어 뜻을 골라보세요!");
      setFeedbackTone("neutral");
    },
    [roundWords, sourcePool, buildQuizOptions]
  );

  // After a question ends: go to summary, trigger bonus round, or next question
  const advanceQuiz = useCallback(() => {
    // One more question has used up the cup-bonus effect
    if (effectRef.current.remaining > 0) {
      const nextEff = {
        ...effectRef.current,
        remaining: effectRef.current.remaining - 1,
      };
      if (nextEff.remaining <= 0) {
        nextEff.mult = 1;
        nextEff.timeDelta = 0;
      }
      effectRef.current = nextEff;
      setActiveEffect(nextEff);
    }
    const nextIdx = quizIndex + 1;
    if (nextIdx >= roundWords.length) {
      setStage("summary");
      return;
    }
    if (nextIdx % BONUS_EVERY === 0) {
      setBonusActive(true);
      return;
    }
    goToQuestion(nextIdx);
  }, [quizIndex, roundWords, goToQuestion]);

  const handleCupsDone = useCallback(
    (outcome: CupOutcome) => {
      if (outcome.points) {
        setScore((s) => Math.max(0, s + outcome.points!));
      }
      const eff: QuizEffect =
        outcome.questions && (outcome.mult || outcome.timeDelta)
          ? {
              mult: outcome.mult ?? 1,
              timeDelta: outcome.timeDelta ?? 0,
              remaining: outcome.questions,
            }
          : { mult: 1, timeDelta: 0, remaining: 0 };
      effectRef.current = eff;
      setActiveEffect(eff);
      setBonusActive(false);
      const nextIdx = quizIndex + 1;
      if (nextIdx >= roundWords.length) {
        setStage("summary");
      } else {
        goToQuestion(nextIdx);
        setFeedbackMsg(
          `${outcome.emoji} ${outcome.title} ${outcome.desc}`
        );
        setFeedbackTone(outcome.kind === "good" ? "success" : "retry");
      }
    },
    [quizIndex, roundWords.length, goToQuestion]
  );

  const quizRunning =
    stage === "playing" &&
    gameMode === "quiz" &&
    roundStarted &&
    !showHowToPlay &&
    !quizAnsweredCorrect &&
    !quizTimedOut &&
    !bonusActive;

  // Countdown timer bar
  useEffect(() => {
    if (!quizRunning) return;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, +(t - 0.1).toFixed(2)));
    }, 100);
    return () => clearInterval(id);
  }, [quizRunning, quizIndex]);

  // Time ran out
  useEffect(() => {
    if (!quizRunning || timeLeft > 0) return;
    const currentTarget = roundWords[quizIndex];
    if (!currentTarget) return;
    setQuizTimedOut(true);
    setStreak(0);
    setFeedbackMsg(
      `시간 끝! 정답은 "${currentTarget.meaning || currentTarget.korean}" ⏰`
    );
    setFeedbackTone("retry");
    speakWord(currentTarget.word || currentTarget.english);
    const t = setTimeout(advanceQuiz, 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, quizRunning]);

  // Handle 4-Choice Quiz Option Click
  const handleQuizOptionClick = (option: VocabWord) => {
    if (quizAnsweredCorrect || quizTimedOut) return;
    const currentTarget = roundWords[quizIndex];
    if (!currentTarget) return;

    setQuizSelectedId(option.id);
    if (option.id === currentTarget.id) {
      setQuizAnsweredCorrect(true);
      speakWord(currentTarget.word || currentTarget.english);

      const newStreak = quizMissed ? 1 : streak + 1;
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      const baseGain =
        (quizMissed ? 5 : 10 + Math.ceil(timeLeft)) + (newStreak >= 3 ? 5 : 0);
      const gained =
        baseGain * (effectRef.current.remaining > 0 ? effectRef.current.mult : 1);
      setScore((s) => s + gained);

      setFeedbackMsg(
        newStreak >= 2
          ? `${newStreak} in a row! 🔥 +${gained}점`
          : `정답이에요! ✨ +${gained}점`
      );
      setFeedbackTone("success");
      setTimeout(advanceQuiz, 1100);
    } else {
      setQuizMissed(true);
      setStreak(0);
      setFeedbackMsg("조금 아쉬워요! 다른 보기를 눌러볼까요? 💡");
      setFeedbackTone("retry");
    }
  };

  // ─────────────────────────────────────────────────────────────
  // STAGE 1: DECK & MODE SELECTION SCREEN
  // ─────────────────────────────────────────────────────────────
  if (stage === "select") {
    return (
      <div className="animate-bounce-in space-y-6">
        {/* Hero Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 p-6 sm:p-8 text-white shadow-lg shadow-teal-500/15 relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/15 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-normal tracking-tight">
                {ui.gamePage.bannerTitle}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50">
                {ui.gamePage.bannerSub}
              </p>
            </div>

            <button
              onClick={() => startNewRound()}
              disabled={sourcePool.length < 2}
              className="px-6 py-3.5 rounded-2xl bg-white text-teal-900 hover:bg-amber-50 disabled:opacity-50 font-black text-sm sm:text-base shadow-md flex items-center gap-2 transition-all hover:scale-102 cursor-pointer self-start md:self-center shrink-0"
            >
              <Play size={18} fill="currentColor" />
              <span>{ui.gamePage.startBtn(sourcePool.length)}</span>
            </button>
          </div>
        </div>

        {/* 1. Game Mode Selector (Pair Matching vs 4-Choice Quiz vs Maze vs Snake) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-xs space-y-4">
          <h2 className="text-base sm:text-lg font-normal text-slate-800 flex items-center gap-2">
            <span>1️⃣</span>
            <span>{ui.gamePage.step1Title}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => setGameMode("pairs")}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                gameMode === "pairs"
                  ? "bg-emerald-50/90 border-emerald-500 ring-2 ring-emerald-200"
                  : "bg-slate-50/70 border-slate-200 hover:bg-emerald-50/40"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center text-2xl shrink-0">
                🔗
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-normal text-slate-800 truncate">
                    {ui.gamePage.modes.pairsTitle}
                  </span>
                  {getBestScoreForMode(scoreRecords, "pairs") > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-[11px] whitespace-nowrap">
                      🏆 {getBestScoreForMode(scoreRecords, "pairs")}점
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ui.gamePage.modes.pairsDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setGameMode("quiz")}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                gameMode === "quiz"
                  ? "bg-indigo-50/90 border-indigo-500 ring-2 ring-indigo-200"
                  : "bg-slate-50/70 border-slate-200 hover:bg-indigo-50/40"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-indigo-500 text-white flex items-center justify-center text-2xl shrink-0">
                🎯
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-normal text-slate-800 truncate">
                    {ui.gamePage.modes.quizTitle}
                  </span>
                  {getBestScoreForMode(scoreRecords, "quiz") > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-[11px] whitespace-nowrap">
                      🏆 {getBestScoreForMode(scoreRecords, "quiz")}점
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ui.gamePage.modes.quizDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setGameMode("maze")}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                gameMode === "maze"
                  ? "bg-amber-50/90 border-amber-500 ring-2 ring-amber-200"
                  : "bg-slate-50/70 border-slate-200 hover:bg-amber-50/40"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center text-2xl shrink-0">
                🐥
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-normal text-slate-800 truncate">
                    {ui.gamePage.modes.mazeTitle}
                  </span>
                  {getBestScoreForMode(scoreRecords, "maze") > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-[11px] whitespace-nowrap">
                      🏆 {getBestScoreForMode(scoreRecords, "maze")}점
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ui.gamePage.modes.mazeDesc}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setGameMode("snake")}
              className={`p-5 rounded-2xl border-2 text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                gameMode === "snake"
                  ? "bg-lime-50/90 border-lime-500 ring-2 ring-lime-200"
                  : "bg-slate-50/70 border-slate-200 hover:bg-lime-50/40"
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-lime-500 text-white flex items-center justify-center text-2xl shrink-0">
                🐛
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm sm:text-base font-normal text-slate-800 truncate">
                    {ui.gamePage.modes.snakeTitle}
                  </span>
                  {getBestScoreForMode(scoreRecords, "snake") > 0 && (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-[11px] whitespace-nowrap">
                      🏆 {getBestScoreForMode(scoreRecords, "snake")}점
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {ui.gamePage.modes.snakeDesc}
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* 2. Deck / Collection Selector */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-normal text-slate-800 flex items-center gap-2">
              <span>2️⃣</span>
              <span>{ui.gamePage.step2Title}</span>
            </h2>
            <span className="text-xs font-black bg-emerald-50 text-emerald-900 border border-emerald-200 px-3 py-1.5 rounded-xl self-start sm:self-auto">
              {ui.gamePage.currentDeckBadge(activeDeckLabel, sourcePool.length)}
            </span>
          </div>

          {/* Section A: Saved Custom Word Collections */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                <span>📁</span> {ui.gamePage.customDecksHeading}
              </span>
              <button
                onClick={() => setView("myset")}
                className="text-xs font-bold text-amber-700 hover:text-amber-900 underline cursor-pointer"
              >
                {ui.gamePage.createDeckLink}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {collections.map((col) => {
                const isSelected =
                  selectedSource.type === "collection" &&
                  selectedSource.collectionId === col.id;
                const hasEnoughWords = col.wordIds.length >= 2;

                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      if (hasEnoughWords) {
                        setSelectedSource({
                          type: "collection",
                          collectionId: col.id,
                        });
                      } else {
                        setView("myset");
                      }
                    }}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-amber-50 border-amber-500 ring-2 ring-amber-200 shadow-xs"
                        : hasEnoughWords
                        ? "bg-white border-slate-200 hover:border-amber-300 hover:bg-amber-50/40"
                        : "bg-slate-50/70 border-dashed border-slate-200 opacity-80 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-amber-100/80 flex items-center justify-center text-xl shrink-0">
                        {col.emoji}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-slate-800 truncate">
                          {col.name}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500">
                          {hasEnoughWords
                            ? `${col.wordIds.length}단어 준비됨`
                            : `${col.wordIds.length}단어 (2개 이상 필요)`}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-lg text-[11px] font-black shrink-0 ${
                        isSelected
                          ? "bg-amber-500 text-white"
                          : hasEnoughWords
                          ? "bg-amber-100 text-amber-900"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {hasEnoughWords ? `${col.wordIds.length}` : "+추가"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section B: Full Curriculum Dataset & Categories */}
          <div className="space-y-2.5 pt-2 border-t border-amber-100">
            <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
              <span>📚</span> {ui.gamePage.curriculumDecksHeading(grade)}
            </span>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
              {/* Full Grade Dataset Card */}
              <button
                type="button"
                onClick={() =>
                  setSelectedSource({
                    type: "category",
                    grade: 3,
                    category: "All",
                  })
                }
                className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                  selectedSource.type === "category" &&
                  selectedSource.grade === 3 &&
                  selectedSource.category === "All"
                    ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-black ring-2 ring-indigo-200"
                    : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                }`}
              >
                <span className="flex items-center gap-2 truncate text-xs sm:text-sm font-bold">
                  <span>🌈</span>
                  <span className="truncate">{ui.gamePage.allGradeDeckLabel(grade)}</span>
                </span>
                <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                  {GRADE3_WORDS.length}
                </span>
              </button>

              {GRADE3_CATEGORIES.map((cat) => {
                const count = GRADE3_WORDS.filter(
                  (w) => w.category === cat.key
                ).length;
                const isSelected =
                  selectedSource.type === "category" &&
                  selectedSource.category === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() =>
                      setSelectedSource({
                        type: "category",
                        grade: 3,
                        category: cat.key,
                      })
                    }
                    className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-black ring-2 ring-indigo-200"
                        : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate text-xs sm:text-sm font-bold">
                      <span>{cat.emoji}</span>
                      <span className="truncate">{cat.key}</span>
                    </span>
                    <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Game Bottom CTA */}
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => startNewRound()}
              disabled={sourcePool.length < 2}
              className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:opacity-40 text-white font-black text-sm sm:text-base shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Play size={18} fill="white" />
              <span>
                {activeDeckLabel}로 게임 시작하기!
              </span>
            </button>
          </div>
        </div>

        {/* 3. Local Device Scoreboard (My Highest Scores & History) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-normal text-slate-800 flex items-center gap-2">
              <span>🏆</span>
              <span>
                {tGrade(
                  grade,
                  "내 기기 최고 점수 & 기록장 (자동 저장)",
                  "My Device Scoreboard · 내 기기 최고 점수 기록장",
                  "My Device Scoreboard & High Score History"
                )}
              </span>
            </h2>
            {scoreRecords.length > 0 && (
              <button
                type="button"
                onClick={() => setScoreRecords(clearScoreboardForMode())}
                className="text-xs text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={13} />
                <span>
                  {tGrade(grade, "전체 기록 초기화", "Reset Scores", "Reset All")}
                </span>
              </button>
            )}
          </div>

          {scoreRecords.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-amber-200/80 bg-amber-50/40 p-5 text-center text-xs sm:text-sm text-slate-600">
              {tGrade(
                grade,
                "아직 저장된 점수 기록이 없어요! 게임을 플레이하면 내 기기에 최고 점수와 기록이 자동으로 저장돼요 🌟",
                "No saved scores on this device yet! Play any game to start building your personal scoreboard 🌟",
                "No scores saved on this device yet! Complete any game round to record your personal high scores 🌟"
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {(
                [
                  { mode: "snake" as const, emoji: "🐛", label: "단어 뱀 게임 · Word Snake" },
                  { mode: "quiz" as const, emoji: "🎯", label: "4지선다 퀴즈 · Quiz Show" },
                  { mode: "maze" as const, emoji: "🐥", label: "미로 추격전 · Maze Chase" },
                  { mode: "pairs" as const, emoji: "🔗", label: "단어 짝맞추기 · Pair Match" },
                ]
              ).map(({ mode, emoji, label }) => {
                const topList = getTopScoresForMode(scoreRecords, mode, 3);
                const best = topList[0]?.score ?? 0;
                return (
                  <div
                    key={mode}
                    className="rounded-2xl border-2 border-amber-100 bg-amber-50/35 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-amber-100 pb-2">
                      <span className="text-xs sm:text-sm text-slate-800 flex items-center gap-1.5 truncate">
                        <span>{emoji}</span>
                        <span className="truncate">{label}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs whitespace-nowrap">
                        🏆 {best}점
                      </span>
                    </div>

                    {topList.length === 0 ? (
                      <div className="text-xs text-slate-400 py-2 text-center">
                        {tGrade(grade, "아직 기록 없음", "No record yet", "No record yet")}
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {topList.map((rec, idx) => (
                          <div
                            key={rec.id}
                            className="flex items-center justify-between gap-1.5 text-xs bg-white px-2.5 py-1.5 rounded-xl border border-amber-100"
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span>
                                {idx === 0 ? "🥇" : idx === 1 ? "🥈" : "🥉"}
                              </span>
                              <span className="text-amber-950 font-bold whitespace-nowrap">
                                ⭐ {rec.score}점
                              </span>
                              {rec.bestStreak > 0 && (
                                <span className="text-orange-700 whitespace-nowrap">
                                  🔥{rec.bestStreak}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-400 whitespace-nowrap">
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

  // ─────────────────────────────────────────────────────────────
  // STAGE 3: CONGRATULATORY SUMMARY SCREEN
  // ─────────────────────────────────────────────────────────────
  if (stage === "summary") {
    const modeTopScores = getTopScoresForMode(scoreRecords, gameMode, 3);
    const displayScore =
      gameMode === "quiz"
        ? score
        : gameMode === "pairs"
        ? roundWords.length * 20
        : gameMode === "maze"
        ? roundWords.length * 25
        : score;

    return (
      <div className="animate-bounce-in max-w-2xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl border-2 border-amber-200 p-6 sm:p-8 text-center space-y-6 shadow-sm">
          {/* Celebration Trophy Badge */}
          <div className="relative inline-block">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-400 via-yellow-400 to-orange-400 text-white flex items-center justify-center mx-auto shadow-lg shadow-amber-300/40">
              <Trophy size={46} />
            </div>
            <span className="absolute -top-2 -right-2 bg-emerald-500 text-white text-xs font-black px-2.5 py-1 rounded-lg shadow-xs">
              CLEAR! 🎉
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 px-3 py-1 rounded-lg text-xs font-black">
                <Sparkles size={13} />
                <span>{activeDeckLabel}</span>
              </div>
              {isNewHighScore && (
                <span className="inline-flex items-center gap-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white px-3 py-1 rounded-lg text-xs shadow-xs animate-bounce-in">
                  🎉 {tGrade(grade, "신기록 달성!", "NEW HIGH SCORE!", "NEW HIGH SCORE!")}
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              {ui.gamePage.summaryTitle}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              {ui.gamePage.summarySub(roundWords.length)}
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
              <span className="px-4 py-2 rounded-xl bg-amber-50 border-2 border-amber-200 text-base sm:text-lg text-amber-900">
                ⭐ {displayScore}점
              </span>
              {gameMode === "quiz" && (
                <span className="px-4 py-2 rounded-xl bg-orange-50 border-2 border-orange-200 text-base sm:text-lg text-orange-700">
                  🔥 최고 {bestStreak}연속
                </span>
              )}
              {modeTopScores[0] && (
                <span className="px-4 py-2 rounded-xl bg-yellow-50 border-2 border-yellow-300 text-base sm:text-lg text-yellow-900">
                  🏆 최고 기록 {modeTopScores[0].score}점
                </span>
              )}
            </div>

            {modeTopScores.length > 0 && (
              <div className="max-w-md mx-auto mt-3 bg-amber-50/60 border border-amber-200 rounded-2xl p-3 space-y-1.5 text-left">
                <div className="text-xs text-amber-900 px-1">
                  🏆 {tGrade(grade, "이 게임 내 기기 최고 기록 TOP 3", "Top 3 Device High Scores", "Top 3 Device High Scores")}
                </div>
                {modeTopScores.map((rec, idx) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-white border border-amber-100 text-xs sm:text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <span>
                        {idx === 0 ? "🥇 1위" : idx === 1 ? "🥈 2위" : "🥉 3위"}
                      </span>
                      <span className="text-amber-950 font-bold">
                        ⭐ {rec.score}점
                      </span>
                      <span className="text-emerald-700">
                        📚 {rec.wordsCount}단어
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {formatScoreDate(rec.dateIso)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Practiced Words Review List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
            {roundWords.map((w) => (
              <div
                key={w.id}
                onClick={() => speakWord(w.word || w.english)}
                className="p-3 rounded-2xl bg-amber-50/60 hover:bg-amber-100/70 border border-amber-200/80 flex items-center justify-between gap-3 cursor-pointer transition-colors"
                title="클릭하여 발음 듣기"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0">{w.emoji}</span>
                  <div className="min-w-0">
                    <div
                      className="text-sm sm:text-base font-bold text-slate-800 truncate font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {w.word || w.english}
                    </div>
                    <div
                      className="text-xs sm:text-sm font-bold text-amber-900/80 truncate font-korean"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {w.meaning || w.korean}
                    </div>
                  </div>
                </div>
                <span className="w-8 h-8 rounded-xl bg-white border border-amber-200 text-blue-600 flex items-center justify-center shrink-0">
                  <Volume2 size={15} />
                </span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => startNewRound()}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <RotateCcw size={16} />
              <span>{ui.gamePage.playAgainBtn}</span>
            </button>

            <button
              onClick={() => setStage("select")}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <FolderOpen size={16} />
              <span>{ui.gamePage.chooseAnotherDeckBtn}</span>
            </button>

            <button
              onClick={() => setView("dashboard")}
              className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{ui.gamePage.homeBtn}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // STAGE 2: ACTIVE GAMEPLAY (PAIRS OR 4-CHOICE QUIZ)
  // ─────────────────────────────────────────────────────────────
  const progressCount =
    gameMode === "pairs" ? matchedIds.size : quizIndex + (quizAnsweredCorrect ? 1 : 0);
  const totalCount = roundWords.length;

  return (
    <div className="animate-bounce-in max-w-5xl mx-auto space-y-3">
      {/* Game Top Bar */}
      <div className="bg-white px-4 py-2.5 rounded-2xl border border-amber-200/90 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => setStage("select")}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
        >
          <ChevronLeft size={16} />
          <span>{ui.gamePage.backToDecksBtn}</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-black text-amber-950">
            {activeDeckLabel}
          </span>

          {/* Mode Quick Switch */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => {
                setGameMode("pairs");
                startNewRound(selectedSource, "pairs");
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                gameMode === "pairs"
                  ? "bg-white text-emerald-800 shadow-2xs font-black"
                  : "text-slate-600"
              }`}
            >
              {ui.gamePage.quickTabs.pairs}
            </button>
            <button
              onClick={() => {
                setGameMode("quiz");
                startNewRound(selectedSource, "quiz");
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                gameMode === "quiz"
                  ? "bg-white text-indigo-800 shadow-2xs font-black"
                  : "text-slate-600"
              }`}
            >
              {ui.gamePage.quickTabs.quiz}
            </button>
            <button
              onClick={() => {
                setGameMode("maze");
                startNewRound(selectedSource, "maze");
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                gameMode === "maze"
                  ? "bg-white text-amber-800 shadow-2xs font-black"
                  : "text-slate-600"
              }`}
            >
              {ui.gamePage.quickTabs.maze}
            </button>
            <button
              onClick={() => {
                setGameMode("snake");
                startNewRound(selectedSource, "snake");
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                gameMode === "snake"
                  ? "bg-white text-emerald-800 shadow-2xs font-black"
                  : "text-slate-600"
              }`}
            >
              {ui.gamePage.quickTabs.snake}
            </button>
          </div>

          <button
            onClick={() => setSoundEnabled((s) => !s)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
              soundEnabled
                ? "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100"
                : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
            }`}
            title="단어 소리 켜기 / 끄기 (스스로 풀기)"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>
              {soundEnabled
                ? tGrade(grade, "소리 켜짐", "Sound On", "Sound On")
                : tGrade(grade, "소리 꺼짐", "No Sound", "No Sound")}
            </span>
          </button>

          <button
            onClick={() => startNewRound()}
            className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 cursor-pointer"
            title="단어 섞기"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Gentle Progress & Feedback Banner (Word Snake & Maze Chase have their own integrated HUD) */}
      {gameMode !== "snake" && gameMode !== "maze" && (
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div
              className={`text-xs sm:text-sm font-black px-3 py-1.5 rounded-xl border transition-all ${
                feedbackTone === "success"
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : feedbackTone === "retry"
                  ? "bg-amber-50 text-amber-900 border-amber-300"
                  : "bg-slate-50 text-slate-700 border-slate-200"
              }`}
            >
              {feedbackMsg}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-black text-emerald-700 whitespace-nowrap">
                {ui.gamePage.completedCount(progressCount, totalCount)}
              </span>
              <button
                type="button"
                onClick={() => setShowHowToPlay((v) => !v)}
                className="h-8 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap cursor-pointer"
                title="게임 방법 보기"
              >
                <HelpCircle size={14} />
                <span>{tGrade(grade, "게임 방법", "How to Play", "Help")}</span>
              </button>
            </div>
          </div>

          <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200/60">
            <div
              className="bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 h-full rounded-full transition-all duration-300"
              style={{
                width: `${totalCount > 0 ? (progressCount / totalCount) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* START / HOW TO PLAY SCREENS FOR PAIR MATCH & 4-CHOICE QUIZ (matches Maze & Snake) */}
      {(gameMode === "pairs" || gameMode === "quiz") && showHowToPlay ? (
        <div className="bg-white rounded-3xl border-2 border-amber-200/90 p-6 sm:p-8 shadow-xs max-w-2xl mx-auto space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-amber-100 pb-3">
            <h3 className="text-xl sm:text-2xl text-slate-800 flex items-center gap-2">
              <span>{gameMode === "pairs" ? "🔗" : "🎯"}</span>
              <span>
                {gameMode === "pairs"
                  ? tGrade(
                      grade,
                      "단어 짝맞추기 게임 방법",
                      "How to Play Pair Match · 게임 방법",
                      "How to Play Pair Match"
                    )
                  : tGrade(
                      grade,
                      "4지선다 퀴즈쇼 게임 방법",
                      "How to Play Quiz Show · 게임 방법",
                      "How to Play 4-Choice Quiz Show"
                    )}
              </span>
            </h3>
            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <ul className="space-y-2.5 text-sm sm:text-base text-slate-700">
            {gameMode === "pairs" ? (
              <>
                <li className="flex items-start gap-2.5 bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
                  <span>1️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "왼쪽에서 영어 단어 카드를 하나 눌러요. (🔊 발음도 함께 들려요!)",
                      "Tap an English word card on the left. (🔊 Listen to the pronunciation!)",
                      "Select an English word card on the left side to hear its pronunciation."
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                  <span>2️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "오른쪽에서 알맞은 한국어 뜻 카드를 찾아 눌러 짝을 맞춰요!",
                      "Tap the matching Korean meaning on the right to make a pair!",
                      "Tap the matching Korean meaning on the right side to connect the pair."
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-sky-50/70 p-3 rounded-xl border border-sky-100">
                  <span>3️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "틀려도 괜찮아요! 다시 생각해서 모든 짝을 맞추면 라운드 성공이에요 🎉",
                      "No worries if you miss — try again and match all pairs to clear the round! 🎉",
                      "Take your time! Match every pair to clear the round and save your score! 🎉"
                    )}
                  </span>
                </li>
              </>
            ) : (
              <>
                <li className="flex items-start gap-2.5 bg-indigo-50/70 p-3 rounded-xl border border-indigo-100">
                  <span>1️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "가운데 영어 단어와 그림을 보고 12초 안에 알맞은 한국어 뜻을 골라요!",
                      "Look at the English word & picture and pick the right meaning within 12 seconds!",
                      "Read the English word and choose the correct meaning before the 12-second timer runs out!"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                  <span>2️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "빠르게 맞히고 연속 정답(🔥)을 이어가면 보너스 점수를 더 받아요!",
                      "Answer quickly and build a 🔥 streak for extra bonus points!",
                      "Faster answers and consecutive 🔥 streaks earn extra bonus points!"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
                  <span>3️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "4문제를 풀 때마다 🎪 보너스 컵 게임이 열려요! 선물 컵 2개와 유령 컵 1개 중 행운을 잡아보세요!",
                      "Every 4 questions, play the 🎪 Bonus Cup Game! Avoid the ghost 👻 to win double points or extra time!",
                      "Every 4 questions, unlock the 🎪 Bonus Cup Game — dodge the ghost 👻 to win double points or extra time!"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-sky-50/70 p-3 rounded-xl border border-sky-100">
                  <span>4️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "위쪽 🔊 소리 켜짐/꺼짐 버튼으로 발음을 듣거나 스스로 풀 수 있어요.",
                      "Toggle 🔊 Sound On/Off at the top to practice with or without audio.",
                      "Use the 🔊 Sound toggle at the top to play with audio or test yourself silently."
                    )}
                  </span>
                </li>
              </>
            )}
          </ul>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setShowHowToPlay(false);
                if (!roundStarted) setRoundStarted(true);
              }}
              className={`modu-tactile-btn h-12 px-8 rounded-2xl bg-gradient-to-r ${
                gameMode === "pairs"
                  ? "from-emerald-500 to-teal-500"
                  : "from-indigo-500 to-violet-500"
              } text-white text-base sm:text-lg flex items-center gap-2 cursor-pointer shadow-md`}
            >
              <Play size={18} fill="white" />
              <span>
                {!roundStarted
                  ? tGrade(
                      grade,
                      "알겠어요! 게임 시작!",
                      "Got it! Start · 시작!",
                      "Got It! Start Game"
                    )
                  : tGrade(
                      grade,
                      "계속하기",
                      "Resume · 계속하기",
                      "Resume Game"
                    )}
              </span>
            </button>
          </div>
        </div>
      ) : (gameMode === "pairs" || gameMode === "quiz") && !roundStarted ? (
        <div className="bg-white rounded-3xl border-2 border-amber-200/90 p-8 sm:p-12 shadow-xs max-w-2xl mx-auto flex flex-col items-center justify-center gap-4 text-center min-h-[360px] animate-fadeIn">
          <div className="text-6xl">
            {gameMode === "pairs" ? "🔗" : "🎯"}
          </div>
          <div className="text-2xl sm:text-3xl text-slate-800">
            {gameMode === "pairs"
              ? ui.gamePage.modes.pairsTitle
              : ui.gamePage.modes.quizTitle}
          </div>
          {getBestScoreForMode(scoreRecords, gameMode) > 0 && (
            <span className="px-3.5 py-1 rounded-full bg-yellow-100 border-2 border-yellow-300 text-amber-950 text-xs sm:text-sm">
              🏆{" "}
              {tGrade(
                grade,
                "내 기기 최고 기록:",
                "Personal Best:",
                "Personal Best:"
              )}{" "}
              ⭐ {getBestScoreForMode(scoreRecords, gameMode)}점
            </span>
          )}
          <p className="text-sm sm:text-base text-slate-600 max-w-md">
            {gameMode === "pairs"
              ? tGrade(
                  grade,
                  "왼쪽 영어 단어와 오른쪽 한국어 뜻의 짝을 찾아 연결해 보세요!",
                  "Connect each English word on the left with its matching Korean meaning!",
                  "Match each English word on the left with its correct Korean meaning on the right!"
                )
              : tGrade(
                  grade,
                  "제한 시간 안에 영어 단어의 뜻을 골라요! 4문제마다 🎪 보너스 컵 게임도 나와요!",
                  "Pick the right meaning before time runs out! Unlock the 🎪 Bonus Cup Game every 4 questions!",
                  "Choose the right meaning before time runs out — plus a 🎪 Bonus Cup Game every 4 questions!"
                )}
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
            <button
              type="button"
              onClick={() => setRoundStarted(true)}
              className={`modu-tactile-btn h-12 px-8 rounded-2xl bg-gradient-to-r ${
                gameMode === "pairs"
                  ? "from-emerald-500 to-teal-500"
                  : "from-indigo-500 to-violet-500"
              } text-white text-base sm:text-lg flex items-center gap-2 cursor-pointer shadow-[0_8px_18px_-6px_rgba(30,41,59,0.35)]`}
            >
              <Play size={18} fill="white" />
              <span>
                {tGrade(grade, "시작!", "Start · 시작!", "Start Game")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowHowToPlay(true)}
              className="modu-tactile-btn h-12 px-5 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 text-base sm:text-lg flex items-center gap-2 cursor-pointer"
            >
              <HelpCircle size={18} />
              <span>
                {tGrade(
                  grade,
                  "게임 방법",
                  "How to Play · 방법",
                  "How to Play"
                )}
              </span>
            </button>
          </div>
        </div>
      ) : gameMode === "pairs" ? (
        /* MODE A: PAIR MATCHING (LEFT ENGLISH <-> RIGHT KOREAN) */
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {/* Left Column: English Words */}
          <div className="space-y-3">
            <div className="text-xs sm:text-sm font-black text-slate-600 px-1 flex items-center justify-between">
              <span>{ui.gamePage.leftColHeader}</span>
              <span className="text-[11px] font-semibold text-slate-400">
                {ui.gamePage.leftColAudioHint}
              </span>
            </div>

            {roundWords.map((w) => {
              const isMatched = matchedIds.has(w.id);
              const isSelected = selectedLeftId === w.id;
              const isMismatch = mismatchPair?.leftId === w.id;

              return (
                <div
                  key={w.id}
                  onClick={() => handleSelectLeft(w.id)}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 select-none min-h-[76px] ${
                    isMatched
                      ? "bg-emerald-50/90 border-emerald-300 text-emerald-900 opacity-75 cursor-default"
                      : isMismatch
                      ? "bg-amber-50 border-amber-400 text-amber-950 scale-[0.98]"
                      : isSelected
                      ? "bg-indigo-50 border-indigo-500 text-indigo-950 shadow-sm ring-2 ring-indigo-200 scale-[1.01] cursor-pointer"
                      : "bg-white border-amber-200/80 hover:border-indigo-300 hover:bg-indigo-50/20 text-slate-800 shadow-2xs cursor-pointer"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="text-3xl sm:text-4xl shrink-0">
                      {w.emoji}
                    </span>
                    <span
                      className="text-xl sm:text-2xl font-bold tracking-wide truncate font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {w.word || w.english}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => speakWord(w.word || w.english, e)}
                      className="w-10 h-10 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center cursor-pointer"
                      title="발음 듣기"
                    >
                      <Volume2 size={18} />
                    </button>

                    {isMatched && (
                      <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                        <Check size={18} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Korean Meanings */}
          <div className="space-y-3">
            <div className="text-xs sm:text-sm font-black text-slate-600 px-1">
              {ui.gamePage.rightColHeader}
            </div>

            {shuffledMeanings.map((w) => {
              const isMatched = matchedIds.has(w.id);
              const isSelected = selectedRightId === w.id;
              const isMismatch = mismatchPair?.rightId === w.id;

              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isMatched}
                  onClick={() => handleSelectRight(w.id)}
                  className={`w-full p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 text-left select-none min-h-[76px] ${
                    isMatched
                      ? "bg-emerald-50/90 border-emerald-300 text-emerald-900 opacity-75 cursor-default"
                      : isMismatch
                      ? "bg-amber-50 border-amber-400 text-amber-950 scale-[0.98]"
                      : isSelected
                      ? "bg-indigo-50 border-indigo-500 text-indigo-950 shadow-sm ring-2 ring-indigo-200 scale-[1.01] cursor-pointer"
                      : "bg-white border-amber-200/80 hover:border-indigo-300 hover:bg-indigo-50/20 text-slate-800 shadow-2xs cursor-pointer"
                  }`}
                >
                  <span
                    className="text-xl sm:text-2xl font-bold tracking-tight font-korean"
                    style={{ fontFamily: "'Poor Story', sans-serif" }}
                  >
                    {w.meaning || w.korean}
                  </span>

                  {isMatched ? (
                    <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check size={18} strokeWidth={3} />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-lg border-2 shrink-0 ${
                        isSelected
                          ? "border-indigo-500 bg-indigo-500"
                          : "border-slate-200 bg-slate-50"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : gameMode === "snake" ? (
        /* MODE D: WORD SNAKE */
        <WordSnakeGame
          key={roundWords.map((w) => w.id).join("-")}
          pool={sourcePool.length >= 4 ? sourcePool : GRADE3_WORDS}
          grade={grade}
          voiceGender={voiceGender}
          soundEnabled={soundEnabled}
          onToggleSound={setSoundEnabled}
          onExit={() => setStage("select")}
        />
      ) : gameMode === "maze" ? (
        /* MODE C: WORD MATCHING MAZE CHASE */
        <MazeChaseGame
          key={`${roundWords.map((w) => w.id).join("-")}`}
          words={roundWords}
          pool={sourcePool.length >= 4 ? sourcePool : GRADE3_WORDS}
          grade={grade}
          voiceGender={voiceGender}
          soundEnabled={soundEnabled}
          onToggleSound={setSoundEnabled}
          onProgress={(cleared, msg) => {
            setMatchedIds(new Set(roundWords.slice(0, cleared).map((w) => w.id)));
            setFeedbackMsg(msg);
            setFeedbackTone("success");
          }}
          onComplete={() => setStage("summary")}
        />
      ) : bonusActive ? (
        /* BONUS ROUND: MYSTERY CUPS (every 4 questions) */
        <MysteryCupsBonus
          key={`bonus-${quizIndex}`}
          grade={grade}
          onDone={handleCupsDone}
        />
      ) : (
        /* MODE B: ARCADE 4-CHOICE QUIZ SHOW */
        roundWords[quizIndex] && (
          <div className="bg-white rounded-3xl border-2 border-amber-200/90 p-6 sm:p-8 shadow-xs space-y-6 max-w-xl mx-auto">
            {/* Arcade HUD: streak + score + countdown bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  key={streak}
                  className={`px-3.5 py-1.5 rounded-xl text-sm sm:text-base border-2 animate-bounce-in ${
                    streak >= 3
                      ? "bg-orange-100 text-orange-700 border-orange-300"
                      : streak >= 2
                      ? "bg-amber-100 text-amber-800 border-amber-300"
                      : "bg-slate-50 text-slate-500 border-slate-200"
                  }`}
                >
                  {streak >= 2 ? `${streak} in a row! 🔥` : "🔥 연속 정답 도전!"}
                </span>
                <span className="px-3.5 py-1.5 rounded-xl text-sm sm:text-base bg-amber-50 text-amber-900 border-2 border-amber-200">
                  ⭐ {score}점
                </span>
                <span
                  className={`px-3.5 py-1.5 rounded-xl text-sm sm:text-base border-2 ${
                    timeLeft <= 4 && !quizAnsweredCorrect
                      ? "bg-rose-50 text-rose-700 border-rose-300"
                      : "bg-sky-50 text-sky-800 border-sky-200"
                  }`}
                >
                  ⏱ {Math.ceil(timeLeft)}초
                </span>
              </div>
              {activeEffect.remaining > 0 && (
                <div className="flex items-center justify-center gap-2 flex-wrap text-xs sm:text-sm">
                  {activeEffect.mult > 1 && (
                    <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 animate-bounce-in">
                      ✨ 점수 x{activeEffect.mult}
                    </span>
                  )}
                  {activeEffect.timeDelta !== 0 && (
                    <span
                      className={`px-3 py-1 rounded-full border animate-bounce-in ${
                        activeEffect.timeDelta > 0
                          ? "bg-sky-100 text-sky-800 border-sky-300"
                          : "bg-rose-100 text-rose-800 border-rose-300"
                      }`}
                    >
                      {activeEffect.timeDelta > 0 ? "⏳ 시간 +" : "⚡ 시간 -"}
                      {Math.abs(activeEffect.timeDelta)}초
                    </span>
                  )}
                  <span className="text-slate-500">
                    (남은 {activeEffect.remaining}문제)
                  </span>
                </div>
              )}
              <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div
                  className={`h-full rounded-full transition-all duration-100 ease-linear ${
                    timeLeft <= 4
                      ? "bg-gradient-to-r from-rose-400 to-red-400"
                      : "bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400"
                  }`}
                  style={{ width: `${(timeLeft / quizMaxTime) * 100}%` }}
                />
              </div>
            </div>

            {/* Target Word Card */}
            <div className="flex flex-col items-center text-center space-y-3 py-2">
              <div className="w-24 h-24 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center text-5xl shadow-2xs">
                {roundWords[quizIndex].emoji}
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-wide font-english"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {roundWords[quizIndex].word || roundWords[quizIndex].english}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakWord(
                      roundWords[quizIndex].word ||
                        roundWords[quizIndex].english
                    )
                  }
                  className="w-10 h-10 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center cursor-pointer"
                  title="발음 듣기"
                >
                  <Volume2 size={18} />
                </button>
              </div>
            </div>

            {/* 4 Multiple Choice Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {quizOptions.map((opt) => {
                const isTarget = opt.id === roundWords[quizIndex].id;
                const isChosen = quizSelectedId === opt.id;
                const showSuccess = (quizAnsweredCorrect || quizTimedOut) && isTarget;
                const showRetry = isChosen && !isTarget;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleQuizOptionClick(opt)}
                    className={`p-4 rounded-2xl border-2 font-black text-base sm:text-lg transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      showSuccess
                        ? "bg-emerald-500 text-white border-emerald-500 shadow-md scale-[1.02]"
                        : showRetry
                        ? "bg-amber-50 text-amber-900 border-amber-400"
                        : "bg-slate-50/70 hover:bg-indigo-50/60 text-slate-800 border-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    <span
                      className="font-korean text-lg sm:text-xl"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {opt.meaning || opt.korean}
                    </span>
                    {showSuccess && <Check size={20} strokeWidth={3} />}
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

