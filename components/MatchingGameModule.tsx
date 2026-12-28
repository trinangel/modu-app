"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { playChime } from "@/lib/soundChimes";
import {
  Gamepad2,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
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
  Maximize2,
  Minimize2,
  GripVertical,
} from "lucide-react";
import {
  Grade,
  PublisherId,
  ViewId,
  VoiceGender,
  WordCollection,
  GameWordSource,
  VocabWord,
} from "@/lib/types";
import {
  GRADE3_WORDS,
  vocabularyData,
  getCategoriesForGrade,
  getCategoryDisplay,
} from "@/lib/data";
import {
  formatPublisherLabel,
  getTextbookAllWords,
  getTextbookLessonDecks,
} from "@/lib/textbookSelection";
import { getWordsForGameSource } from "@/lib/collections";
import { speakText } from "@/lib/tts";
import SpeedMatchBonus from "./SpeedMatchBonus";
import MysteryCupsBonus, { CupOutcome } from "./MysteryCupsBonus";
import MazeChaseGame from "./MazeChaseGame";
import WordSnakeGame from "./WordSnakeGame";
import SoundPopGame from "./SoundPopGame";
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
import {
  SOUND_SETTING_EVENT,
  loadSoundEnabled,
  saveSoundEnabled,
} from "@/lib/soundSettings";

const QUIZ_SECONDS = 12;
const QUIZ_QUESTIONS = 10;
const BONUS_EVERY = 4;

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  collections: WordCollection[];
  initialCollectionId?: string | null;
  selectedPublisher?: PublisherId | "all";
  onOpenTextbookPicker?: () => void;
  studentNickname?: string | null;
}

type GameMode = "pairs" | "quiz" | "maze" | "snake" | "soundpop";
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

function resolveWordIconSrc(word: VocabWord): string | null {
  const rawIcon = word.iconKey?.trim() || "";
  if (!rawIcon) return null;
  if (rawIcon.startsWith("/")) return rawIcon;
  return `/icons/${rawIcon.endsWith(".svg") ? rawIcon : `${rawIcon}.svg`}`;
}

