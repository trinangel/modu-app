"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { playChime } from "@/lib/soundChimes";
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Play,
  HelpCircle,
  Settings2,
  Maximize2,
  Minimize2,
  X,
} from "lucide-react";
import { Grade, VocabWord, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";
import { tGrade } from "@/utils/gradeLanguage";

interface Props {
  /** Words that become the rounds (target Korean word each round) */
  words: VocabWord[];
  /** Larger pool used for wrong-answer tiles */
  pool: VocabWord[];
  grade?: Grade;
  voiceGender?: VoiceGender;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  /** Called after each correct tile with number of rounds cleared */
  onProgress?: (cleared: number, message: string) => void;
  /** Called a moment after the player clears every round */
  onComplete: () => void;
}

// School hallway / classroom maze. '#' = lockers & walls, '.' = floor
const MAZE = [
  "###########",
  "#.........#",
  "#.###.###.#",
  "#.#.....#.#",
  "#...###...#",
  "#.#.....#.#",
  "#.###.###.#",
  "#.........#",
  "###########",
];
const ROWS = MAZE.length;
const COLS = MAZE[0].length;

type Pos = { r: number; c: number };
type Monster = Pos & { prev: Pos; emoji: string };
type SpeedPreset = "slow" | "normal" | "fast";
type LivesPreset = 3 | 5 | 99;

const START: Pos = { r: 4, c: 1 };
const TILE_SLOTS: Pos[] = [
  { r: 1, c: 2 },
  { r: 1, c: 8 },
  { r: 7, c: 2 },
  { r: 7, c: 8 },
];
const DIRS: [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];
const MAX_ROUNDS = 5;

const SPEED_BASE_MS: Record<SpeedPreset, number> = {
  slow: 820,
  normal: 600,
  fast: 410,
};

function initialMonsters(): Monster[] {
  return [
    { r: 1, c: 5, prev: { r: 1, c: 5 }, emoji: "🤖" },
    { r: 7, c: 5, prev: { r: 7, c: 5 }, emoji: "🧹" },
    { r: 4, c: 8, prev: { r: 4, c: 8 }, emoji: "🦀" },
  ];
}

function isOpen(r: number, c: number): boolean {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS && MAZE[r][c] !== "#";
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const dist = (a: Pos, b: Pos) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c);

export default function MazeChaseGame({
  words,
  pool,
  grade = 3,
  voiceGender = "female",
  soundEnabled = true,
  onToggleSound,
  onProgress,
  onComplete,
}: Props) {
  const rounds = useMemo(
    () => words.slice(0, Math.min(MAX_ROUNDS, words.length)),
    [words]
  );

  // Customizable intensity settings
  const [maxHearts, setMaxHearts] = useState<LivesPreset>(3);
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>("normal");
  const [tileCount, setTileCount] = useState<2 | 3 | 4>(4);
  const [obstacleLosesLife, setObstacleLosesLife] = useState<boolean>(true);
  const [localSoundEnabled, setLocalSoundEnabled] =
    useState<boolean>(soundEnabled);
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && rootRef.current?.requestFullscreen) {
        await rootRef.current.requestFullscreen();
        setIsFullscreen(true);
        return;
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
        return;
      }
    } catch {
      // Fallback to CSS viewport fullscreen
    }
    setIsFullscreen((v) => !v);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    setLocalSoundEnabled(soundEnabled);
  }, [soundEnabled]);

  const handleSetSound = (enabled: boolean) => {
    setLocalSoundEnabled(enabled);
    onToggleSound?.(enabled);
  };

  const [roundIdx, setRoundIdx] = useState(0);
  const [player, setPlayer] = useState<Pos>(START);
  const [monsters, setMonsters] = useState<Monster[]>(initialMonsters);
  const [hearts, setHearts] = useState<number>(3);
  const [status, setStatus] = useState<"ready" | "playing" | "won" | "over">(
    "ready"
  );
  const [invincible, setInvincible] = useState(false);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [message, setMessage] = useState(
    "시작 버튼을 누르고 알맞은 영어 단어 타일로 이동해요!"
  );

  const playerRef = useRef(player);
  playerRef.current = player;

  const target = rounds[roundIdx];

  // Audio-First Scaffolding: Speak the target English word at the start of each round (if sound is enabled)
  useEffect(() => {
    if (status === "playing" && target && localSoundEnabled) {
      speakText(target.word || target.english, {
        gender: voiceGender,
        rate: 0.85,
      });
    }
  }, [localSoundEnabled, roundIdx, status, target, voiceGender]);

  const tiles = useMemo(() => {
    if (!target) return [];
    const distractorCount = Math.max(1, tileCount - 1);
    const others = shuffle(pool.filter((w) => w.id !== target.id)).slice(
      0,
      distractorCount
    );
    const options = shuffle([target, ...others]);
    const slots = shuffle(TILE_SLOTS).slice(0, options.length);
    return options.map((w, i) => ({ ...slots[i], word: w }));
  }, [target, pool, tileCount]);

  const move = useCallback(
    (dr: number, dc: number) => {
      if (showHowToPlay) return;
      if (status === "ready") {
        setStatus("playing");
        setMessage("화살표로 움직여서 알맞은 영어 단어를 찾아요!");
      }
      if (status !== "playing" && status !== "ready") return;
      setPlayer((p) => {
        const nr = p.r + dr;
        const nc = p.c + dc;
        return isOpen(nr, nc) ? { r: nr, c: nc } : p;
      });
    },
    [showHowToPlay, status]
  );

  // Keyboard controls (arrows + WASD)
  useEffect(() => {
    const keyMap: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
      w: [-1, 0],
      s: [1, 0],
      a: [0, -1],
      d: [0, 1],
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = keyMap[e.key] ?? keyMap[e.key.toLowerCase()];
      if (!dir) return;
      e.preventDefault();
      move(dir[0], dir[1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  // Touching a word tile
  useEffect(() => {
    if (status !== "playing" || !target) return;
    const tile = tiles.find((t) => t.r === player.r && t.c === player.c);
    if (!tile) return;

    if (tile.word.id === target.id) {
      if (localSoundEnabled) {
        speakText(tile.word.word || tile.word.english, { gender: voiceGender });
      }
      const next = roundIdx + 1;
      onProgress?.(next, "정답이에요! 🎉");
      if (next >= rounds.length) {
        setMessage("모든 단어를 찾았어요! 🏆");
        setStatus("won");
      } else {
        setMessage("정답! 다음 단어를 찾아봐요 ✨");
        setRoundIdx(next);
        setPlayer(START);
      }
    } else {
      setWrongId(tile.word.id);
      playChime("boop");
      setMessage("앗! 다시 찾아볼까요? 💡");
      setTimeout(() => setWrongId(null), 700);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  // Finish after the win overlay has been seen
  useEffect(() => {
    if (status !== "won") return;
    const t = setTimeout(() => onComplete(), 1600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  // Moving obstacles
  useEffect(() => {
    if (status !== "playing" || showHowToPlay) return;
    const base = SPEED_BASE_MS[speedPreset];
    const speed = Math.max(300, base - roundIdx * 35);
    const id = setInterval(() => {
      setMonsters((ms) =>
        ms.map((m, i) => {
          const opts = DIRS.map(([dr, dc]) => ({
            r: m.r + dr,
            c: m.c + dc,
          })).filter((p) => isOpen(p.r, p.c));
          const forward = opts.filter(
            (p) => !(p.r === m.prev.r && p.c === m.prev.c)
          );
          const choices = forward.length ? forward : opts;
          let next: Pos;
          if (i === 0 && Math.random() < 0.35) {
            const pl = playerRef.current;
            next = [...choices].sort((a, b) => dist(a, pl) - dist(b, pl))[0];
          } else {
            next = choices[Math.floor(Math.random() * choices.length)];
          }
          return { ...m, r: next.r, c: next.c, prev: { r: m.r, c: m.c } };
        })
      );
    }, speed);
    return () => clearInterval(id);
  }, [status, roundIdx, speedPreset, showHowToPlay]);

  // Obstacle collision
  useEffect(() => {
    if (status !== "playing" || invincible || showHowToPlay) return;
    if (monsters.some((m) => m.r === player.r && m.c === player.c)) {
      setPlayer(START);
      setInvincible(true);
      setTimeout(() => setInvincible(false), 1500);

      if (obstacleLosesLife && maxHearts !== 99) {
        const left = hearts - 1;
        setHearts(left);
        setMessage("앗, 부딪혔어요! 조심해요 😵");
        if (left <= 0) setStatus("over");
      } else {
        setMessage("앗, 부딪혀서 출발점으로 돌아왔어요! (안전 모드 🛡️)");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player, monsters]);

  const start = () => {
    setShowHowToPlay(false);
    setStatus("playing");
    setMessage("화살표로 움직여서 알맞은 영어 단어를 찾아요!");
  };

  const restart = () => {
    setShowHowToPlay(false);
    setRoundIdx(0);
    setPlayer(START);
    setMonsters(initialMonsters());
    setHearts(maxHearts);
    setInvincible(false);
    setWrongId(null);
    setStatus("playing");
    setMessage("다시 도전! 알맞은 영어 단어를 찾아요!");
    onProgress?.(0, "다시 도전! 💪");
  };

  if (!target) {
    return (
      <div className="bg-white rounded-3xl border-2 border-amber-200 p-8 text-center text-lg">
        단어가 부족해요. 다른 단어장을 골라 주세요!
      </div>
    );
  }

  const dpadBtn =
    "w-12 h-12 rounded-2xl bg-white border-2 border-amber-200 hover:bg-amber-50 active:scale-95 text-amber-800 flex items-center justify-center shadow-xs cursor-pointer select-none";

  return (
    <div
      ref={rootRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 w-screen h-screen overflow-hidden bg-gradient-to-b from-amber-50 via-orange-50/70 to-sky-50 p-2 sm:p-4 flex items-center justify-center"
          : "w-full space-y-3.5 animate-bounce-in"
      }
    >
      {/* Collapsible Top Game Settings Tab (Hidden in Fullscreen) */}
      {!isFullscreen && (
        <div
          className={`bg-white rounded-2xl border-2 border-amber-200/90 shadow-2xs w-full shrink-0 transition-all ${
            isSettingsOpen ? "p-4 sm:p-5 space-y-3.5" : "px-4 py-2.5 sm:px-5"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsSettingsOpen((v) => !v)}
            aria-expanded={isSettingsOpen}
            className="w-full flex flex-wrap items-center justify-between gap-2.5 text-left cursor-pointer group"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-slate-800">
                <Settings2 size={17} className="text-amber-600 shrink-0" />
                <span>
                  {tGrade(
                    grade,
                    "게임 설정",
                    "Game Settings · 게임 설정",
                    "Game Settings"
                  )}
                </span>
              </span>

              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-800 border border-indigo-200/80 whitespace-nowrap">
                  🔊 {localSoundEnabled ? tGrade(grade, "켜기", "On", "On") : tGrade(grade, "끄기", "Off", "Off")}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200/80 whitespace-nowrap">
                  ❤️ {maxHearts === 99 ? tGrade(grade, "무제한", "무제한", "Free") : `${maxHearts}개`}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/80 whitespace-nowrap">
                  ⚡{" "}
                  {speedPreset === "slow"
                    ? tGrade(grade, "천천히", "천천히", "Slow")
                    : speedPreset === "fast"
                    ? tGrade(grade, "빠르게", "빠르게", "Fast")
                    : tGrade(grade, "보통", "보통", "Normal")}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/80 whitespace-nowrap">
                  📚 {tGrade(grade, `${tileCount}개`, `${tileCount}개`, `${tileCount}`)}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200/80 whitespace-nowrap">
                  🛡️ {obstacleLosesLife ? tGrade(grade, "목숨 -1", "목숨 -1", "-1 ❤️") : tGrade(grade, "안전 모드", "안전 모드", "Safe")}
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 group-hover:bg-amber-100 border border-amber-200 text-xs font-bold text-amber-900 shrink-0 transition-colors">
              <span>
                {tGrade(
                  grade,
                  isSettingsOpen ? "닫기" : "열기",
                  isSettingsOpen ? "Close · 닫기" : "Open · 열기",
                  isSettingsOpen ? "Close" : "Open"
                )}
              </span>
              {isSettingsOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>

          {isSettingsOpen && (
            <div className="pt-3 border-t border-amber-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
              {/* 1. Sound vs No Sound */}
              <div className="bg-indigo-50/60 border border-indigo-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-indigo-950 whitespace-nowrap">
                  🔊{" "}
                  {tGrade(
                    grade,
                    "단어 소리 읽기",
                    "Word Audio · 소리",
                    "Word Audio"
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSetSound(true)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                      localSoundEnabled
                        ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                        : "bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100/60"
                    }`}
                  >
                    <Volume2 size={14} className="shrink-0" />
                    <span>{tGrade(grade, "켜기", "On", "On")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetSound(false)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                      !localSoundEnabled
                        ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                        : "bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100/60"
                    }`}
                  >
                    <VolumeX size={14} className="shrink-0" />
                    <span>{tGrade(grade, "끄기", "Off", "Off")}</span>
                  </button>
                </div>
              </div>

              {/* 2. Lives */}
              <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-rose-950 whitespace-nowrap">
                  ❤️ {tGrade(grade, "목숨 개수", "Lives · 목숨", "Lives")}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([3, 5, 99] as LivesPreset[]).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => {
                        setMaxHearts(lv);
                        setHearts(lv);
                      }}
                      className={`h-9 px-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                        maxHearts === lv
                          ? "bg-rose-500 text-white border-rose-600 shadow-2xs"
                          : "bg-white text-slate-700 border-rose-200 hover:bg-rose-100/60"
                      }`}
                    >
                      {lv === 99
                        ? tGrade(grade, "무제한", "무제한", "Free")
                        : `${lv}개`}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Obstacle Speed */}
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-amber-950 whitespace-nowrap">
                  ⚡ {tGrade(grade, "장애물 속도", "Speed · 속도", "Obstacle Speed")}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "slow", ko: "천천히", en: "Slow" },
                      { id: "normal", ko: "보통", en: "Normal" },
                      { id: "fast", ko: "빠르게", en: "Fast" },
                    ] as { id: SpeedPreset; ko: string; en: string }[]
                  ).map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSpeedPreset(sp.id)}
                      className={`h-9 px-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                        speedPreset === sp.id
                          ? "bg-amber-500 text-white border-amber-600 shadow-2xs"
                          : "bg-white text-slate-700 border-amber-200 hover:bg-amber-100/60"
                      }`}
                    >
                      {tGrade(grade, sp.ko, sp.ko, sp.en)}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Words on Screen */}
              <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-emerald-950 whitespace-nowrap">
                  📚{" "}
                  {tGrade(
                    grade,
                    "화면 단어 개수",
                    "Words · 단어 수",
                    "Word Choices"
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([2, 3, 4] as (2 | 3 | 4)[]).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setTileCount(cnt)}
                      className={`h-9 px-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                        tileCount === cnt
                          ? "bg-emerald-600 text-white border-emerald-700 shadow-2xs"
                          : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-100/60"
                      }`}
                    >
                      {tGrade(grade, `${cnt}개`, `${cnt}개`, `${cnt}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Obstacle Collision Rule */}
              <div className="bg-sky-50/60 border border-sky-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-sky-950 whitespace-nowrap">
                  🛡️{" "}
                  {tGrade(
                    grade,
                    "장애물에 닿으면?",
                    "Obstacle Rule · 충돌",
                    "Obstacle Touch"
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setObstacleLosesLife(false)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      !obstacleLosesLife
                        ? "bg-sky-600 text-white border-sky-700 shadow-2xs"
                        : "bg-white text-slate-700 border-sky-200 hover:bg-sky-100/60"
                    }`}
                  >
                    {tGrade(grade, "안전 모드", "안전 모드", "Safe")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setObstacleLosesLife(true)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      obstacleLosesLife
                        ? "bg-sky-600 text-white border-sky-700 shadow-2xs"
                        : "bg-white text-slate-700 border-sky-200 hover:bg-sky-100/60"
                    }`}
                  >
                    {tGrade(grade, "목숨 -1", "목숨 -1", "-1 ❤️")}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Unified Game Cabinet: Attached Target Word Header + Maze + Side D-Pad */}
      <div
        className={`bg-white border-3 border-amber-200 rounded-3xl shadow-sm overflow-hidden w-full shrink-0 ${
          isFullscreen ? "max-w-[1440px] max-h-full mx-auto flex flex-col justify-between" : ""
        }`}
      >
        {/* Compact Attached Top HUD: Target Meaning + Audio + Round + Hearts in One Row */}
        <div className="bg-gradient-to-r from-emerald-50 via-white to-sky-50 border-b-2 border-emerald-200 px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Target Korean Word + Listen Button */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-white text-xs sm:text-sm whitespace-nowrap">
              {tGrade(
                grade,
                `🎯 목표 뜻 (${roundIdx + 1}/${rounds.length})`,
                `🎯 Target (${roundIdx + 1}/${rounds.length})`,
                `🎯 Target (${roundIdx + 1}/${rounds.length})`
              )}
            </span>
            <span className="text-2xl sm:text-3xl">{target.emoji}</span>
            <span
              className="text-3xl sm:text-4xl font-bold text-slate-900 font-korean leading-none"
              style={{ fontFamily: "'Poor Story', sans-serif" }}
            >
              {target.meaning || target.korean}
            </span>
            {localSoundEnabled ? (
              <button
                type="button"
                onClick={() =>
                  speakText(target.word || target.english, {
                    gender: voiceGender,
                    rate: 0.85,
                  })
                }
                className="modu-tactile-btn h-9 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer shadow-2xs"
              >
                <Volume2 size={16} />
                <span>
                  {tGrade(grade, "발음 듣기", "Listen · 듣기", "Listen")}
                </span>
              </button>
            ) : (
              <span className="h-9 px-3 rounded-xl bg-slate-100 text-slate-500 border border-slate-200 text-xs sm:text-sm inline-flex items-center gap-1">
                <VolumeX size={15} />
                <span>
                  {tGrade(grade, "소리 꺼짐 (스스로 풀기)", "No Sound", "Muted")}
                </span>
              </span>
            )}
          </div>

          {/* Center: Live Feedback Message */}
          <span className="text-xs sm:text-sm text-slate-600 hidden md:inline truncate max-w-xs">
            {message}
          </span>

          {/* Right: Hearts + How to Play */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5 text-lg" aria-label="목숨">
              {maxHearts === 99 ? (
                <span className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs sm:text-sm">
                  ❤️ 무제한 ∞
                </span>
              ) : (
                Array.from({ length: maxHearts }).map((_, i) => (
                  <span
                    key={i}
                    className={i < hearts ? "" : "grayscale opacity-35"}
                  >
                    ❤️
                  </span>
                ))
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowHowToPlay((v) => !v)}
              className="h-9 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <HelpCircle size={15} />
              <span>{tGrade(grade, "게임 방법", "How to Play", "Help")}</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
              title={isFullscreen ? "전체 화면 종료" : "전체 화면으로 게임하기"}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              <span>
                {isFullscreen
                  ? tGrade(grade, "화면 축소", "Exit Full", "Exit Full")
                  : tGrade(grade, "전체 화면", "Fullscreen", "Fullscreen")}
              </span>
            </button>
          </div>
        </div>

        {/* Main Play Area: Maze + Side D-Pad on Desktop */}
        <div
          className={`p-3 sm:p-4 flex flex-col lg:flex-row items-center justify-center gap-4 bg-amber-50/25 ${
            isFullscreen ? "flex-1 min-h-0" : ""
          }`}
        >
          {/* Maze */}
          <div
            className={`relative w-full lg:w-auto lg:flex-1 min-w-0 ${
              isFullscreen ? "" : "max-w-[700px]"
            }`}
            style={
              isFullscreen
                ? {
                    maxWidth: `min(960px, calc((100dvh - 118px) * ${COLS} / ${ROWS}))`,
                  }
                : undefined
            }
          >
            <div
              className="grid gap-1 w-full p-2.5 sm:p-3 rounded-2xl bg-white border-2 border-amber-200 shadow-xs"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
            >
              {MAZE.flatMap((row, r) =>
                row.split("").map((ch, c) => {
                  const key = `${r}-${c}`;
                  if (ch === "#") {
                    return (
                      <div
                        key={key}
                        className="aspect-square rounded-lg bg-indigo-200/80 border border-indigo-300/70"
                      />
                    );
                  }
                  const tile = tiles.find((t) => t.r === r && t.c === c);
                  const monster = monsters.find((m) => m.r === r && m.c === c);
                  const isPlayer = player.r === r && player.c === c;
                  return (
                    <div
                      key={key}
                      className="aspect-square rounded-lg bg-amber-50/80 border border-amber-100 relative flex items-center justify-center"
                    >
                      {tile && (
                        <div
                          className={`absolute inset-0.5 rounded-lg border-2 flex items-center justify-center text-center leading-tight px-0.5 transition-all font-english text-[11px] sm:text-sm ${
                            wrongId === tile.word.id
                              ? "bg-rose-100 border-rose-400 scale-95"
                              : "bg-white border-emerald-300 shadow-xs"
                          }`}
                          style={{ fontFamily: "'Fredoka', sans-serif" }}
                        >
                          <span className="break-all">
                            {tile.word.word || tile.word.english}
                          </span>
                        </div>
                      )}
                      {status === "playing" && !showHowToPlay && monster && (
                        <span className="absolute text-xl sm:text-2xl z-10 drop-shadow">
                          {monster.emoji}
                        </span>
                      )}
                      {status === "playing" && !showHowToPlay && isPlayer && (
                        <span
                          className={`absolute text-xl sm:text-2xl z-20 drop-shadow ${
                            invincible ? "animate-pulse" : ""
                          }`}
                        >
                          🐥
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* HOW TO PLAY OVERLAY */}
            {showHowToPlay && (
              <div className="absolute inset-0 z-40 rounded-2xl bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-5 sm:p-6 animate-fadeIn">
                <div className="w-full max-w-md space-y-3 text-left">
                  <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                    <h3 className="text-xl sm:text-2xl text-amber-950 flex items-center gap-2">
                      <span>🐥</span>
                      <span>
                        {tGrade(
                          grade,
                          "미로 추격전 게임 방법",
                          "How to Play · 게임 방법",
                          "How to Play Maze Chase"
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

                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
                    <li className="flex items-start gap-2 bg-emerald-50/70 p-2.5 rounded-xl border border-emerald-100">
                      <span>1️⃣</span>
                      <span>
                        위쪽 배너의 🎯 목표 한국어 뜻을 보고 🔊 발음 듣기를 눌러 소리를 확인해요.
                      </span>
                    </li>
                    <li className="flex items-start gap-2 bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
                      <span>2️⃣</span>
                      <span>
                        키보드 방향키(↑ ↓ ← →), WASD, 또는 화면 화살표 버튼으로 병아리(🐥)를 움직여요.
                      </span>
                    </li>
                    <li className="flex items-start gap-2 bg-sky-50/70 p-2.5 rounded-xl border border-sky-100">
                      <span>3️⃣</span>
                      <span>
                        움직이는 장애물(🤖 🧹 🦀)을 피해 정답 영어 단어 타일에 도착하면 라운드 클리어!
                      </span>
                    </li>
                    <li className="flex items-start gap-2 bg-rose-50/70 p-2.5 rounded-xl border border-rose-100">
                      <span>4️⃣</span>
                      <span>
                        화면 위쪽 ⚙️ 설정 탭에서 목숨 개수, 장애물 속도, 단어 수를 마음대로 조절할 수 있어요!
                      </span>
                    </li>
                  </ul>

                  <div className="pt-1 flex justify-center">
                    <button
                      type="button"
                      onClick={
                        status === "ready"
                          ? start
                          : () => setShowHowToPlay(false)
                      }
                      className="h-11 px-7 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-base flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Play size={17} fill="white" />
                      <span>
                        {status === "ready"
                          ? "알겠어요! 게임 시작!"
                          : "계속하기"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* READY OVERLAY */}
            {status === "ready" && !showHowToPlay && (
              <div className="absolute inset-0 z-30 rounded-2xl bg-white/92 backdrop-blur-sm flex flex-col items-center justify-center gap-3.5 text-center p-6 animate-fadeIn">
                <div className="text-5xl">🐥</div>
                <div className="text-2xl sm:text-3xl text-slate-800">
                  {tGrade(
                    grade,
                    "학교 복도 미로 추격전",
                    "Maze Chase · 미로 추격전",
                    "Word Maze Chase"
                  )}
                </div>
                <p className="text-sm sm:text-base text-slate-600 max-w-md">
                  {tGrade(
                    grade,
                    "움직이는 장애물을 피해 위쪽 뜻에 맞는 영어 단어 타일을 찾아가세요!",
                    "Dodge obstacles & reach the matching English word tile!",
                    "Navigate the hallway maze and reach the matching English word tile!"
                  )}
                </p>
                <div className="flex items-center justify-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={start}
                    className="modu-tactile-btn h-11 px-7 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-base sm:text-lg flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <Play size={18} fill="white" />
                    <span>
                      {tGrade(grade, "시작!", "Start · 시작!", "Start Game")}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowHowToPlay(true)}
                    className="modu-tactile-btn h-11 px-5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border-2 border-amber-300 text-base sm:text-lg flex items-center gap-2 cursor-pointer"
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
            )}

            {/* WON / OVER OVERLAY */}
            {(status === "won" || status === "over") && !showHowToPlay && (
              <div className="absolute inset-0 z-30 rounded-2xl bg-white/92 backdrop-blur-sm flex flex-col items-center justify-center gap-3 text-center p-6 animate-fadeIn">
                <div className="text-5xl">
                  {status === "won" ? "🏆" : "😅"}
                </div>
                <div className="text-2xl sm:text-3xl text-slate-800">
                  {status === "won"
                    ? "미로 탈출 성공!"
                    : "아쉬워요! 다시 해볼까요?"}
                </div>
                {status === "over" && (
                  <button
                    type="button"
                    onClick={restart}
                    className="h-11 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-base sm:text-lg flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <RotateCcw size={18} />
                    <span>다시 도전</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Side D-pad for tablets & touch screens */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <button
              type="button"
              className={dpadBtn}
              onClick={() => move(-1, 0)}
              aria-label="위"
            >
              <ChevronUp size={24} />
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                className={dpadBtn}
                onClick={() => move(0, -1)}
                aria-label="왼쪽"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                className={dpadBtn}
                onClick={() => move(1, 0)}
                aria-label="아래"
              >
                <ChevronDown size={24} />
              </button>
              <button
                type="button"
                className={dpadBtn}
                onClick={() => move(0, 1)}
                aria-label="오른쪽"
              >
                <ChevronRight size={24} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1 text-center">
              방향키 / WASD
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
