"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Play,
  FolderOpen,
  Volume2,
  VolumeX,
  HelpCircle,
  Settings2,
  Maximize2,
  Minimize2,
  Trophy,
  Trash2,
  X,
} from "lucide-react";
import { Grade, VocabWord, VoiceGender } from "@/lib/types";
import { speakText } from "@/lib/tts";
import { tGrade } from "@/utils/gradeLanguage";
import {
  ScoreRecord,
  loadScoreboard,
  recordGameScore,
  getTopScoresForMode,
  getBestScoreForMode,
  clearScoreboardForMode,
  formatScoreDate,
} from "@/lib/scoreboard";

interface Props {
  /** Vocabulary pool (targets and wrong-answer tiles are drawn from here) */
  pool: VocabWord[];
  grade?: Grade;
  voiceGender?: VoiceGender;
  soundEnabled?: boolean;
  onToggleSound?: (enabled: boolean) => void;
  /** Go back to the deck selection screen */
  onExit?: () => void;
}

type Pos = { r: number; c: number };
type Tile = Pos & { word: VocabWord; span: number; rowSpan: number };
type Status = "ready" | "countdown" | "playing" | "crashed" | "over";
type SpeedPreset = "slow" | "normal" | "fast";
type LivesPreset = 3 | 5 | 99; // 99 = Unlimited (∞)

interface SnakeSettings {
  maxHearts: LivesPreset;
  speedPreset: SpeedPreset;
  tileCount: 2 | 4 | 6;
  wallLosesLife: boolean;
  soundEnabled: boolean;
}

interface GameState {
  snake: Pos[]; // head first
  dir: Pos;
  queue: Pos[];
  grow: number;
  tiles: Tile[];
  target: VocabWord;
  hearts: number;
  score: number;
  streak: number;
  best: number;
  eaten: number;
  status: Status;
  countdown: number | null;
  message: string;
  flash: { id: string; kind: "good" | "bad" } | null;
  popup: { r: number; c: number; text: string; key: number } | null;
}

const COLS = 22;
const ROWS = 14;

const SPEED_BASE_MS: Record<SpeedPreset, number> = {
  slow: 280,
  normal: 210,
  fast: 145,
};

const RIGHT: Pos = { r: 0, c: 1 };

// Grade pastel themes (3rd Soft Red/Coral · 4th Soft Yellow · 5th Soft Green · 6th Soft Blue)
interface SnakeTheme {
  frame: string;
  headerBg: string;
  targetBadge: string;
  playBg: string;
  arenaBorder: string;
  checkerA: string;
  checkerB: string;
  pillBorder: string;
  pillText: string;
  pillGood: string;
  primaryBtn: string;
  accentText: string;
}

const SNAKE_THEMES: Record<Grade, SnakeTheme> = {
  3: {
    frame: "border-rose-200",
    headerBg: "from-rose-50 via-white to-orange-50 border-rose-200",
    targetBadge: "bg-rose-400",
    playBg: "bg-rose-50/40",
    arenaBorder: "border-rose-200",
    checkerA: "#fff7f7",
    checkerB: "#ffeceb",
    pillBorder: "border-rose-300",
    pillText: "text-rose-950",
    pillGood: "bg-rose-100 border-rose-400",
    primaryBtn: "from-rose-400 to-orange-400",
    accentText: "text-rose-900",
  },
  4: {
    frame: "border-amber-200",
    headerBg: "from-amber-50 via-white to-yellow-50 border-amber-200",
    targetBadge: "bg-amber-500",
    playBg: "bg-amber-50/40",
    arenaBorder: "border-amber-200",
    checkerA: "#fffdf2",
    checkerB: "#fff6cf",
    pillBorder: "border-amber-300",
    pillText: "text-amber-950",
    pillGood: "bg-amber-100 border-amber-400",
    primaryBtn: "from-amber-400 to-yellow-400",
    accentText: "text-amber-900",
  },
  5: {
    frame: "border-emerald-200",
    headerBg: "from-emerald-50 via-white to-lime-50 border-emerald-200",
    targetBadge: "bg-emerald-500",
    playBg: "bg-emerald-50/40",
    arenaBorder: "border-emerald-200",
    checkerA: "#f4fdf8",
    checkerB: "#e1f7ea",
    pillBorder: "border-emerald-300",
    pillText: "text-emerald-950",
    pillGood: "bg-emerald-100 border-emerald-400",
    primaryBtn: "from-emerald-500 to-teal-500",
    accentText: "text-emerald-900",
  },
  6: {
    frame: "border-sky-200",
    headerBg: "from-sky-50 via-white to-indigo-50 border-sky-200",
    targetBadge: "bg-sky-500",
    playBg: "bg-sky-50/40",
    arenaBorder: "border-sky-200",
    checkerA: "#f5faff",
    checkerB: "#e3f1fd",
    pillBorder: "border-sky-300",
    pillText: "text-sky-950",
    pillGood: "bg-sky-100 border-sky-400",
    primaryBtn: "from-sky-500 to-indigo-500",
    accentText: "text-sky-900",
  },
};
const KEY_DIRS: Record<string, Pos> = {
  ArrowUp: { r: -1, c: 0 },
  ArrowDown: { r: 1, c: 0 },
  ArrowLeft: { r: 0, c: -1 },
  ArrowRight: { r: 0, c: 1 },
  w: { r: -1, c: 0 },
  s: { r: 1, c: 0 },
  a: { r: 0, c: -1 },
  d: { r: 0, c: 1 },
};

const same = (a: Pos, b: Pos) => a.r === b.r && a.c === b.c;
const isOpposite = (a: Pos, b: Pos) => a.r === -b.r && a.c === -b.c;

function buildSnakeOfLength(length: number): Pos[] {
  const targetLen = Math.max(2, length);
  const headR = Math.floor(ROWS / 2); // row 7 on a 14-row grid
  const maxC = 9; // leaves cols 10..21 open ahead when moving RIGHT
  const minC = 2;
  const segs: Pos[] = [];

  for (let rowOffset = 0; rowOffset <= headR - 1 && segs.length < targetLen; rowOffset++) {
    const r = headR - rowOffset;
    const goLeft = rowOffset % 2 === 0;
    if (goLeft) {
      for (let c = maxC; c >= minC && segs.length < targetLen; c--) {
        segs.push({ r, c });
      }
    } else {
      for (let c = minC; c <= maxC && segs.length < targetLen; c++) {
        segs.push({ r, c });
      }
    }
  }
  // Extra fallback down below headR if a snake ever exceeds 56 segments
  for (let r = headR + 1; r < ROWS - 1 && segs.length < targetLen; r++) {
    const rowOffset = r - headR;
    if (rowOffset % 2 === 1) {
      for (let c = minC; c <= maxC && segs.length < targetLen; c++) {
        segs.push({ r, c });
      }
    } else {
      for (let c = maxC; c >= minC && segs.length < targetLen; c--) {
        segs.push({ r, c });
      }
    }
  }
  return segs;
}