function WordVisual({
  word,
  emojiClassName = "text-3xl",
}: {
  word: VocabWord;
  emojiClassName?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const iconSrc = resolveWordIconSrc(word);
  const label = word.word || word.english;

  if (iconSrc && failedSrc !== iconSrc) {
    return (
      <img
        src={iconSrc}
        alt={label}
        draggable={false}
        onError={() => setFailedSrc(iconSrc)}
        className="w-full h-full object-contain pointer-events-none select-none"
      />
    );
  }

  return (
    <span className={`${emojiClassName} select-none leading-none`}>
      {word.emoji}
    </span>
  );
}

export default function MatchingGameModule({
  grade,
  setView,
  voiceGender = "female",
  collections,
  initialCollectionId = null,
  selectedPublisher = "all",
  onOpenTextbookPicker,
  studentNickname = null,
}: Props) {
  const gradeWords = useMemo(
    () => vocabularyData.filter((w) => w.grade === grade),
    [grade]
  );
  const gradeCategories = useMemo(() => getCategoriesForGrade(grade), [grade]);
  const lessonDecks = useMemo(
    () => getTextbookLessonDecks(grade, selectedPublisher),
    [grade, selectedPublisher]
  );
  const textbookAllWords = useMemo(
    () => getTextbookAllWords(grade, selectedPublisher),
    [grade, selectedPublisher]
  );

  // Deck source state: custom collection, saved-textbook lesson, or grade dataset
  const [selectedSource, setSelectedSource] = useState<GameWordSource>(() => {
    if (initialCollectionId) {
      const col = collections.find((c) => c.id === initialCollectionId);
      if (col && col.wordIds.length >= 2) {
        return { type: "collection", collectionId: initialCollectionId };
      }
    }
    if (selectedPublisher !== "all") {
      return {
        type: "lesson",
        grade,
        publisherId: selectedPublisher,
        lesson: "all",
      };
    }
    return { type: "category", grade, category: "All" };
  });

  // Keep non-collection deck synced with saved global Grade + Textbook changes
  useEffect(() => {
    setSelectedSource((prev) => {
      if (prev.type === "collection") return prev;
      if (lessonDecks.length > 0 && selectedPublisher !== "all") {
        if (
          prev.type === "lesson" &&
          prev.grade === grade &&
          prev.publisherId === selectedPublisher
        ) {
          return prev;
        }
        return {
          type: "lesson",
          grade,
          publisherId: selectedPublisher,
          lesson: "all",
        };
      }
      return { type: "category", grade, category: "All" };
    });
  }, [grade, selectedPublisher, lessonDecks.length]);

  const [gameMode, setGameMode] = useState<GameMode>("pairs");
  const [stage, setStage] = useState<GameStage>("select");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  useEffect(() => {
    setSoundEnabled(loadSoundEnabled());
    const onSoundSync = () => setSoundEnabled(loadSoundEnabled());
    window.addEventListener(SOUND_SETTING_EVENT, onSoundSync);
    return () => window.removeEventListener(SOUND_SETTING_EVENT, onSoundSync);
  }, []);

  const updateSoundEnabled = useCallback((next: boolean) => {
    setSoundEnabled(next);
    saveSoundEnabled(next);
  }, []);
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);

  // Active round state
  const [roundWords, setRoundWords] = useState<VocabWord[]>([]);
  const [shuffledMeanings, setShuffledMeanings] = useState<VocabWord[]>([]);

  // Pair matching drag-and-drop state
  type DragCard = { side: "left" | "right"; id: string };
  const [dragCard, setDragCard] = useState<DragCard | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<DragCard | null>(null);
  const dragCardRef = useRef<DragCard | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [mismatchPair, setMismatchPair] = useState<{
    leftId: string;
    rightId: string;
  } | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string>(
    "영어 카드를 한국어 뜻 위에 끌어다 놓아보세요!"
  );
  const [feedbackTone, setFeedbackTone] = useState<
    "neutral" | "success" | "retry"
  >("neutral");

  // Gentle chimes tied to answer feedback only (never idle)
  useEffect(() => {
    if (feedbackTone === "success") playChime("ding");
    else if (feedbackTone === "retry") playChime("boop");
  }, [feedbackTone, feedbackMsg]);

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
  const [isQuizFullscreen, setIsQuizFullscreen] = useState<boolean>(false);
  const quizStageRef = useRef<HTMLDivElement>(null);

  const toggleQuizFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && quizStageRef.current?.requestFullscreen) {
        await quizStageRef.current.requestFullscreen();
        setIsQuizFullscreen(true);
        return;
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsQuizFullscreen(false);
        return;
      }
    } catch {
      // Fallback to CSS viewport fullscreen
    }
    setIsQuizFullscreen((v) => !v);
  }, []);

  useEffect(() => {
    const onFs = () => setIsQuizFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    if (stage !== "playing" || gameMode !== "quiz" || bonusActive) {
      setIsQuizFullscreen(false);
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => { });
      }
    }
  }, [stage, gameMode, bonusActive]);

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
  const [isDeckPickerOpen, setIsDeckPickerOpen] = useState<boolean>(true);
  const [showTopicDecks, setShowTopicDecks] = useState<boolean>(false);
  const [showRecordsModal, setShowRecordsModal] = useState<boolean>(false);

  useEffect(() => {
    if (!showRecordsModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowRecordsModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showRecordsModal]);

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
    if (selectedSource.type === "lesson") {
      const pubLabel = formatPublisherLabel(
        selectedSource.grade,
        selectedSource.publisherId
      );
      if (selectedSource.lesson === "all") {
        return `📘 ${pubLabel} 전체 단원`;
      }
      const match = lessonDecks.find((d) => d.lesson === selectedSource.lesson);
      const lessonLabel = match
        ? `${match.chipLabel}${match.title ? ` · ${match.title}` : ""}`
        : `L${selectedSource.lesson}`;
      return `📘 ${pubLabel} ${lessonLabel}`;
    }
    if (selectedSource.type === "category") {
      if (!selectedSource.category || selectedSource.category === "All") {
        return `🎒 ${selectedSource.grade}학년 전체 단어`;
      }
      const catMeta = getCategoryDisplay(selectedSource.category);
      return `${catMeta.emoji} ${catMeta.label}`;
    }
    return "⭐ 전체 저장 단어";
  }, [selectedSource, collections, lessonDecks]);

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
      const fallbackPool = gradeWords.length >= 4 ? gradeWords : GRADE3_WORDS;
      const distractorsPool =
        pool.length >= 4
          ? pool.filter((w) => w.id !== target.id)
          : fallbackPool.filter((w) => w.id !== target.id);
      const distractors = shuffleArray(distractorsPool).slice(0, 3);
      return shuffleArray([target, ...distractors]);
    },
    [gradeWords]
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
      dragCardRef.current = null;
      setDragCard(null);
      setDragOverTarget(null);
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

  const handleSelectDeckSource = useCallback((source: GameWordSource) => {
    setSelectedSource(source);
    setIsDeckPickerOpen(false);
  }, []);

  const handleLaunchGame = useCallback(
    (mode: GameMode) => {
      setGameMode(mode);
      if (mode === "soundpop") {
        setStage("playing");
        return;
      }
      if (sourcePool.length < 2) {
        setIsDeckPickerOpen(true);
        return;
      }
      startNewRound(selectedSource, mode);
    },
    [sourcePool.length, selectedSource, startNewRound]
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
        dragCardRef.current = null;
        setDragCard(null);
        setDragOverTarget(null);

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
        }, 650);
      }
    },
    [roundWords, speakWord]
  );

  const startDrag = (side: "left" | "right", id: string) => {
    if (matchedIds.has(id) || mismatchPair) return;
    if (side === "left") {
      const wordObj = roundWords.find((w) => w.id === id);
      if (wordObj) speakWord(wordObj.word || wordObj.english);
    }
    const item: DragCard = { side, id };
    dragCardRef.current = item;
    setDragCard(item);
  };

  const endDrag = () => {
    dragCardRef.current = null;
    setDragCard(null);
    setDragOverTarget(null);
  };

  const dropOnCard = (targetSide: "left" | "right", targetId: string) => {
    const dragging = dragCardRef.current;
    endDrag();
    if (!dragging || dragging.side === targetSide) return;
    if (matchedIds.has(dragging.id) || matchedIds.has(targetId) || mismatchPair)
      return;
    const leftId = dragging.side === "left" ? dragging.id : targetId;
    const rightId = dragging.side === "right" ? dragging.id : targetId;
    evaluatePair(leftId, rightId);
  };

  const handleTouchStart = (
    e: React.TouchEvent,
    side: "left" | "right",
    id: string
  ) => {
    if ((e.target as HTMLElement).closest("button")) return;
    startDrag(side, id);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const dragging = dragCardRef.current;
    if (!dragging || e.touches.length === 0) return;
    const t = e.touches[0];
    const el = document
      .elementFromPoint(t.clientX, t.clientY)
      ?.closest<HTMLElement>("[data-drop-side]");
    const overSide = el?.dataset.dropSide as "left" | "right" | undefined;
    const overId = el?.dataset.dropId;
    if (
      overSide &&
      overId &&
      overSide !== dragging.side &&
      !matchedIds.has(overId)
    ) {
      setDragOverTarget((prev) =>
        prev?.side === overSide && prev?.id === overId
          ? prev
          : { side: overSide, id: overId }
      );
    } else if (dragOverTarget !== null) {
      setDragOverTarget(null);
    }
  };

  const handleTouchEnd = () => {
    if (dragOverTarget) {
      dropOnCard(dragOverTarget.side, dragOverTarget.id);
    } else {
      endDrag();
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
          tGrade(
            grade,
            `${outcome.emoji} ${outcome.title} ${outcome.desc}`,
            `${outcome.emoji} ${outcome.titleEn} · ${outcome.desc}`,
            `${outcome.emoji} ${outcome.titleEn} — ${outcome.descEn}`
          )
        );
        setFeedbackTone(outcome.kind === "good" ? "success" : "retry");
      }
    },
    [quizIndex, roundWords.length, goToQuestion, grade]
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
    const gameCards: {
      mode: GameMode;
      emoji: string;
      title: string;
      desc: string;
      iconBg: string;
      activeCard: string;
      idleCard: string;
    }[] = [
        {
          mode: "pairs",
          emoji: "🔗",
          title: ui.gamePage.modes.pairsTitle,
          desc: ui.gamePage.modes.pairsDesc,
          iconBg: "bg-emerald-500",
          activeCard: "bg-emerald-50/90 border-emerald-500 ring-2 ring-emerald-200",
          idleCard: "bg-slate-50/70 border-slate-200 hover:bg-emerald-50/40 hover:border-emerald-300",
        },
        {
          mode: "quiz",
          emoji: "🎯",
          title: ui.gamePage.modes.quizTitle,
          desc: ui.gamePage.modes.quizDesc,
          iconBg: "bg-indigo-500",
          activeCard: "bg-indigo-50/90 border-indigo-500 ring-2 ring-indigo-200",
          idleCard: "bg-slate-50/70 border-slate-200 hover:bg-indigo-50/40 hover:border-indigo-300",
        },
        {
          mode: "maze",
          emoji: "🐥",
          title: ui.gamePage.modes.mazeTitle,
          desc: ui.gamePage.modes.mazeDesc,
          iconBg: "bg-amber-500",
          activeCard: "bg-amber-50/90 border-amber-500 ring-2 ring-amber-200",
          idleCard: "bg-slate-50/70 border-slate-200 hover:bg-amber-50/40 hover:border-amber-300",
        },
        {
          mode: "snake",
          emoji: "🐛",
          title: ui.gamePage.modes.snakeTitle,
          desc: ui.gamePage.modes.snakeDesc,
          iconBg: "bg-lime-500",
          activeCard: "bg-lime-50/90 border-lime-500 ring-2 ring-lime-200",
          idleCard: "bg-slate-50/70 border-slate-200 hover:bg-lime-50/40 hover:border-lime-300",
        },
        {
          mode: "soundpop",
          emoji: "🫧",
          title: ui.gamePage.modes.soundpopTitle,
          desc: ui.gamePage.modes.soundpopDesc,
          iconBg: "bg-rose-500",
          activeCard: "bg-rose-50/90 border-rose-500 ring-2 ring-rose-200",
          idleCard: "bg-slate-50/70 border-slate-200 hover:bg-rose-50/40 hover:border-rose-300",
        },
      ];

    return (
      <div className="animate-bounce-in space-y-5">
        {/* Top-Right Achievement Records Link (no white backdrop) */}
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setShowRecordsModal(true)}
            className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-sm font-bold text-amber-900/85 hover:text-amber-950 hover:bg-amber-200/40 transition-colors cursor-pointer"
          >
            <Trophy size={16} className="text-amber-600 shrink-0" />
            <span>
              {tGrade(
                grade,
                "내 게임 기록 보기",
                "Game Records · 게임 기록 보기",
                "View Game Records"
              )}
            </span>
            {scoreRecords.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-300/60 text-amber-950 text-xs">
                {scoreRecords.length}
              </span>
            )}
          </button>
        </div>

        {/* 1. Collapsible Word Deck / Collection Selector (Step 1) */}
        <div
          className={`bg-white rounded-3xl border border-amber-200/80 shadow-xs transition-all ${isDeckPickerOpen ? "p-6 sm:p-8 space-y-6" : "px-6 py-4 sm:px-8"
            }`}
        >
          <button
            type="button"
            onClick={() => setIsDeckPickerOpen((v) => !v)}
            aria-expanded={isDeckPickerOpen}
            className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left cursor-pointer group"
          >
            <h2 className="text-base sm:text-lg font-normal text-slate-800 flex items-center gap-2">
              <span>1️⃣</span>
              <span>{ui.gamePage.step1Title}</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <span className="text-xs font-black bg-emerald-50 text-emerald-900 border border-emerald-200 px-3 py-1.5 rounded-xl">
                {ui.gamePage.currentDeckBadge(activeDeckLabel, sourcePool.length)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-xl bg-amber-50 group-hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors">
                <span>
                  {tGrade(
                    grade,
                    isDeckPickerOpen ? "접기" : "변경",
                    isDeckPickerOpen ? "Hide · 접기" : "Change · 변경",
                    isDeckPickerOpen ? "Hide" : "Change"
                  )}
                </span>
                {isDeckPickerOpen ? (
                  <ChevronUp size={15} />
                ) : (
                  <ChevronDown size={15} />
                )}
              </span>
            </div>
          </button>

          {isDeckPickerOpen && (
            <div className="space-y-6 pt-4 border-t border-amber-100">
              {/* Section A: Saved Custom Word Collections */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                    <span>📁</span> {ui.gamePage.customDecksHeading}
                  </span>
                  <button
                    type="button"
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
                            handleSelectDeckSource({
                              type: "collection",
                              collectionId: col.id,
                            });
                          } else {
                            setView("myset");
                          }
                        }}
                        className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${isSelected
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
                          className={`px-2 py-1 rounded-lg text-[11px] font-black shrink-0 ${isSelected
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

              {/* Section B: Saved Textbook Lessons & Topic Categories */}
              <div className="space-y-3 pt-3 border-t border-amber-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-indigo-950 flex items-center gap-1.5">
                      <span>📘</span>
                      <span>
                        {lessonDecks.length > 0
                          ? "내 교과서 단원으로 게임하기"
                          : ui.gamePage.curriculumDecksHeading(grade)}
                      </span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-[11px] font-bold">
                      {grade}학년 · {formatPublisherLabel(grade, selectedPublisher)}
                    </span>
                  </div>

                  {onOpenTextbookPicker && (
                    <button
                      type="button"
                      onClick={onOpenTextbookPicker}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800 cursor-pointer transition-colors"
                    >
                      <span>{lessonDecks.length > 0 ? "교과서 변경" : "교과서 선택"}</span>
                      <ChevronDown size={13} />
                    </button>
                  )}
                </div>

                {lessonDecks.length > 0 && selectedPublisher !== "all" ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {/* Full Textbook Deck */}
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectDeckSource({
                            type: "lesson",
                            grade,
                            publisherId: selectedPublisher,
                            lesson: "all",
                          })
                        }
                        className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${selectedSource.type === "lesson" &&
                          selectedSource.grade === grade &&
                          selectedSource.publisherId === selectedPublisher &&
                          selectedSource.lesson === "all"
                          ? "bg-sky-50 border-sky-500 text-sky-950 ring-2 ring-sky-200"
                          : "bg-white border-slate-200 text-slate-800 hover:border-sky-300"
                          }`}
                      >
                        <span className="text-sm sm:text-base font-normal break-keep">
                          전체 단원
                        </span>
                        <span className="text-xs sm:text-[13px] font-bold px-2 py-0.5 rounded-lg bg-sky-100 text-sky-800 shrink-0">
                          {textbookAllWords.length}
                        </span>
                      </button>

                      {/* Per-Lesson Decks */}
                      {lessonDecks.map((deck) => {
                        const hasEnough = deck.words.length >= 2;
                        const isSelected =
                          selectedSource.type === "lesson" &&
                          selectedSource.grade === grade &&
                          selectedSource.publisherId === selectedPublisher &&
                          selectedSource.lesson === deck.lesson;
                        return (
                          <button
                            key={deck.lesson}
                            type="button"
                            disabled={!hasEnough}
                            title={`${deck.chipLabel} · ${deck.title}`}
                            onClick={() =>
                              handleSelectDeckSource({
                                type: "lesson",
                                grade,
                                publisherId: selectedPublisher,
                                lesson: deck.lesson,
                              })
                            }
                            className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2.5 ${isSelected
                              ? "bg-sky-50 border-sky-500 text-sky-950 ring-2 ring-sky-200 cursor-pointer"
                              : hasEnough
                                ? "bg-white border-slate-200 text-slate-800 hover:border-sky-300 cursor-pointer"
                                : "bg-slate-50 border-dashed border-slate-200 text-slate-400 opacity-70 cursor-not-allowed"
                              }`}
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="text-sm sm:text-base font-normal leading-snug">
                                {deck.chipLabel}
                              </div>
                              <div className="text-xs sm:text-[13px] text-slate-600 truncate leading-snug">
                                {deck.title}
                              </div>
                            </div>
                            <span
                              className={`text-xs sm:text-[13px] font-bold px-2 py-0.5 rounded-lg shrink-0 ${isSelected
                                ? "bg-sky-500 text-white"
                                : "bg-slate-100 text-slate-700"
                                }`}
                            >
                              {deck.words.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Collapsible Topic Categories */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setShowTopicDecks((v) => !v)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-indigo-800 cursor-pointer"
                      >
                        <span>
                          {showTopicDecks ? "주제별 단어 접기" : "주제별 단어로 고르기"}
                        </span>
                        {showTopicDecks ? (
                          <ChevronUp size={13} />
                        ) : (
                          <ChevronDown size={13} />
                        )}
                      </button>

                      {showTopicDecks && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 mt-2.5">
                          {gradeCategories.map((catKey) => {
                            const cat = getCategoryDisplay(catKey);
                            const count = gradeWords.filter(
                              (w) => (w.category || w.theme) === catKey
                            ).length;
                            if (count < 2) return null;
                            const isSelected =
                              selectedSource.type === "category" &&
                              selectedSource.grade === grade &&
                              selectedSource.category === catKey;
                            return (
                              <button
                                key={catKey}
                                type="button"
                                onClick={() =>
                                  handleSelectDeckSource({
                                    type: "category",
                                    grade,
                                    category: catKey,
                                  })
                                }
                                className={`p-2.5 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${isSelected
                                  ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-black ring-2 ring-indigo-200"
                                  : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                                  }`}
                              >
                                <span className="flex items-center gap-1.5 truncate text-xs sm:text-sm font-bold">
                                  <span>{cat.emoji}</span>
                                  <span className="truncate">{cat.label}</span>
                                </span>
                                <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                                  {count}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
                    {/* Full Active Grade Dataset Card */}
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectDeckSource({
                          type: "category",
                          grade,
                          category: "All",
                        })
                      }
                      className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${selectedSource.type === "category" &&
                        selectedSource.grade === grade &&
                        selectedSource.category === "All"
                        ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-black ring-2 ring-indigo-200"
                        : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                        }`}
                    >
                      <span className="flex items-center gap-2 truncate text-xs sm:text-sm font-bold">
                        <span>🌈</span>
                        <span className="truncate">
                          {ui.gamePage.allGradeDeckLabel(grade)}
                        </span>
                      </span>
                      <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-800 shrink-0">
                        {gradeWords.length}
                      </span>
                    </button>

                    {gradeCategories.map((catKey) => {
                      const cat = getCategoryDisplay(catKey);
                      const count = gradeWords.filter(
                        (w) => (w.category || w.theme) === catKey
                      ).length;
                      if (count < 2) return null;
                      const isSelected =
                        selectedSource.type === "category" &&
                        selectedSource.grade === grade &&
                        selectedSource.category === catKey;
                      return (
                        <button
                          key={catKey}
                          type="button"
                          onClick={() =>
                            handleSelectDeckSource({
                              type: "category",
                              grade,
                              category: catKey,
                            })
                          }
                          className={`p-3 rounded-xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${isSelected
                            ? "bg-indigo-50 border-indigo-500 text-indigo-950 font-black ring-2 ring-indigo-200"
                            : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300"
                            }`}
                        >
                          <span className="flex items-center gap-1.5 truncate text-xs sm:text-sm font-bold">
                            <span>{cat.emoji}</span>
                            <span className="truncate">{cat.label}</span>
                          </span>
                          <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 2. Instant-Launch Game Mode Selector (Step 2) */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-normal text-slate-800 flex items-center gap-2">
              <span>2️⃣</span>
              <span>{ui.gamePage.step2Title}</span>
            </h2>
            <span className="text-xs font-bold text-slate-500">
              {tGrade(
                grade,
                "게임을 누르면 바로 시작해요!",
                "Tap a game to play! · 클릭하면 바로 시작",
                "Click any game to start playing!"
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {gameCards.map((card) => {
              const bestScore = getBestScoreForMode(scoreRecords, card.mode);
              return (
                <button
                  key={card.mode}
                  type="button"
                  onClick={() => handleLaunchGame(card.mode)}
                  className={`p-5 rounded-2xl border-2 text-left transition-all hover:-translate-y-0.5 hover:shadow-md active:scale-98 flex flex-col justify-between gap-3.5 cursor-pointer ${gameMode === card.mode ? card.activeCard : card.idleCard
                    }`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div
                      className={`w-12 h-12 rounded-xl ${card.iconBg} text-white flex items-center justify-center text-2xl shrink-0`}
                    >
                      {card.emoji}
                    </div>
                    {bestScore > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs whitespace-nowrap shrink-0">
                        🏆 {bestScore}점
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <div className="text-base sm:text-[17px] font-normal text-slate-900 leading-snug break-keep">
                      {card.title}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed break-keep">
                      {card.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Achievement Records Modal (Opened from top-right button) */}
        {showRecordsModal && (
          <div
            onClick={() => setShowRecordsModal(false)}
            className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[2px] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="game-records-modal-title"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl border-2 border-amber-200 max-w-5xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h2
                  id="game-records-modal-title"
                  className="text-base sm:text-xl font-normal text-slate-800 flex items-center gap-2"
                >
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

                <div className="flex items-center gap-3">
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

                  <button
                    type="button"
                    onClick={() => setShowRecordsModal(false)}
                    className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              {scoreRecords.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-amber-200/80 bg-amber-50/40 p-6 text-center text-xs sm:text-sm text-slate-600">
                  {tGrade(
                    grade,
                    "아직 저장된 점수 기록이 없어요! 게임을 플레이하면 내 기기에 최고 점수와 기록이 자동으로 저장돼요 🌟",
                    "No saved scores on this device yet! Play any game to start building your personal scoreboard 🌟",
                    "No scores saved on this device yet! Complete any game round to record your personal high scores 🌟"
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                  {(
                    [
                      { mode: "snake" as const, emoji: "🐛", label: "단어 뱀 게임 · Word Snake" },
                      { mode: "quiz" as const, emoji: "🎯", label: "4지선다 퀴즈 · Quiz Show" },
                      { mode: "maze" as const, emoji: "🐥", label: "미로 추격전 · Maze Chase" },
                      { mode: "pairs" as const, emoji: "🔗", label: "단어 짝맞추기 · Pair Match" },
                      { mode: "soundpop" as const, emoji: "🫧", label: "사운드 팝 · Sound Pop" },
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
        )}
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
                  <div className="w-9 h-9 rounded-xl bg-white/90 border border-amber-100 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    <WordVisual word={w} emojiClassName="text-xl" />
                  </div>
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
    <div className="animate-bounce-in w-full space-y-4">
      {/* Game Top Bar */}
      <div className="bg-white px-5 sm:px-6 py-3.5 rounded-3xl border-2 border-amber-200/90 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setStage("select")}
          className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm sm:text-base lg:text-lg font-bold transition-colors whitespace-nowrap cursor-pointer"
        >
          <ChevronLeft size={19} />
          <span>{ui.gamePage.backToDecksBtn}</span>
        </button>

        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="h-11 px-4 rounded-xl bg-amber-50 border-2 border-amber-200 text-sm sm:text-base lg:text-lg font-black text-amber-950 inline-flex items-center whitespace-nowrap">
            {activeDeckLabel}
          </span>

          {/* Mode Quick Switch */}
          <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-200/80 gap-1 flex-wrap">
            <button
              onClick={() => {
                setGameMode("pairs");
                startNewRound(selectedSource, "pairs");
              }}
              className={`h-10 px-3.5 sm:px-4 rounded-xl text-sm sm:text-base lg:text-lg whitespace-nowrap cursor-pointer transition-all ${gameMode === "pairs"
                ? "bg-white text-emerald-800 shadow-xs font-black"
                : "text-slate-600 font-bold hover:text-slate-900"
                }`}
            >
              {ui.gamePage.quickTabs.pairs}
            </button>
            <button
              onClick={() => {
                setGameMode("quiz");
                startNewRound(selectedSource, "quiz");
              }}
              className={`h-10 px-3.5 sm:px-4 rounded-xl text-sm sm:text-base lg:text-lg whitespace-nowrap cursor-pointer transition-all ${gameMode === "quiz"
                ? "bg-white text-indigo-800 shadow-xs font-black"
                : "text-slate-600 font-bold hover:text-slate-900"
                }`}
            >
              {ui.gamePage.quickTabs.quiz}
            </button>
            <button
              onClick={() => {
                setGameMode("maze");
                startNewRound(selectedSource, "maze");
              }}
              className={`h-10 px-3.5 sm:px-4 rounded-xl text-sm sm:text-base lg:text-lg whitespace-nowrap cursor-pointer transition-all ${gameMode === "maze"
                ? "bg-white text-amber-800 shadow-xs font-black"
                : "text-slate-600 font-bold hover:text-slate-900"
                }`}
            >
              {ui.gamePage.quickTabs.maze}
            </button>
            <button
              onClick={() => {
                setGameMode("snake");
                startNewRound(selectedSource, "snake");
              }}
              className={`h-10 px-3.5 sm:px-4 rounded-xl text-sm sm:text-base lg:text-lg whitespace-nowrap cursor-pointer transition-all ${gameMode === "snake"
                ? "bg-white text-emerald-800 shadow-xs font-black"
                : "text-slate-600 font-bold hover:text-slate-900"
                }`}
            >
              {ui.gamePage.quickTabs.snake}
            </button>
            <button
              onClick={() => {
                setGameMode("soundpop");
                setStage("playing");
              }}
              className={`h-10 px-3.5 sm:px-4 rounded-xl text-sm sm:text-base lg:text-lg whitespace-nowrap cursor-pointer transition-all ${gameMode === "soundpop"
                ? "bg-white text-rose-700 shadow-xs font-black"
                : "text-slate-600 font-bold hover:text-slate-900"
                }`}
            >
              {ui.gamePage.quickTabs.soundpop}
            </button>
          </div>

          <button
            onClick={() => updateSoundEnabled(!soundEnabled)}
            className={`h-11 px-4 rounded-xl border-2 text-sm sm:text-base lg:text-lg font-bold flex items-center gap-2 whitespace-nowrap cursor-pointer transition-colors ${soundEnabled
              ? "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100"
              : "bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200"
              }`}
            title="단어 소리 켜기 / 끄기 (스스로 풀기)"
          >
            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>
              {soundEnabled
                ? tGrade(grade, "소리 켜짐", "Sound On", "Sound On")
                : tGrade(grade, "소리 꺼짐", "No Sound", "No Sound")}
            </span>
          </button>

          <button
            onClick={() => startNewRound()}
            className="w-11 h-11 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border-2 border-amber-200 flex items-center justify-center cursor-pointer"
            title="단어 섞기"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </div>

      {/* Gentle Progress & Feedback Banner (hidden during Snake, Maze, Sound Pop & Bonus Cup Game) */}
      {gameMode !== "snake" && gameMode !== "maze" && gameMode !== "soundpop" && !bonusActive && (
        <div className="bg-white px-5 sm:px-6 py-4 rounded-3xl border-2 border-amber-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div
              className={`text-sm sm:text-base lg:text-lg font-black px-4 py-2 rounded-xl border-2 transition-all ${feedbackTone === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : feedbackTone === "retry"
                  ? "bg-amber-50 text-amber-900 border-amber-300"
                  : "bg-slate-50 text-slate-700 border-slate-200"
                }`}
            >
              {feedbackMsg}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm sm:text-base lg:text-lg font-black text-emerald-700 whitespace-nowrap">
                {ui.gamePage.completedCount(progressCount, totalCount)}
              </span>
              <button
                type="button"
                onClick={() => setShowHowToPlay((v) => !v)}
                className="h-10 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border-2 border-sky-200 text-sm sm:text-base flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                title="게임 방법 보기"
              >
                <HelpCircle size={17} />
                <span>{tGrade(grade, "게임 방법", "How to Play", "Help")}</span>
              </button>
            </div>
          </div>

          <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden border border-slate-200/60">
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
        <div className="bg-white rounded-3xl border-2 border-amber-200/90 p-6 sm:p-10 shadow-xs w-full space-y-5 animate-fadeIn">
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
                      "왼쪽 영어 단어 카드의 🔊 버튼을 누르면 발음을 들을 수 있어요!",
                      "Tap 🔊 on an English card to hear the word! (🔊 발음 듣기)",
                      "Tap the 🔊 speaker button on any English card to hear the word!"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-amber-50/70 p-3 rounded-xl border border-amber-100">
                  <span>2️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "영어 카드를 끌어서 알맞은 한국어 뜻 카드 위에 놓아요! 한국어 카드를 끌어서 영어 카드 위에 놓아도 돼요!",
                      "Drag an English card onto its Korean match — or drag a Korean card onto the English card!",
                      "Drag an English card onto its matching Korean card (or drag Korean onto English)!"
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2.5 bg-sky-50/70 p-3 rounded-xl border border-sky-100">
                  <span>3️⃣</span>
                  <span>
                    {tGrade(
                      grade,
                      "틀려도 괜찮아요! 다시 끌어서 모든 짝을 맞추면 라운드 성공이에요 🎉",
                      "No worries if you miss — drag again and match all pairs to clear the round! 🎉",
                      "Take your time! Drag and match every pair to clear the round and save your score! 🎉"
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
              className={`modu-tactile-btn h-12 px-8 rounded-2xl bg-gradient-to-r ${gameMode === "pairs"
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
        <div className="bg-white rounded-3xl border-2 border-amber-200/90 p-8 sm:p-14 shadow-xs w-full flex flex-col items-center justify-center gap-5 text-center min-h-[420px] animate-fadeIn">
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
                "영어 단어 카드를 끌어서 알맞은 한국어 뜻 카드 위에 놓아 보세요! (반대로도 가능해요)",
                "Drag an English card onto its Korean meaning — or vice versa! 카드를 끌어다 짝을 맞춰 보세요!",
                "Drag an English card onto its matching Korean meaning (or vice versa)!"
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
              className={`modu-tactile-btn h-12 px-8 rounded-2xl bg-gradient-to-r ${gameMode === "pairs"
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
        /* MODE A: DRAG & DROP PAIR MATCHING (ENGLISH <-> KOREAN) */
        <div className="grid grid-cols-2 gap-4 sm:gap-6">
          {/* Left Column: English Words */}
          <div className="space-y-3">
            <div className="text-sm sm:text-base font-black text-slate-600 px-1 flex items-center justify-between gap-2">
              <span>{ui.gamePage.leftColHeader}</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-500">
                {ui.gamePage.leftColAudioHint}
              </span>
            </div>

            {roundWords.map((w) => {
              const isMatched = matchedIds.has(w.id);
              const isMismatch = mismatchPair?.leftId === w.id;
              const isDraggingThis =
                dragCard?.side === "left" && dragCard.id === w.id;
              const isDropHover =
                dragOverTarget?.side === "left" && dragOverTarget.id === w.id;
              const canDropHere =
                !isMatched && dragCard !== null && dragCard.side === "right";

              return (
                <div
                  key={w.id}
                  data-drop-side="left"
                  data-drop-id={w.id}
                  draggable={!isMatched}
                  onDragStart={(e) => {
                    if (isMatched) return;
                    e.dataTransfer.setData("text/plain", w.id);
                    e.dataTransfer.effectAllowed = "move";
                    startDrag("left", w.id);
                  }}
                  onDragOver={(e) => {
                    const active = dragCardRef.current;
                    if (!active || active.side === "left" || isMatched) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    setDragOverTarget((prev) =>
                      prev?.side === "left" && prev?.id === w.id
                        ? prev
                        : { side: "left", id: w.id }
                    );
                  }}
                  onDragLeave={() => {
                    setDragOverTarget((prev) =>
                      prev?.side === "left" && prev?.id === w.id ? null : prev
                    );
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    dropOnCard("left", w.id);
                  }}
                  onDragEnd={endDrag}
                  onTouchStart={(e) => handleTouchStart(e, "left", w.id)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 select-none min-h-[76px] ${isMatched
                    ? "bg-emerald-50/90 border-emerald-300 text-emerald-900 opacity-75 cursor-default"
                    : isMismatch
                      ? "bg-amber-50 border-amber-400 text-amber-950 scale-[0.98]"
                      : isDropHover
                        ? "bg-indigo-50 border-indigo-500 text-indigo-950 shadow-md ring-2 ring-indigo-300 scale-[1.02]"
                        : isDraggingThis
                          ? "bg-indigo-50/70 border-indigo-400 opacity-60 scale-[0.98] cursor-grabbing touch-none"
                          : canDropHere
                            ? "bg-sky-50/40 border-dashed border-sky-400 text-slate-800"
                            : "bg-white border-amber-200/80 hover:border-indigo-300 hover:bg-indigo-50/20 text-slate-800 shadow-2xs cursor-grab touch-none"
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {!isMatched && (
                      <GripVertical
                        size={18}
                        className="text-slate-300 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-amber-50/80 border border-amber-100 flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                      <WordVisual word={w} emojiClassName="text-2xl sm:text-3xl" />
                    </div>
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
            <div className="text-sm sm:text-base font-black text-slate-600 px-1 flex items-center justify-between gap-2">
              <span>{ui.gamePage.rightColHeader}</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-500">
                {tGrade(
                  grade,
                  "여기에 놓거나 왼쪽으로 끌어요 ✋",
                  "Drop here or drag left ✋",
                  "Drop or drag to match ✋"
                )}
              </span>
            </div>

            {shuffledMeanings.map((w) => {
              const isMatched = matchedIds.has(w.id);
              const isMismatch = mismatchPair?.rightId === w.id;
              const isDraggingThis =
                dragCard?.side === "right" && dragCard.id === w.id;
              const isDropHover =
                dragOverTarget?.side === "right" && dragOverTarget.id === w.id;
              const canDropHere =
                !isMatched && dragCard !== null && dragCard.side === "left";

              return (
                <div
                  key={w.id}
                  data-drop-side="right"
                  data-drop-id={w.id}
                  draggable={!isMatched}
                  onDragStart={(e) => {
                    if (isMatched) return;
                    e.dataTransfer.setData("text/plain", w.id);
                    e.dataTransfer.effectAllowed = "move";
                    startDrag("right", w.id);
                  }}
                  onDragOver={(e) => {
                    const active = dragCardRef.current;
                    if (!active || active.side === "right" || isMatched) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    setDragOverTarget((prev) =>
                      prev?.side === "right" && prev?.id === w.id
                        ? prev
                        : { side: "right", id: w.id }
                    );
                  }}
                  onDragLeave={() => {
                    setDragOverTarget((prev) =>
                      prev?.side === "right" && prev?.id === w.id ? null : prev
                    );
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    dropOnCard("right", w.id);
                  }}
                  onDragEnd={endDrag}
                  onTouchStart={(e) => handleTouchStart(e, "right", w.id)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  className={`w-full p-4 sm:p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 text-left select-none min-h-[76px] ${isMatched
                    ? "bg-emerald-50/90 border-emerald-300 text-emerald-900 opacity-75 cursor-default"
                    : isMismatch
                      ? "bg-amber-50 border-amber-400 text-amber-950 scale-[0.98]"
                      : isDropHover
                        ? "bg-indigo-50 border-indigo-500 text-indigo-950 shadow-md ring-2 ring-indigo-300 scale-[1.02]"
                        : isDraggingThis
                          ? "bg-indigo-50/70 border-indigo-400 opacity-60 scale-[0.98] cursor-grabbing touch-none"
                          : canDropHere
                            ? "bg-sky-50/40 border-dashed border-sky-400 text-slate-800"
                            : "bg-white border-amber-200/80 hover:border-indigo-300 hover:bg-indigo-50/20 text-slate-800 shadow-2xs cursor-grab touch-none"
                    }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {!isMatched && (
                      <GripVertical
                        size={18}
                        className="text-slate-300 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className="text-xl sm:text-2xl font-bold tracking-tight font-korean"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {w.meaning || w.korean}
                    </span>
                  </div>

                  {isMatched ? (
                    <span className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check size={18} strokeWidth={3} />
                    </span>
                  ) : (
                    <span
                      className={`w-7 h-7 rounded-lg border-2 shrink-0 ${isDropHover
                        ? "border-indigo-500 bg-indigo-500"
                        : canDropHere
                          ? "border-sky-400 bg-sky-100/70 border-dashed"
                          : "border-slate-200 bg-slate-50"
                        }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : gameMode === "soundpop" ? (
        /* MODE E: SOUND POP PHONICS GAME (+ STAR CATCHER BONUS) */
        <SoundPopGame
          key={`soundpop-${grade}-${selectedPublisher}`}
          grade={grade}
          selectedPublisher={selectedPublisher}
          initialLessonNo={selectedSource.type === "lesson" ? selectedSource.lesson : "all"}
          studentNickname={studentNickname}
          soundEnabled={soundEnabled}
          onToggleSound={updateSoundEnabled}
          onOpenTextbookPicker={onOpenTextbookPicker}
          onExit={() => setStage("select")}
        />
      ) : gameMode === "snake" ? (
        /* MODE D: WORD SNAKE */
        <WordSnakeGame
          key={roundWords.map((w) => w.id).join("-")}
          pool={sourcePool.length >= 4 ? sourcePool : GRADE3_WORDS}
          grade={grade}
          voiceGender={voiceGender}
          soundEnabled={soundEnabled}
          onToggleSound={updateSoundEnabled}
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
          onToggleSound={updateSoundEnabled}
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
          <div
            ref={quizStageRef}
            className={
              isQuizFullscreen
                ? "fixed inset-0 z-50 w-screen h-screen overflow-y-auto bg-gradient-to-b from-amber-50 via-orange-50/70 to-sky-50 p-4 sm:p-8 flex items-center justify-center"
                : "w-full"
            }
          >
            <div
              className={`bg-white rounded-3xl border-2 border-amber-200/90 shadow-xs flex flex-col justify-between w-full ${isQuizFullscreen
                ? "max-w-6xl p-6 sm:p-12 space-y-8 min-h-[82vh]"
                : "p-6 sm:p-10 lg:p-12 space-y-8"
                }`}
            >
              {/* Arcade HUD: streak + score + timer + fullscreen */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <span
                    key={streak}
                    className={`px-4 py-2 rounded-2xl text-base sm:text-lg border-2 animate-bounce-in ${streak >= 3
                      ? "bg-orange-100 text-orange-700 border-orange-300"
                      : streak >= 2
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                  >
                    {streak >= 2 ? `${streak} in a row! 🔥` : "🔥 연속 정답 도전!"}
                  </span>

                  <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                    <span className="px-4 py-2 rounded-2xl text-base sm:text-lg bg-amber-50 text-amber-900 border-2 border-amber-200">
                      ⭐ {score}점
                    </span>
                    <span
                      className={`px-4 py-2 rounded-2xl text-base sm:text-lg border-2 ${timeLeft <= 4 && !quizAnsweredCorrect
                        ? "bg-rose-50 text-rose-700 border-rose-300"
                        : "bg-sky-50 text-sky-800 border-sky-200"
                        }`}
                    >
                      ⏱ {Math.ceil(timeLeft)}초
                    </span>
                    <button
                      type="button"
                      onClick={toggleQuizFullscreen}
                      className="h-10 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
                      title={isQuizFullscreen ? "전체 화면 종료" : "전체 화면으로 보기"}
                    >
                      {isQuizFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                      <span>
                        {isQuizFullscreen
                          ? tGrade(grade, "화면 축소", "Exit Full", "Exit Fullscreen")
                          : tGrade(grade, "전체 화면", "Fullscreen", "Fullscreen")}
                      </span>
                    </button>
                  </div>
                </div>
                {activeEffect.remaining > 0 && (
                  <div className="flex items-center justify-center gap-2.5 flex-wrap text-sm sm:text-base">
                    {activeEffect.mult > 1 && (
                      <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 animate-bounce-in">
                        ✨ 점수 x{activeEffect.mult}
                      </span>
                    )}
                    {activeEffect.timeDelta !== 0 && (
                      <span
                        className={`px-3.5 py-1 rounded-full border animate-bounce-in ${activeEffect.timeDelta > 0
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
                <div className="w-full h-5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-100 ease-linear ${timeLeft <= 4
                      ? "bg-gradient-to-r from-rose-400 to-red-400"
                      : "bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400"
                      }`}
                    style={{ width: `${(timeLeft / quizMaxTime) * 100}%` }}
                  />
                </div>
              </div>

              {/* Target Word Card */}
              <div className="flex flex-col items-center text-center space-y-4 py-3 sm:py-5">
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl bg-amber-50 border-2 border-amber-200 flex items-center justify-center p-4 sm:p-5 shadow-2xs overflow-hidden">
                  <WordVisual
                    word={roundWords[quizIndex]}
                    emojiClassName="text-6xl sm:text-7xl"
                  />
                </div>

                <div className="flex items-center gap-3.5">
                  <span
                    className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-800 tracking-wide font-english"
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
                    className="w-12 h-12 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-600 border-2 border-blue-200 flex items-center justify-center cursor-pointer"
                    title="발음 듣기"
                  >
                    <Volume2 size={22} />
                  </button>
                </div>
              </div>

              {/* 4 Multiple Choice Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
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
                      className={`p-5 sm:p-7 min-h-[82px] sm:min-h-[96px] rounded-2xl border-2 font-black transition-all flex items-center justify-between gap-3 cursor-pointer ${showSuccess
                        ? "bg-emerald-500 text-white border-emerald-500 shadow-md scale-[1.02]"
                        : showRetry
                          ? "bg-amber-50 text-amber-900 border-amber-400"
                          : "bg-slate-50/70 hover:bg-indigo-50/60 text-slate-800 border-slate-200 hover:border-indigo-300"
                        }`}
                    >
                      <span
                        className="font-korean text-xl sm:text-2xl lg:text-3xl"
                        style={{ fontFamily: "'Poor Story', sans-serif" }}
                      >
                        {opt.meaning || opt.korean}
                      </span>
                      {showSuccess && <Check size={24} strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}