function startSnake(): Pos[] {
  return buildSnakeOfLength(3);
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickTarget(pool: VocabWord[], prevId?: string): VocabWord {
  const options = pool.filter((w) => w.id !== prevId);
  const list = options.length ? options : pool;
  return list[Math.floor(Math.random() * list.length)];
}

// ── Word pill sizing ──
// Pills are sized in "cqw" (1% of the arena width) so text always scales with the board.
// Every word uses the exact same `UNIFORM_FONT_CQW` so longer words get wider pills,
// and space-separated phrases stack vertically into a thicker 2-row pill (`rowSpan = 2`).
const CELL_CQW = 100 / COLS;
const UNIFORM_FONT_CQW = 2.05;

function splitPhraseLines(text: string): string[] {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return [text.trim()];
  if (parts.length === 2) return parts;

  // Balance 3+ word phrases cleanly into 2 stacked lines
  let bestSplit = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < parts.length; i++) {
    const a = parts.slice(0, i).join(" ");
    const b = parts.slice(i).join(" ");
    const diff = Math.abs(a.length - b.length);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestSplit = i;
    }
  }
  return [
    parts.slice(0, bestSplit).join(" "),
    parts.slice(bestSplit).join(" "),
  ];
}

function estimateTextWidthCqw(line: string, fontCqw: number): number {
  let units = 0;
  for (const ch of line) {
    if ("mwMW@".includes(ch)) units += 0.92;
    else if (ch >= "A" && ch <= "Z") units += 0.72;
    else if ("iltfjr1!|".includes(ch)) units += 0.42;
    else if (ch === " ") units += 0.32;
    else units += 0.6;
  }
  return units * fontCqw;
}

function pillMetrics(text: string) {
  const lines = splitPhraseLines(text);
  const rowSpan = lines.length > 1 ? 2 : 1;
  const fontCqw = UNIFORM_FONT_CQW;
  const maxLineCqw = Math.max(
    ...lines.map((line) => estimateTextWidthCqw(line, fontCqw))
  );
  const padCqw = 4.2; // pill horizontal padding + borders + wrapper gap
  const widthCqw = maxLineCqw + padCqw;
  const span = Math.min(8, Math.max(2, Math.ceil(widthCqw / CELL_CQW)));
  return { fontCqw, span, rowSpan, lines };
}

const tileCoversCell = (t: Tile, p: Pos) =>
  p.r >= t.r &&
  p.r < t.r + t.rowSpan &&
  p.c >= t.c &&
  p.c < t.c + t.span;

// Two pills may not touch: enforce horizontal & optional vertical cell gaps
function tilesOverlap(
  a: { r: number; c: number; span: number; rowSpan: number },
  b: Tile,
  rowGap = 0,
  colGap = 1
) {
  const rowOverlap =
    a.r < b.r + b.rowSpan + rowGap && b.r < a.r + a.rowSpan + rowGap;
  if (!rowOverlap) return false;
  return a.c < b.c + b.span + colGap && b.c < a.c + a.span + colGap;
}

function freeSpot(
  snake: Pos[],
  taken: Tile[],
  span: number,
  rowSpan: number
): { r: number; c: number } | null {
  const head = snake[0];
  const maxR = ROWS - rowSpan;
  const maxC = COLS - span;

  // Pass 1: spacious placement keeping adjacent rows & head clearance open
  for (let i = 0; i < 500; i++) {
    const r = Math.floor(Math.random() * (maxR + 1));
    const c = Math.floor(Math.random() * (maxC + 1));
    const cand = { r, c, span, rowSpan };
    const cells: Pos[] = [];
    for (let dr = 0; dr < rowSpan; dr++) {
      for (let dc = 0; dc < span; dc++) {
        cells.push({ r: r + dr, c: c + dc });
      }
    }
    if (cells.some((cell) => snake.some((s) => same(s, cell)))) continue;
    if (
      cells.some(
        (cell) => Math.abs(cell.r - head.r) + Math.abs(cell.c - head.c) < 3
      )
    )
      continue;
    if (taken.some((t) => tilesOverlap(cand, t, 1, 1))) continue;
    return { r, c };
  }
  // Pass 2 fallback if snake is very long: allow closer rows while still avoiding overlap
  for (let i = 0; i < 400; i++) {
    const r = Math.floor(Math.random() * (maxR + 1));
    const c = Math.floor(Math.random() * (maxC + 1));
    const cand = { r, c, span, rowSpan };
    const cells: Pos[] = [];
    for (let dr = 0; dr < rowSpan; dr++) {
      for (let dc = 0; dc < span; dc++) {
        cells.push({ r: r + dr, c: c + dc });
      }
    }
    if (cells.some((cell) => snake.some((s) => same(s, cell)))) continue;
    if (
      cells.some(
        (cell) => Math.abs(cell.r - head.r) + Math.abs(cell.c - head.c) < 2
      )
    )
      continue;
    if (taken.some((t) => tilesOverlap(cand, t, 0, 1))) continue;
    return { r, c };
  }
  return null;
}

function spawnTiles(
  target: VocabWord,
  snake: Pos[],
  pool: VocabWord[],
  tileCount: number,
  keep: Tile[] = []
): Tile[] {
  const tiles = [...keep].slice(0, tileCount);
  const used = new Set(tiles.map((t) => t.word.id));
  const words: VocabWord[] = [];
  if (!used.has(target.id)) words.push(target);
  const others = shuffle(
    pool.filter((w) => w.id !== target.id && !used.has(w.id))
  );
  while (tiles.length + words.length < tileCount && others.length) {
    words.push(others.pop()!);
  }
  // Place the largest footprints (2-row / longest pills) first so they get clean spots
  const ordered = [...words].sort((a, b) => {
    const ma = pillMetrics(a.word || a.english || "");
    const mb = pillMetrics(b.word || b.english || "");
    return mb.rowSpan * mb.span - ma.rowSpan * ma.span;
  });
  for (const word of ordered) {
    const text = word.word || word.english || "";
    const { span, rowSpan } = pillMetrics(text);
    const pos = freeSpot(snake, tiles, span, rowSpan);
    if (pos) tiles.push({ ...pos, span, rowSpan, word });
  }
  return tiles;
}

function newGame(
  pool: VocabWord[],
  settings: SnakeSettings,
  best = 0
): GameState {
  const snake = startSnake();
  const target = pickTarget(pool);
  return {
    snake,
    dir: RIGHT,
    queue: [],
    grow: 0,
    tiles: spawnTiles(target, snake, pool, settings.tileCount),
    target,
    hearts: settings.maxHearts,
    score: 0,
    streak: 0,
    best,
    eaten: 0,
    status: "ready",
    countdown: null,
    message: "시작 버튼을 누르고, 뜻에 맞는 영어 단어를 먹어요!",
    flash: null,
    popup: null,
  };
}

export default function WordSnakeGame({
  pool,
  grade = 3,
  voiceGender = "female",
  soundEnabled = true,
  onToggleSound,
  onExit,
}: Props) {
  const [settings, setSettings] = useState<SnakeSettings>({
    maxHearts: 3,
    speedPreset: "normal",
    tileCount: 4,
    wallLosesLife: true,
    soundEnabled,
  });
  const [showHowToPlay, setShowHowToPlay] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [showScoreboard, setShowScoreboard] = useState<boolean>(false);
  const [scoreRecords, setScoreRecords] = useState<ScoreRecord[]>([]);
  const [isNewHighScore, setIsNewHighScore] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const gradeRef = useRef<Grade>(grade);
  gradeRef.current = grade;
  const savedThisRunRef = useRef<boolean>(false);

  // Load saved high scores from localStorage on client mount
  useEffect(() => {
    setScoreRecords(loadScoreboard());
  }, []);

  const topSnakeScores = getTopScoresForMode(scoreRecords, "snake", 5);
  const savedBestScore = getBestScoreForMode(scoreRecords, "snake");

  const saveCurrentRunToScoreboard = useCallback(() => {
    const cur = gs.current;
    if (!cur || (cur.score === 0 && cur.eaten === 0) || savedThisRunRef.current)
      return;
    savedThisRunRef.current = true;
    const { records, isNewHighScore: isNew } = recordGameScore({
      gameMode: "snake",
      score: cur.score,
      bestStreak: cur.best,
      wordsCount: cur.eaten,
      grade: gradeRef.current,
    });
    setScoreRecords(records);
    setIsNewHighScore(isNew);
  }, []);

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
      // Fallback to CSS viewport fullscreen if browser blocks Fullscreen API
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

  // Sync external soundEnabled prop if toggled from parent top bar
  useEffect(() => {
    setSettings((prev) => {
      const next = { ...prev, soundEnabled };
      settingsRef.current = next;
      return next;
    });
  }, [soundEnabled]);

  const settingsRef = useRef<SnakeSettings>(settings);
  settingsRef.current = settings;

  const gs = useRef<GameState>(null as unknown as GameState);
  if (gs.current === null) gs.current = newGame(pool, settings);
  const [, setTick] = useState(0);
  const render = useCallback(() => setTick((t) => t + 1), []);
  const poolRef = useRef(pool);
  poolRef.current = pool;

  const g = gs.current;
  const baseMs = SPEED_BASE_MS[settings.speedPreset];
  const speedMs = Math.max(95, baseMs - g.eaten * 5);

  // Update active game state dynamically when user changes settings at the bottom
  const updateSetting = <K extends keyof SnakeSettings>(
    key: K,
    value: SnakeSettings[K]
  ) => {
    const next = { ...settingsRef.current, [key]: value };
    settingsRef.current = next;
    setSettings(next);

    const cur = gs.current;
    if (key === "maxHearts") {
      cur.hearts = value as LivesPreset;
      if (cur.status === "over") {
        cur.status = "ready";
      }
    }
    if (key === "tileCount") {
      cur.tiles = spawnTiles(
        cur.target,
        cur.snake,
        poolRef.current,
        value as number
      );
    }
    if (key === "soundEnabled") {
      onToggleSound?.(value as boolean);
    }
  };

  // ── Controls ──
  const skipCountdown = useCallback(() => {
    const s = gs.current;
    if (s.status !== "countdown") return;
    s.countdown = null;
    s.status = "playing";
    render();
  }, [render]);

  const steer = useCallback(
    (dir: Pos) => {
      if (showHowToPlay || showScoreboard) return;
      const s = gs.current;
      if (s.status === "ready") {
        s.status = "countdown";
        s.countdown = 3;
        s.queue = [];
        s.message = "뜻에 맞는 정답 영어 단어를 찾아요! 🐛";
        if (settingsRef.current.soundEnabled) {
          speakText(s.target.word || s.target.english, {
            gender: voiceGender,
            rate: 0.85,
          });
        }
        render();
        return;
      }
      // During the 3-2-1 countdown pause, allow pre-aiming the caterpillar's head
      // (as long as it does not point backward into its own neck segment)
      if (s.status === "countdown") {
        const head = s.snake[0];
        const neck = s.snake[1];
        const nextCell = { r: head.r + dir.r, c: head.c + dir.c };
        if (!neck || !same(nextCell, neck)) {
          s.dir = dir;
          s.queue = [];
          render();
        }
        return;
      }
      if (s.status !== "playing") return;
      const last = s.queue.length ? s.queue[s.queue.length - 1] : s.dir;
      if (same(last, dir) || isOpposite(last, dir)) return;
      if (s.queue.length < 2) s.queue.push(dir);
      render();
    },
    [render, showHowToPlay, showScoreboard, voiceGender]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        (e.key === " " || e.key === "Enter") &&
        gs.current.status === "countdown" &&
        !showHowToPlay &&
        !showScoreboard
      ) {
        e.preventDefault();
        skipCountdown();
        return;
      }
      const dir = KEY_DIRS[e.key] ?? KEY_DIRS[e.key.toLowerCase()];
      if (!dir) return;
      e.preventDefault();
      steer(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [steer, skipCountdown, showHowToPlay, showScoreboard]);

  // ── Game loop ──
  const loseHeart = useCallback(() => {
    const s = gs.current;
    const cfg = settingsRef.current;
    // In unlimited lives mode (99), don't subtract hearts
    if (cfg.maxHearts !== 99) {
      s.hearts -= 1;
    }
    s.streak = 0;
    s.queue = [];
    if (cfg.maxHearts !== 99 && s.hearts <= 0) {
      s.status = "over";
      s.countdown = null;
      s.message = "아쉬워요! 다시 도전해볼까요?";
      saveCurrentRunToScoreboard();
      return;
    }
    s.status = "crashed";
    s.countdown = null;
    s.message = "앗, 부딪혔어요! 길이 1/3만 줄어들고 계속 이어가요 💪";
    setTimeout(() => {
      const cur = gs.current;
      if (cur.status !== "crashed") return;
      // Keep 2/3 of the student's current body length instead of resetting all progress
      const trimCount = Math.max(1, Math.floor(cur.snake.length / 3));
      const keptLen = Math.max(2, cur.snake.length - trimCount);
      cur.snake = buildSnakeOfLength(keptLen);
      cur.dir = RIGHT;
      cur.grow = 0;
      cur.tiles = spawnTiles(
        cur.target,
        cur.snake,
        poolRef.current,
        settingsRef.current.tileCount
      );
      cur.status = "countdown";
      cur.countdown = 3;
      cur.queue = [];
      cur.message = `길이 ${keptLen}칸 남았어요! 계속 화이팅! 💪`;
      render();
    }, 950);
  }, [render, saveCurrentRunToScoreboard]);

  const tick = useCallback(() => {
    if (showHowToPlay || showScoreboard) return;
    const s = gs.current;
    const cfg = settingsRef.current;
    if (s.status !== "playing") return;
    if (s.queue.length) s.dir = s.queue.shift()!;

    const head = s.snake[0];
    let nh = { r: head.r + s.dir.r, c: head.c + s.dir.c };
    const hitWall = nh.r < 0 || nh.r >= ROWS || nh.c < 0 || nh.c >= COLS;

    if (hitWall) {
      if (cfg.wallLosesLife) {
        loseHeart();
        render();
        return;
      } else {
        // Safe Wall Mode: Wrap smoothly around to the opposite side!
        nh = {
          r: (nh.r + ROWS) % ROWS,
          c: (nh.c + COLS) % COLS,
        };
      }
    }

    const body = s.grow > 0 ? s.snake : s.snake.slice(0, -1);
    const hitSelf = body.some((p) => same(p, nh));

    if (hitSelf) {
      loseHeart();
      render();
      return;
    }

    const next = [nh, ...s.snake];
    if (s.grow > 0) s.grow -= 1;
    else next.pop();
    s.snake = next;

    const tile = s.tiles.find((t) => tileCoversCell(t, nh));
    if (tile) {
      if (tile.word.id === s.target.id) {
        // Correct! Note: do NOT speak the eaten word here so it never overlaps the next Korean word's prompt
        s.streak += 1;
        s.best = Math.max(s.best, s.streak);
        const gained = 10 + Math.min(s.streak - 1, 5) * 2;
        s.score += gained;
        s.grow += 2;
        s.eaten += 1;
        const nextLen = s.snake.length + s.grow;
        s.message =
          s.eaten % 5 === 0
            ? `대단해요! 벌써 ${s.eaten}단어 (길이 ${nextLen}) 달성! 🌟 +${gained}점`
            : s.streak >= 2
            ? `${s.streak}연속 정답! 정말 잘해요! 🔥 +${gained}점`
            : `정답이에요! 쑥쑥 자라요! 🎉 +${gained}점`;
        s.flash = { id: tile.word.id, kind: "good" };
        s.popup = {
          r: nh.r,
          c: nh.c,
          text: s.streak >= 3 ? `+${gained} 🔥` : `+${gained} ✨`,
          key: Date.now(),
        };
        s.target = pickTarget(poolRef.current, tile.word.id);
        s.tiles = spawnTiles(
          s.target,
          s.snake,
          poolRef.current,
          cfg.tileCount
        );
        // Pause between rounds with the new Korean word popup + 3-2-1 countdown,
        // and play speech cleanly ONLY when the new Korean target is presented
        s.status = "countdown";
        s.countdown = 3;
        s.queue = [];
        const nextTargetWord = s.target.word || s.target.english;
        if (cfg.soundEnabled) {
          speakText(nextTargetWord, { gender: voiceGender, rate: 0.85 });
        }
      } else {
        // Wrong word: encourage gently, zero life or body length lost
        s.streak = 0;
        s.message = `괜찮아요! "${tile.word.word || tile.word.english}" = ${
          tile.word.meaning || tile.word.korean
        } 이에요. 다시 찾아봐요! 💡`;
        s.flash = { id: tile.word.id, kind: "bad" };
        s.popup = { r: nh.r, c: nh.c, text: "💡", key: Date.now() };
        const rest = s.tiles.filter((t) => t !== tile);
        s.tiles = spawnTiles(
          s.target,
          s.snake,
          poolRef.current,
          cfg.tileCount,
          rest
        );
      }
      const flashId = tile.word.id;
      const popupKey = gs.current.popup?.key;
      setTimeout(() => {
        let changed = false;
        if (gs.current.flash?.id === flashId) {
          gs.current.flash = null;
          changed = true;
        }
        if (gs.current.popup && gs.current.popup.key === popupKey) {
          gs.current.popup = null;
          changed = true;
        }
        if (changed) render();
      }, 750);
    }
    render();
  }, [loseHeart, render, showHowToPlay, showScoreboard, voiceGender]);

  // 3-2-1 countdown timer between rounds
  useEffect(() => {
    if (g.status !== "countdown" || showHowToPlay || showScoreboard) return;
    const id = setInterval(() => {
      const s = gs.current;
      if (s.status !== "countdown") return;
      if ((s.countdown ?? 1) > 1) {
        s.countdown = (s.countdown ?? 2) - 1;
        render();
      } else {
        s.countdown = null;
        s.status = "playing";
        render();
      }
    }, 800);
    return () => clearInterval(id);
  }, [g.status, showHowToPlay, showScoreboard, render]);

  useEffect(() => {
    if (g.status !== "playing" || showHowToPlay || showScoreboard) return;
    const id = setInterval(tick, speedMs);
    return () => clearInterval(id);
  }, [g.status, showHowToPlay, showScoreboard, speedMs, tick]);

  const start = () => {
    setShowHowToPlay(false);
    setShowScoreboard(false);
    setIsNewHighScore(false);
    savedThisRunRef.current = false;
    const s = gs.current;
    if (s.status === "ready") {
      s.status = "countdown";
      s.countdown = 3;
      s.queue = [];
      s.message = "목표 한국어 뜻을 확인하고 영어 단어를 찾아요! 🐛";
      if (settingsRef.current.soundEnabled) {
        speakText(s.target.word || s.target.english, {
          gender: voiceGender,
          rate: 0.85,
        });
      }
      render();
    }
  };

  const restart = () => {
    saveCurrentRunToScoreboard();
    setShowHowToPlay(false);
    setShowScoreboard(false);
    setIsNewHighScore(false);
    savedThisRunRef.current = false;
    gs.current = newGame(
      poolRef.current,
      settingsRef.current,
      gs.current.best
    );
    gs.current.status = "countdown";
    gs.current.countdown = 3;
    gs.current.queue = [];
    gs.current.message = "다시 도전! 목표 한국어 뜻을 확인해요! 🐛";
    if (settingsRef.current.soundEnabled) {
      speakText(gs.current.target.word || gs.current.target.english, {
        gender: voiceGender,
        rate: 0.85,
      });
    }
    render();
  };

  const headAngle =
    g.dir.c === 1 ? 0 : g.dir.r === 1 ? 90 : g.dir.c === -1 ? 180 : 270;

  const dpadBtn =
    "w-12 h-12 rounded-2xl bg-white border-2 border-emerald-200 hover:bg-emerald-50 active:scale-95 text-emerald-800 flex items-center justify-center shadow-xs cursor-pointer select-none";

  const cellW = 100 / COLS;
  const cellH = 100 / ROWS;
  const theme = SNAKE_THEMES[grade] ?? SNAKE_THEMES[3];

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
          className={`bg-white rounded-2xl border-2 ${theme.frame} shadow-2xs w-full shrink-0 transition-all ${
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
                <Settings2 size={17} className="text-emerald-600 shrink-0" />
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
                  🔊 {settings.soundEnabled ? tGrade(grade, "켜기", "On", "On") : tGrade(grade, "끄기", "Off", "Off")}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-rose-50 text-rose-800 border border-rose-200/80 whitespace-nowrap">
                  ❤️ {settings.maxHearts === 99 ? tGrade(grade, "무제한", "무제한", "Free") : `${settings.maxHearts}개`}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-amber-50 text-amber-900 border border-amber-200/80 whitespace-nowrap">
                  ⚡{" "}
                  {settings.speedPreset === "slow"
                    ? tGrade(grade, "천천히", "천천히", "Slow")
                    : settings.speedPreset === "fast"
                    ? tGrade(grade, "빠르게", "빠르게", "Fast")
                    : tGrade(grade, "보통", "보통", "Normal")}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200/80 whitespace-nowrap">
                  📚 {tGrade(grade, `${settings.tileCount}개`, `${settings.tileCount}개`, `${settings.tileCount}`)}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200/80 whitespace-nowrap">
                  🧱 {settings.wallLosesLife ? tGrade(grade, "목숨 -1", "목숨 -1", "-1 ❤️") : tGrade(grade, "벽 통과", "벽 통과", "Wrap")}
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
                    onClick={() => updateSetting("soundEnabled", true)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                      settings.soundEnabled
                        ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                        : "bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100/60"
                    }`}
                  >
                    <Volume2 size={14} className="shrink-0" />
                    <span>{tGrade(grade, "켜기", "On", "On")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSetting("soundEnabled", false)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer flex items-center justify-center gap-1 whitespace-nowrap ${
                      !settings.soundEnabled
                        ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                        : "bg-white text-slate-700 border-indigo-200 hover:bg-indigo-100/60"
                    }`}
                  >
                    <VolumeX size={14} className="shrink-0" />
                    <span>{tGrade(grade, "끄기", "Off", "Off")}</span>
                  </button>
                </div>
              </div>

              {/* 2. Lives Count */}
              <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-rose-950 whitespace-nowrap">
                  ❤️ {tGrade(grade, "목숨 개수", "Lives · 목숨", "Lives")}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {([3, 5, 99] as LivesPreset[]).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => updateSetting("maxHearts", lv)}
                      className={`h-9 px-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                        settings.maxHearts === lv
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

              {/* 3. Speed */}
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-amber-950 whitespace-nowrap">
                  ⚡ {tGrade(grade, "이동 속도", "Speed · 속도", "Movement Speed")}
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
                      onClick={() => updateSetting("speedPreset", sp.id)}
                      className={`h-9 px-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                        settings.speedPreset === sp.id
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
                  {([2, 4, 6] as (2 | 4 | 6)[]).map((cnt) => (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => updateSetting("tileCount", cnt)}
                      className={`h-9 px-2 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                        settings.tileCount === cnt
                          ? "bg-emerald-600 text-white border-emerald-700 shadow-2xs"
                          : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-100/60"
                      }`}
                    >
                      {tGrade(grade, `${cnt}개`, `${cnt}개`, `${cnt}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Wall Collision Rule */}
              <div className="bg-sky-50/60 border border-sky-200/80 rounded-2xl p-3 space-y-2">
                <div className="text-xs sm:text-sm text-sky-950 whitespace-nowrap">
                  🧱{" "}
                  {tGrade(
                    grade,
                    "벽에 닿으면?",
                    "Wall Rule · 벽 규칙",
                    "Wall Touch Rule"
                  )}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateSetting("wallLosesLife", false)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      !settings.wallLosesLife
                        ? "bg-sky-600 text-white border-sky-700 shadow-2xs"
                        : "bg-white text-slate-700 border-sky-200 hover:bg-sky-100/60"
                    }`}
                  >
                    {tGrade(grade, "벽 통과", "벽 통과", "Wrap")}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSetting("wallLosesLife", true)}
                    className={`h-9 px-2.5 rounded-xl text-xs sm:text-sm border transition-all cursor-pointer whitespace-nowrap flex items-center justify-center ${
                      settings.wallLosesLife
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

      {/* Unified Game Cabinet: Attached Target Word Header + Arena + Side D-Pad */}
      <div
        className={`bg-white border-2 ${theme.frame} rounded-3xl shadow-[0_10px_30px_-12px_rgba(30,41,59,0.18)] overflow-hidden w-full shrink-0 ${
          isFullscreen ? "max-w-[1440px] max-h-full mx-auto flex flex-col justify-between" : ""
        }`}
      >
        {/* Compact Attached Top HUD: Target Meaning + Audio + Stats in One Row */}
        <div
          className={`bg-gradient-to-r ${theme.headerBg} border-b-2 px-4 sm:px-5 ${
            isFullscreen ? "py-2 sm:py-2.5" : "py-3"
          } flex flex-wrap items-center justify-between gap-2.5`}
        >
          {/* Left: Target Korean Word + Listen Button */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={`px-3 py-1 rounded-2xl ${theme.targetBadge} text-white text-xs sm:text-sm whitespace-nowrap shadow-xs`}
            >
              {tGrade(grade, "🎯 목표 뜻", "🎯 Target 뜻", "🎯 Target")}
            </span>
            <span className="text-2xl sm:text-3xl">{g.target.emoji}</span>
            <span
              key={g.target.id}
              className={`text-3xl sm:text-4xl font-bold ${theme.accentText} font-korean leading-none animate-bounce-in`}
              style={{ fontFamily: "'Poor Story', sans-serif" }}
            >
              {g.target.meaning || g.target.korean}
            </span>
            {settings.soundEnabled ? (
              <button
                type="button"
                onClick={() =>
                  speakText(g.target.word || g.target.english, {
                    gender: voiceGender,
                    rate: 0.85,
                  })
                }
                className="modu-tactile-btn h-9 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="목표 영어 단어 발음 듣기"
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
            {g.message}
          </span>

          {/* Right: Hearts + Score + Best Score + Streak + Scoreboard + How to Play + Fullscreen */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <div className="flex items-center gap-0.5 text-lg" aria-label="목숨">
              {settings.maxHearts === 99 ? (
                <span className="px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs sm:text-sm whitespace-nowrap">
                  ❤️ 무제한 ∞
                </span>
              ) : (
                Array.from({ length: settings.maxHearts }).map((_, i) => (
                  <span
                    key={i}
                    className={i < g.hearts ? "" : "grayscale opacity-35"}
                  >
                    ❤️
                  </span>
                ))
              )}
            </div>
            <span
              key={`score-${g.score}`}
              className="px-2.5 py-1 rounded-xl text-xs sm:text-sm bg-amber-50 text-amber-900 border border-amber-200 animate-bounce-in whitespace-nowrap"
              title="현재 점수"
            >
              ⭐ {g.score}
            </span>
            <span
              className="px-2.5 py-1 rounded-xl text-xs sm:text-sm bg-yellow-100/90 text-yellow-900 border border-yellow-300 whitespace-nowrap"
              title="이 기기 최고 점수"
            >
              🏆 {tGrade(grade, "최고", "Best", "Best")}{" "}
              {Math.max(savedBestScore, g.score)}
            </span>
            <span
              key={`streak-${g.streak}`}
              className={`px-2.5 py-1 rounded-xl text-xs sm:text-sm border animate-bounce-in whitespace-nowrap ${
                g.streak >= 5
                  ? "bg-orange-200 text-orange-800 border-orange-400 shadow-[0_0_14px_rgba(251,146,60,0.55)]"
                  : g.streak >= 2
                  ? "bg-orange-100 text-orange-700 border-orange-300"
                  : "bg-slate-50 text-slate-500 border-slate-200"
              }`}
            >
              🔥 {g.streak}
            </span>
            <span
              className="px-2.5 py-1 rounded-xl text-xs sm:text-sm bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap"
              title="현재 애벌레 몸 길이"
            >
              🐛 {g.snake.length + g.grow}
            </span>
            <button
              type="button"
              onClick={() => {
                setShowHowToPlay(false);
                setShowScoreboard((v) => !v);
              }}
              className={`h-9 px-3 rounded-xl border text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap cursor-pointer ${
                showScoreboard
                  ? "bg-amber-400 text-amber-950 border-amber-500 shadow-2xs"
                  : "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-300"
              }`}
              title="내 기기 최고 점수 기록장 보기"
            >
              <Trophy size={15} />
              <span>{tGrade(grade, "기록장", "Scores · 기록", "Scores")}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowScoreboard(false);
                setShowHowToPlay((v) => !v);
              }}
              className="h-9 px-3 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 text-xs sm:text-sm flex items-center gap-1 whitespace-nowrap cursor-pointer"
              title="게임 방법 보기"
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

        {/* Main Play Area: Maximized Grid Arena + Compact Side D-Pad */}
        <div
          className={`p-2.5 sm:p-4 flex flex-col lg:flex-row items-center justify-center gap-3 sm:gap-5 ${theme.playBg} ${
            isFullscreen ? "flex-1 min-h-0" : ""
          }`}
        >
          {/* Arena (maximized to fill viewport height cleanly when fullscreen settings are hidden) */}
          <div
            className={`relative w-full lg:w-auto lg:flex-1 min-w-0 ${
              isFullscreen ? "" : "max-w-[1140px]"
            }`}
            style={
              isFullscreen
                ? {
                    maxWidth: `min(1260px, calc((100dvh - 118px) * ${COLS} / ${ROWS}))`,
                  }
                : undefined
            }
          >
            <div
              className={`relative w-full rounded-3xl border-2 ${theme.arenaBorder} shadow-[inset_0_2px_10px_rgba(30,41,59,0.06)] overflow-hidden`}
              style={{
                aspectRatio: `${COLS} / ${ROWS}`,
                containerType: "inline-size",
                backgroundImage: `conic-gradient(${theme.checkerA} 25%, ${theme.checkerB} 0 50%, ${theme.checkerA} 0 75%, ${theme.checkerB} 0)`,
                backgroundSize: `${cellW * 2}% ${cellH * 2}%`,
              }}
            >
              {/* Word tiles: uniform font size; longer words extend horizontally & spaced phrases stack into thicker 2-row pills */}
              {g.tiles.map((t) => {
                const flash = g.flash?.id === t.word.id ? g.flash.kind : null;
                const text = t.word.word || t.word.english || "";
                const { fontCqw, lines } = pillMetrics(text);
                const isStacked = lines.length > 1;
                return (
                  <div
                    key={t.word.id}
                    className="absolute z-10 pointer-events-none flex items-center justify-center"
                    style={{
                      left: `${t.c * cellW}%`,
                      top: `${t.r * cellH}%`,
                      width: `${t.span * cellW}%`,
                      height: `${t.rowSpan * cellH}%`,
                      padding: isStacked ? "0.45% 0.4%" : "0 0.4%",
                    }}
                  >
                    <span
                      className={`w-full text-center whitespace-nowrap rounded-3xl border-2 shadow-[0_4px_10px_-3px_rgba(30,41,59,0.22)] font-english transition-transform duration-200 flex flex-col items-center justify-center ${
                        flash === "bad"
                          ? "bg-rose-100 border-rose-400 text-rose-900 scale-90"
                          : flash === "good"
                          ? `${theme.pillGood} scale-110`
                          : `bg-white ${theme.pillBorder} ${theme.pillText}`
                      }`}
                      style={{
                        fontFamily: "'Fredoka', sans-serif",
                        fontWeight: 600,
                        fontSize: `${fontCqw}cqw`,
                        lineHeight: isStacked ? 1.15 : 1,
                        padding: isStacked
                          ? "0.75cqw 1.3cqw"
                          : "0.6cqw 1.3cqw",
                      }}
                    >
                      {lines.map((line, idx) => (
                        <span key={idx} className="block leading-[inherit]">
                          {line}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}

              {/* Floating score popup when a word is eaten */}
              {g.popup && (
                <div
                  key={g.popup.key}
                  className="absolute z-30 pointer-events-none animate-bounce-in"
                  style={{
                    left: `${g.popup.c * cellW}%`,
                    top: `${Math.max(0, g.popup.r - 1) * cellH}%`,
                    transform: "translateX(-25%)",
                  }}
                >
                  <span
                    className="px-3 py-1 rounded-2xl bg-white/95 border-2 border-amber-300 text-amber-800 whitespace-nowrap shadow-md"
                    style={{ fontSize: "1.9cqw", fontFamily: "'Jua', sans-serif" }}
                  >
                    {g.popup.text}
                  </span>
                </div>
              )}

              {/* Snake (hidden while ready/how-to-play/scoreboard overlay is open so it never overlaps text) */}
              {g.status !== "ready" &&
                !showHowToPlay &&
                !showScoreboard &&
                g.snake.map((p, i) => {
                  const isHead = i === 0;
                  const isTail = i === g.snake.length - 1 && g.snake.length > 1;
                  return (
                    <div
                      key={i}
                      className="absolute z-20"
                      style={{
                        left: `${p.c * cellW}%`,
                        top: `${p.r * cellH}%`,
                        width: `${cellW}%`,
                        height: `${cellH}%`,
                        transition: `left ${speedMs}ms linear, top ${speedMs}ms linear`,
                      }}
                    >
                      <div
                        className={`absolute rounded-full border-2 ${
                          isHead
                            ? "inset-[4%] bg-emerald-400 border-emerald-600 shadow-[0_3px_8px_rgba(5,150,105,0.35)]"
                            : isTail
                            ? "inset-[24%] bg-lime-300 border-lime-500"
                            : i % 2 === 0
                            ? "inset-[10%] bg-emerald-300 border-emerald-500"
                            : "inset-[10%] bg-lime-300 border-lime-500"
                        } ${g.status === "crashed" ? "opacity-50" : ""}`}
                        style={
                          isHead
                            ? { transform: `rotate(${headAngle}deg)` }
                            : undefined
                        }
                      >
                        {isHead && (
                          <>
                            <span className="absolute right-[14%] top-[18%] w-[30%] h-[30%] rounded-full bg-white border border-emerald-700 flex items-center justify-center">
                              <span className="w-[45%] h-[45%] rounded-full bg-slate-800" />
                            </span>
                            <span className="absolute right-[14%] bottom-[18%] w-[30%] h-[30%] rounded-full bg-white border border-emerald-700 flex items-center justify-center">
                              <span className="w-[45%] h-[45%] rounded-full bg-slate-800" />
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* BETWEEN-ROUND KOREAN TARGET WORD POPUP & 3-2-1 COUNTDOWN */}
            {g.status === "countdown" && !showHowToPlay && !showScoreboard && (
              <div className="absolute inset-0 z-30 rounded-3xl bg-slate-900/12 flex items-center justify-center p-4 pointer-events-none">
                <div
                  key={`target-popup-${g.target.id}-${g.eaten}`}
                  className={`pointer-events-auto w-full max-w-xs sm:max-w-sm rounded-3xl bg-white/95 backdrop-blur-md border-2 ${theme.arenaBorder} shadow-[0_14px_34px_-10px_rgba(15,23,42,0.3)] px-5 py-4 text-center space-y-2.5 animate-bounce-in`}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    <span
                      className={`px-3 py-1 rounded-full ${theme.targetBadge} text-white text-xs sm:text-sm shadow-2xs`}
                    >
                      🎯{" "}
                      {tGrade(
                        grade,
                        g.eaten === 0 ? "첫 번째 목표 단어!" : "다음 목표 단어!",
                        g.eaten === 0 ? "First Target · 첫 단어" : "Next Word · 다음 단어",
                        g.eaten === 0 ? "First Target Word" : "Next Target Word"
                      )}
                    </span>
                  </div>

                  {/* Korean Meaning & Emoji */}
                  <div className="py-1 flex items-center justify-center gap-2.5 flex-wrap">
                    <span className="text-3xl sm:text-4xl">{g.target.emoji}</span>
                    <span
                      className="text-2xl sm:text-4xl font-bold text-slate-900 tracking-tight font-korean"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {g.target.meaning || g.target.korean}
                    </span>
                  </div>

                  {/* 3 - 2 - 1 Animated Countdown Badge */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      key={`cd-${g.countdown}`}
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${theme.primaryBtn} text-white text-2xl sm:text-3xl flex items-center justify-center shadow-md animate-bounce-in`}
                    >
                      {g.countdown ?? 1}
                    </div>
                    <p className="text-xs text-slate-500">
                      {tGrade(
                        grade,
                        "영어 단어를 찾고 방향키로 미리 조준해 보세요!",
                        "Spot the English word & aim your direction!",
                        "Spot the matching English word & aim your direction!"
                      )}
                    </p>
                  </div>

                  <div className="pt-0.5 flex items-center justify-center gap-2">
                    {settings.soundEnabled && (
                      <button
                        type="button"
                        onClick={() =>
                          speakText(g.target.word || g.target.english, {
                            gender: voiceGender,
                            rate: 0.85,
                          })
                        }
                        className="h-8 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 size={14} />
                        <span>
                          {tGrade(grade, "발음 듣기", "Listen", "Listen")}
                        </span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={skipCountdown}
                      className="h-8 px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 text-xs inline-flex items-center gap-1 cursor-pointer"
                      title="스페이스바 또는 엔터키로 바로 출발"
                    >
                      <span>⚡</span>
                      <span>
                        {tGrade(
                          grade,
                          "바로 출발!",
                          "Go Now! · 바로 출발",
                          "Go Now!"
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* HOW TO PLAY OVERLAY */}
            {showHowToPlay && (
              <div className="absolute inset-0 z-40 rounded-3xl bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-5 sm:p-6 animate-fadeIn">
                <div className="w-full max-w-md space-y-3 text-left">
                  <div className="flex items-center justify-between border-b border-emerald-100 pb-2">
                    <h3 className="text-xl sm:text-2xl text-emerald-950 flex items-center gap-2">
                      <span>🐛</span>
                      <span>
                        {tGrade(
                          grade,
                          "단어 뱀 게임 방법",
                          "How to Play · 게임 방법",
                          "How to Play Word Snake"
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
                        {tGrade(
                          grade,
                          "위쪽 배너의 🎯 목표 한국어 뜻을 보고 🔊 발음 듣기를 눌러 소리를 확인해요.",
                          "Check the 🎯 Target meaning at the top and tap 🔊 Listen!",
                          "Look at the 🎯 Target meaning at the top and listen to the pronunciation!"
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2 bg-amber-50/70 p-2.5 rounded-xl border border-amber-100">
                      <span>2️⃣</span>
                      <span>
                        {tGrade(
                          grade,
                          "키보드 방향키(↑ ↓ ← →), WASD, 또는 화면 화살표 버튼으로 애벌레를 움직여요.",
                          "Use Arrow keys, WASD, or the on-screen buttons to steer the caterpillar!",
                          "Steer the caterpillar using Arrow keys, WASD, or the on-screen D-pad."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2 bg-sky-50/70 p-2.5 rounded-xl border border-sky-100">
                      <span>3️⃣</span>
                      <span>
                        {tGrade(
                          grade,
                          "뜻에 맞는 정답 영어 단어를 먹으면 점수가 오르고 몸이 길어져요! (오답을 먹어도 목숨은 안 깎여요 💡)",
                          "Eat the matching English word to score points & grow! (Wrong words don't cost a life 💡)",
                          "Eat the matching English word to grow longer! Eating a wrong word shows a helpful hint without losing a life."
                        )}
                      </span>
                    </li>
                    <li className="flex items-start gap-2 bg-rose-50/70 p-2.5 rounded-xl border border-rose-100">
                      <span>4️⃣</span>
                      <span>
                        {tGrade(
                          grade,
                          "벽에 닿으면 목숨 1개와 몸 길이의 1/3만 줄고 그 자리에서 계속 이어할 수 있어요! (위쪽 ⚙️ 설정 탭에서 바꿀 수 있어요)",
                          "Hitting a wall only trims 1/3 of your length & 1 heart so you keep playing! Customize rules in ⚙️ Settings above!",
                          "Hitting a wall only costs 1 life and 1/3 of your snake's length — never lose all your progress! Customize rules above."
                        )}
                      </span>
                    </li>
                  </ul>

                  <div className="pt-1 flex justify-center">
                    <button
                      type="button"
                      onClick={
                        g.status === "ready"
                          ? start
                          : () => setShowHowToPlay(false)
                      }
                      className={`h-11 px-7 rounded-2xl bg-gradient-to-r ${theme.primaryBtn} text-white text-base flex items-center gap-2 cursor-pointer shadow-sm`}
                    >
                      <Play size={17} fill="white" />
                      <span>
                        {g.status === "ready"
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
              </div>
            )}

            {/* SCOREBOARD OVERLAY (Local Device High Score History) */}
            {showScoreboard && (
              <div className="absolute inset-0 z-40 rounded-3xl bg-white/96 backdrop-blur-sm flex flex-col items-center justify-center p-4 sm:p-6 animate-fadeIn overflow-y-auto">
                <div className="w-full max-w-md space-y-3 text-left">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                    <h3 className="text-lg sm:text-2xl text-amber-950 flex items-center gap-2">
                      <span>🏆</span>
                      <span>
                        {tGrade(
                          grade,
                          "내 기기 최고 점수 기록장",
                          "My Device High Scores · 최고 점수 기록장",
                          "Device High Score Leaderboard"
                        )}
                      </span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowScoreboard(false)}
                      className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Current Run Summary & Manual Save Button (Great for Unlimited Lives mode) */}
                  <div className="bg-amber-50/90 border-2 border-amber-200 rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
                    <div className="space-y-0.5">
                      <div className="text-xs text-amber-800">
                        {tGrade(
                          grade,
                          "현재 진행 중인 게임 점수",
                          "Current Run · 현재 점수",
                          "Current Run Score"
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm sm:text-base text-amber-950 flex-wrap">
                        <span>⭐ {g.score}점</span>
                        <span className="text-orange-700">🔥 {g.best}연속</span>
                        <span className="text-emerald-700">📚 {g.eaten}단어</span>
                      </div>
                    </div>

                    {g.score > 0 && !savedThisRunRef.current ? (
                      <button
                        type="button"
                        onClick={() => saveCurrentRunToScoreboard()}
                        className="h-9 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
                      >
                        <span>💾</span>
                        <span>
                          {tGrade(
                            grade,
                            "현재 점수 기록하기",
                            "Save Score · 기록 저장",
                            "Save Current Score"
                          )}
                        </span>
                      </button>
                    ) : savedThisRunRef.current && g.score > 0 ? (
                      <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs whitespace-nowrap">
                        ✅ 저장 완료!
                      </span>
                    ) : null}
                  </div>

                  {/* Top 5 Saved Scores List */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                      <span>
                        {tGrade(
                          grade,
                          "🏅 단어 뱀 게임 최고 기록 TOP 5 (이 기기에 자동 저장됨)",
                          "🏅 Word Snake TOP 5 (Saved on this device)",
                          "🏅 Top 5 Word Snake Scores (Saved Locally)"
                        )}
                      </span>
                      {topSnakeScores.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = clearScoreboardForMode("snake");
                            setScoreRecords(updated);
                          }}
                          className="text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                          title="단어 뱀 점수 기록 초기화"
                        >
                          <Trash2 size={12} />
                          <span>
                            {tGrade(grade, "기록 초기화", "Reset", "Reset")}
                          </span>
                        </button>
                      )}
                    </div>

                    {topSnakeScores.length === 0 ? (
                      <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-5 text-center text-xs sm:text-sm text-slate-500">
                        {tGrade(
                          grade,
                          "아직 저장된 최고 점수 기록이 없어요! 게임을 플레이하고 첫 신기록을 남겨 보세요 🚀",
                          "No saved scores yet! Play a round to set your first record 🚀",
                          "No high scores recorded yet! Play a round to set your first record 🚀"
                        )}
                      </div>
                    ) : (
                      <div className="space-y-1.5">
                        {topSnakeScores.map((rec, idx) => {
                          const rankBadge =
                            idx === 0
                              ? "🥇 1위"
                              : idx === 1
                              ? "🥈 2위"
                              : idx === 2
                              ? "🥉 3위"
                              : `${idx + 1}위`;
                          return (
                            <div
                              key={rec.id}
                              className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-xs sm:text-sm ${
                                idx === 0
                                  ? "bg-yellow-50/90 border-yellow-300 text-amber-950"
                                  : "bg-white border-slate-200 text-slate-700"
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-bold whitespace-nowrap">
                                  {rankBadge}
                                </span>
                                <span className="text-amber-900 font-bold whitespace-nowrap">
                                  ⭐ {rec.score}점
                                </span>
                                <span className="text-orange-700 whitespace-nowrap">
                                  🔥 {rec.bestStreak}연속
                                </span>
                                <span className="text-emerald-700 whitespace-nowrap">
                                  📚 {rec.wordsCount}단어
                                </span>
                              </div>
                              <span className="text-[11px] text-slate-400 whitespace-nowrap">
                                {formatScoreDate(rec.dateIso)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="pt-1 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowScoreboard(false)}
                      className={`h-10 px-6 rounded-2xl bg-gradient-to-r ${theme.primaryBtn} text-white text-sm sm:text-base flex items-center gap-2 cursor-pointer shadow-sm`}
                    >
                      <span>
                        {tGrade(
                          grade,
                          "닫고 게임으로 돌아가기",
                          "Back to Game · 돌아가기",
                          "Back to Game"
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* READY OVERLAY (With Start + How to Play + Scoreboard Buttons) */}
            {g.status === "ready" && !showHowToPlay && !showScoreboard && (
              <div className="absolute inset-0 z-30 rounded-3xl bg-white/92 backdrop-blur-sm flex flex-col items-center justify-center gap-3.5 text-center p-6 animate-fadeIn">
                <div className="text-5xl">🐛</div>
                <div className="text-2xl sm:text-3xl text-slate-800">
                  {tGrade(
                    grade,
                    "단어 뱀 게임",
                    "Word Snake · 단어 뱀 게임",
                    "Word Snake Arena"
                  )}
                </div>
                {savedBestScore > 0 && (
                  <span className="px-3.5 py-1 rounded-full bg-yellow-100 border-2 border-yellow-300 text-amber-950 text-xs sm:text-sm">
                    🏆 {tGrade(grade, "내 기기 최고 기록:", "Personal Best:", "Personal Best:")}{" "}
                    ⭐ {savedBestScore}점
                  </span>
                )}
                <p className="text-sm sm:text-base text-slate-600 max-w-md">
                  {tGrade(
                    grade,
                    "위쪽의 한국어 뜻에 맞는 영어 단어를 먹으면 몸이 길어져요!",
                    "Eat the English word that matches the meaning above! 위쪽 뜻에 맞는 영어 단어를 먹어요!",
                    "Steer into the English word that matches the target meaning at the top!"
                  )}
                </p>
                <div className="flex items-center justify-center gap-2.5 flex-wrap">
                  <button
                    type="button"
                    onClick={start}
                    className={`modu-tactile-btn h-12 px-8 rounded-2xl bg-gradient-to-r ${theme.primaryBtn} text-white text-base sm:text-lg flex items-center gap-2 cursor-pointer shadow-[0_8px_18px_-6px_rgba(30,41,59,0.35)]`}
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

                  <button
                    type="button"
                    onClick={() => setShowScoreboard(true)}
                    className="modu-tactile-btn h-11 px-5 rounded-xl bg-yellow-50 hover:bg-yellow-100 text-amber-900 border-2 border-amber-300 text-base sm:text-lg flex items-center gap-2 cursor-pointer"
                  >
                    <Trophy size={18} />
                    <span>
                      {tGrade(
                        grade,
                        "최고 점수 기록장",
                        "Scoreboard · 기록장",
                        "Scoreboard"
                      )}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* GAME OVER OVERLAY */}
            {g.status === "over" && !showHowToPlay && !showScoreboard && (
              <div className="absolute inset-0 z-30 rounded-3xl bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center gap-2.5 text-center p-4 sm:p-6 animate-fadeIn overflow-y-auto">
                <div className="text-4xl sm:text-5xl">
                  {isNewHighScore ? "👑" : "🌟"}
                </div>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className="text-xl sm:text-3xl text-slate-800">
                    {tGrade(
                      grade,
                      "참 잘했어요! 게임 끝",
                      "Great Job! Game Over · 게임 끝",
                      "Great Job! Game Over"
                    )}
                  </span>
                  {isNewHighScore && (
                    <span className="px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs sm:text-sm shadow-sm animate-bounce-in">
                      🎉 {tGrade(grade, "신기록 달성!", "NEW HIGH SCORE!", "NEW HIGH SCORE!")}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <span className="px-3 py-1 rounded-xl bg-amber-50 border-2 border-amber-200 text-xs sm:text-sm text-amber-900">
                    ⭐ {g.score}점
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-yellow-50 border-2 border-yellow-300 text-xs sm:text-sm text-yellow-900">
                    🏆 최고 {Math.max(savedBestScore, g.score)}점
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-orange-50 border-2 border-orange-200 text-xs sm:text-sm text-orange-700">
                    🔥 최고 {g.best}연속
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-emerald-50 border-2 border-emerald-200 text-xs sm:text-sm text-emerald-800">
                    📚 단어 {g.eaten}개
                  </span>
                </div>

                {/* Compact Top 3 High Score History directly on Game Over screen */}
                {topSnakeScores.length > 0 && (
                  <div className="w-full max-w-sm bg-amber-50/70 border border-amber-200 rounded-2xl p-2.5 space-y-1 text-left">
                    <div className="flex items-center justify-between text-xs text-amber-900 px-1">
                      <span>🏆 내 기기 최고 점수 TOP 3</span>
                      <button
                        type="button"
                        onClick={() => setShowScoreboard(true)}
                        className="underline text-amber-800 hover:text-amber-950 cursor-pointer"
                      >
                        전체 기록 보기
                      </button>
                    </div>
                    {topSnakeScores.slice(0, 3).map((rec, idx) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between px-2.5 py-1 rounded-lg bg-white/90 border border-amber-100 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span>
                            {idx === 0 ? "🥇 1위" : idx === 1 ? "🥈 2위" : "🥉 3위"}
                          </span>
                          <span className="text-amber-950 font-bold">
                            ⭐ {rec.score}점
                          </span>
                          <span className="text-orange-700">
                            🔥 {rec.bestStreak}연속
                          </span>
                          <span className="text-emerald-700">
                            📚 {rec.wordsCount}단어
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400">
                          {formatScoreDate(rec.dateIso)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-center gap-2.5 flex-wrap pt-1">
                  <button
                    type="button"
                    onClick={restart}
                    className="h-10 sm:h-11 px-5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm sm:text-base flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <RotateCcw size={17} />
                    <span>다시 도전</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowScoreboard(true)}
                    className="h-10 sm:h-11 px-4 rounded-xl bg-yellow-100 hover:bg-yellow-200 text-amber-950 border border-amber-300 text-sm sm:text-base flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trophy size={16} />
                    <span>기록장</span>
                  </button>
                  {onExit && (
                    <button
                      type="button"
                      onClick={() => {
                        saveCurrentRunToScoreboard();
                        onExit();
                      }}
                      className="h-10 sm:h-11 px-4 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-sm sm:text-base flex items-center gap-2 cursor-pointer"
                    >
                      <FolderOpen size={17} />
                      <span>다른 단어장 고르기</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Side D-pad for tablets & touch screens */}
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <button
              type="button"
              className={dpadBtn}
              onClick={() => steer(KEY_DIRS.ArrowUp)}
              aria-label="위"
            >
              <ChevronUp size={24} />
            </button>
            <div className="flex gap-1.5">
              <button
                type="button"
                className={dpadBtn}
                onClick={() => steer(KEY_DIRS.ArrowLeft)}
                aria-label="왼쪽"
              >
                <ChevronLeft size={24} />
              </button>
              <button
                type="button"
                className={dpadBtn}
                onClick={() => steer(KEY_DIRS.ArrowDown)}
                aria-label="아래"
              >
                <ChevronDown size={24} />
              </button>
              <button
                type="button"
                className={dpadBtn}
                onClick={() => steer(KEY_DIRS.ArrowRight)}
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
