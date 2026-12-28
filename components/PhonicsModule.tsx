"use client";

import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import {
  Volume2,
  Sparkles,
  RotateCw,
  PenTool,
  ChevronLeft,
  ChevronRight,
  Layers,
  Play,
  Check,
  Headphones,
  Puzzle,
  BookOpen,
} from "lucide-react";
import { Grade, PublisherId, ViewId, VoiceGender } from "@/lib/types";
import { speakText, type SpeakOptions } from "@/lib/tts";
import { playChime } from "@/lib/soundChimes";
import {
  parsePhonemeBadges,
  resolvePhonemePlayback,
  type ParsedPhonemeBadge,
} from "@/lib/phonemeAudio";
import { tGrade } from "@/utils/gradeLanguage";
import LetterTracing from "@/components/LetterTracing";
import {
  formatPublisherLabel,
  normalizePublisherForGrade,
} from "@/lib/textbookSelection";
import { getPublisherLessons } from "@/data/grade3Textbooks";
import {
  getGrade4PublisherLessons,
  GRADE4_SOUND_WORLDS,
} from "@/data/grade4Textbooks";
import { getGrade5PublisherLessons } from "@/data/grade5Textbooks";
import { getGrade6PublisherLessons } from "@/data/grade6Textbooks";
import {
  findPhonicsHighlightRanges,
  getPhonicsLessonWords,
} from "@/lib/textbookPhonicsFilter";
import {
  ALPHABET_STROKE_ORDER,
  SingleCaseStroke,
} from "@/data/alphabetStrokeOrder";
import {
  GRADE_PHONICS_THEMES,
  GRADE_PHONICS_CATEGORIES,
  getPhonicsRulesForGrade,
  PhonicsRuleCard,
  PhonicsWordExample,
} from "@/data/gradePhonicsCurriculum";

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  selectedPublisher?: PublisherId | "all";
  onOpenTextbookPicker?: () => void;
  studentNickname?: string | null;
}

type PhonicsTab = "curriculum" | "practice" | "alphabet";
type AlphabetSubView = "flashcards" | "strokeOrder" | "write";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const VOWELS = new Set(["A", "E", "I", "O", "U"]);

const BADGE_COLORS = ["#ef4444", "#10b981", "#f59e0b", "#0ea5e9"];
const STROKE_COLORS = ["#4f46e5", "#059669", "#d97706", "#0284c7"];

interface LetterInfo {
  example: string;
  korean: string;
  icon: string;
  emoji: string;
  chantTts: string;
}

const alphabetData: Record<string, LetterInfo> = {
  A: { example: "Apple", korean: "사과", icon: "015-apple.svg", emoji: "🍎", chantTts: "aah, aah, apple" },
  B: { example: "Bear", korean: "곰", icon: "039-bear.svg", emoji: "🐻", chantTts: "buh, buh, bear" },
  C: { example: "Cat", korean: "고양이", icon: "001-cat.svg", emoji: "🐱", chantTts: "kuh, kuh, cat" },
  D: { example: "Dog", korean: "강아지", icon: "009-dog.svg", emoji: "🐶", chantTts: "duh, duh, dog" },
  E: { example: "Egg", korean: "달걀", icon: "026-eggs.svg", emoji: "🥚", chantTts: "eh, eh, egg" },
  F: { example: "Fish", korean: "물고기", icon: "016-fish.svg", emoji: "🐟", chantTts: "fuh, fuh, fish" },
  G: { example: "Gift", korean: "선물", icon: "017-gift.svg", emoji: "🎁", chantTts: "guh, guh, gift" },
  H: { example: "Heart", korean: "하트", icon: "029-heart.svg", emoji: "❤️", chantTts: "huh, huh, heart" },
  I: { example: "Igloo", korean: "이글루", icon: "igloo.svg", emoji: "🏠", chantTts: "ih, ih, igloo" },
  J: { example: "Juice", korean: "주스", icon: "016-juice.svg", emoji: "🧃", chantTts: "juh, juh, juice" },
  K: { example: "Kite", korean: "연", icon: "044-kite.svg", emoji: "🪁", chantTts: "kuh, kuh, kite" },
  L: { example: "Lamp", korean: "램프", icon: "003-lamp.svg", emoji: "💡", chantTts: "luh, luh, lamp" },
  M: { example: "Mouse", korean: "생쥐", icon: "019-mouse.svg", emoji: "🐭", chantTts: "muh, muh, mouse" },
  N: { example: "Nest", korean: "둥지", icon: "004-nest.svg", emoji: "🪺", chantTts: "nuh, nuh, nest" },
  O: { example: "Octopus", korean: "문어", icon: "octopus.svg", emoji: "🐙", chantTts: "ah, ah, octopus" },
  P: { example: "Pencil", korean: "연필", icon: "001-pencil.svg", emoji: "✏️", chantTts: "puh, puh, pencil" },
  Q: { example: "Queen", korean: "여왕", icon: "queen.svg", emoji: "👑", chantTts: "kwuh, kwuh, queen" },
  R: { example: "Rabbit", korean: "토끼", icon: "012-rabbit.svg", emoji: "🐰", chantTts: "ruh, ruh, rabbit" },
  S: { example: "Sun", korean: "해", icon: "008-sun.svg", emoji: "☀️", chantTts: "sss, sss, sun" },
  T: { example: "Tomato", korean: "토마토", icon: "049-tomato.svg", emoji: "🍅", chantTts: "tuh, tuh, tomato" },
  U: { example: "Umbrella", korean: "우산", icon: "016-umbrella.svg", emoji: "☂️", chantTts: "uh, uh, umbrella" },
  V: { example: "Vase", korean: "꽃병", icon: "027-vase.svg", emoji: "🏺", chantTts: "vuh, vuh, vase" },
  W: { example: "Watermelon", korean: "수박", icon: "004-watermelon.svg", emoji: "🍉", chantTts: "wuh, wuh, watermelon" },
  X: { example: "Fox", korean: "여우", icon: "003-fox.svg", emoji: "🦊", chantTts: "ks, ks, fox" },
  Y: { example: "Yarn", korean: "털실", icon: "002-yarn-ball.svg", emoji: "🧶", chantTts: "yuh, yuh, yarn" },
  Z: { example: "Zebra", korean: "얼룩말", icon: "zebra.svg", emoji: "🦓", chantTts: "zuh, zuh, zebra" },
};

/** Renders an interactive 4-line handwriting SVG diagram that animates stroke-by-stroke when clicked */
function FourLineStrokeSvg({
  strokeData,
  size = "large",
  playSignal = 0,
}: {
  strokeData: SingleCaseStroke;
  size?: "large" | "compact";
  /** Incremented only by an explicit `다시 보기` click to replay the demo */
  playSignal?: number;
}) {
  const isLarge = size === "large";
  const [playKey, setPlayKey] = useState<number>(0);

  // Never auto-animate when switching letters — reset cleanly until clicked
  useEffect(() => {
    setPlayKey(0);
  }, [strokeData.char]);

  useEffect(() => {
    if (playSignal > 0) setPlayKey((k) => k + 1);
  }, [playSignal]);

  const triggerAnimation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPlayKey((k) => k + 1);
  };

  return (
    <div
      onClick={triggerAnimation}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setPlayKey((k) => k + 1);
        }
      }}
      title="그림을 클릭하면 획순 방향대로 선이 움직여요!"
      className="group flex flex-col items-center justify-center cursor-pointer select-none"
    >
      <svg
        width={isLarge ? "192" : "96"}
        height={isLarge ? "172" : "88"}
        viewBox="0 0 100 100"
        className="overflow-visible select-none transition-transform group-hover:scale-[1.03]"
      >
        <line
          x1="4"
          y1="20"
          x2="96"
          y2="20"
          stroke="#93c5fd"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <line
          x1="4"
          y1="43"
          x2="96"
          y2="43"
          stroke="#cbd5e1"
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        <line
          x1="4"
          y1="72"
          x2="96"
          y2="72"
          stroke="#f87171"
          strokeWidth="1.5"
        />
        <line
          x1="4"
          y1="91"
          x2="96"
          y2="91"
          stroke="#93c5fd"
          strokeWidth="1"
          strokeDasharray="3 2"
        />

        <text
          x="50"
          y="71"
          textAnchor="middle"
          fontSize="66"
          fontWeight="800"
          fill="#f1f5f9"
          style={{
            fontFamily:
              "'Fredoka', 'Comic Sans MS', 'Chalkboard SE', sans-serif",
          }}
        >
          {strokeData.char}
        </text>

        {strokeData.svgPaths.map((d, idx) => {
          const color = STROKE_COLORS[idx % STROKE_COLORS.length];
          const isAnimating = playKey > 0;
          const delaySec = idx * 0.65;

          return (
            <g key={`${strokeData.char}-stroke-${idx}-${playKey}`}>
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth={isLarge ? "6" : "5.5"}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                className={isAnimating ? "animate-stroke-draw" : ""}
                style={
                  isAnimating
                    ? {
                        animationDelay: `${delaySec}s`,
                        animationDuration: "0.55s",
                      }
                    : undefined
                }
              />
            </g>
          );
        })}

        {strokeData.steps.map((step, idx) => (
          <g key={`${strokeData.char}-badge-${step.num}`}>
            <circle
              cx={step.badgeX}
              cy={step.badgeY}
              r={isLarge ? "8.5" : "8"}
              fill={BADGE_COLORS[idx % BADGE_COLORS.length]}
              stroke="white"
              strokeWidth="1.5"
            />
            <text
              x={step.badgeX}
              y={step.badgeY + 3.5}
              fill="white"
              fontSize={isLarge ? "10" : "9.5"}
              fontWeight="900"
              textAnchor="middle"
            >
              {step.num}
            </text>
          </g>
        ))}
      </svg>

      {isLarge ? (
        <span className="mt-1.5 inline-flex items-center gap-1 whitespace-nowrap px-3 py-1 rounded-lg bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white border border-indigo-200/80 text-xs font-black transition-colors shadow-2xs">
          <Play size={11} className="fill-current" />
          <span>눌러서 보기</span>
        </span>
      ) : (
        <span className="mt-0.5 inline-flex items-center gap-0.5 whitespace-nowrap text-[9px] font-bold text-slate-400 group-hover:text-indigo-600 transition-colors">
          <Play size={8} className="fill-current" />
          <span>눌러보기</span>
        </span>
      )}
    </div>
  );
}

/** Finger/mouse tracing canvas (SVG + pointer events) layered over the 4-line guide */
function StrokeTraceCanvas({ strokeData }: { strokeData: SingleCaseStroke }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const [current, setCurrent] = useState(0);
  const [done, setDone] = useState(false);
  const [drawing, setDrawing] = useState<{ x: number; y: number }[]>([]);
  const [finished, setFinished] = useState<string[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const ptsRef = useRef<{ x: number; y: number }[]>([]);
  const isDownRef = useRef(false);
  const total = strokeData.svgPaths.length;

  const reset = useCallback(() => {
    setCurrent(0);
    setDone(false);
    setDrawing([]);
    setFinished([]);
    setHint(null);
    ptsRef.current = [];
  }, []);

  useEffect(() => {
    reset();
  }, [strokeData.char, reset]);

  const toLocal = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    };
  };

  const startPoint = () => {
    const p = pathRefs.current[current];
    return p ? p.getPointAtLength(0) : { x: 0, y: 0 };
  };

  const onDown = (e: React.PointerEvent) => {
    if (done) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    isDownRef.current = true;
    const pt = toLocal(e);
    ptsRef.current = [pt];
    setDrawing([pt]);
    setHint(null);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!isDownRef.current) return;
    e.preventDefault();
    const pt = toLocal(e);
    ptsRef.current.push(pt);
    setDrawing([...ptsRef.current]);
  };

  const onUp = (e: React.PointerEvent) => {
    if (!isDownRef.current) return;
    isDownRef.current = false;
    e.preventDefault();
    const pts = ptsRef.current;
    const path = pathRefs.current[current];
    if (!path || pts.length < 2) {
      setDrawing([]);
      return;
    }
    const len = path.getTotalLength();
    const start = path.getPointAtLength(0);
    const near = (a: { x: number; y: number }, b: { x: number; y: number }, r: number) =>
      Math.hypot(a.x - b.x, a.y - b.y) <= r;
    const startOk = near(pts[0], start, 16);
    let covered = 0;
    const samples = 10;
    for (let i = 0; i <= samples; i++) {
      const sp = path.getPointAtLength((len * i) / samples);
      if (pts.some((p) => near(p, sp, 13))) covered++;
    }
    const coverOk = covered >= samples; // >= 10 of 11 samples
    const enough = covered >= samples;
    if (startOk && (coverOk || enough || covered >= samples - 1)) {
      const nextFinished = [...finished, strokeData.svgPaths[current]];
      setFinished(nextFinished);
      setDrawing([]);
      ptsRef.current = [];
      if (current + 1 >= total) setDone(true);
      else setCurrent(current + 1);
    } else {
      setDrawing([]);
      ptsRef.current = [];
      setHint(
        startOk
          ? "점선을 따라 끝까지 그려요!"
          : "번호 있는 점에서 시작해요!"
      );
    }
  };

  const sp = !done ? startPoint() : { x: 0, y: 0 };
  const polyline = drawing.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg
          ref={svgRef}
          width="192"
          height="172"
          viewBox="0 0 100 100"
          className="overflow-visible select-none rounded-xl bg-white"
          style={{ touchAction: "none", cursor: "crosshair" }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <line x1="4" y1="20" x2="96" y2="20" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="4" y1="43" x2="96" y2="43" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 2" />
          <line x1="4" y1="72" x2="96" y2="72" stroke="#f87171" strokeWidth="1.5" />
          <line x1="4" y1="91" x2="96" y2="91" stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 2" />
          <text
            x="50"
            y="71"
            textAnchor="middle"
            fontSize="66"
            fontWeight="800"
            fill="#e2e8f0"
            style={{ fontFamily: "'Fredoka', 'Comic Sans MS', sans-serif" }}
          >
            {strokeData.char}
          </text>
          {strokeData.svgPaths.map((d, idx) => (
            <path
              key={`guide-${idx}`}
              ref={(el) => {
                pathRefs.current[idx] = el;
              }}
              d={d}
              fill="none"
              stroke={idx === current && !done ? STROKE_COLORS[idx % STROKE_COLORS.length] : "#cbd5e1"}
              strokeWidth={idx === current && !done ? 3 : 2}
              strokeDasharray={idx === current && !done ? "4 3" : undefined}
              strokeLinecap="round"
              opacity={idx < current || done ? 0 : 0.9}
              pointerEvents="none"
            />
          ))}
          {finished.map((d, idx) => (
            <path
              key={`done-${idx}`}
              d={d}
              fill="none"
              stroke="#4f46e5"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
          ))}
          {drawing.length > 1 && (
            <polyline
              points={polyline}
              fill="none"
              stroke="#f97316"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              pointerEvents="none"
            />
          )}
          {!done && (
            <g pointerEvents="none">
              <circle cx={sp.x} cy={sp.y} r="8.5" fill={BADGE_COLORS[current % BADGE_COLORS.length]} stroke="white" strokeWidth="1.5" />
              <text x={sp.x} y={sp.y + 3.5} fill="white" fontSize="10" fontWeight="900" textAnchor="middle">
                {current + 1}
              </text>
            </g>
          )}
        </svg>
        {done && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-bounce-in">
            <div className="w-20 h-20 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg text-4xl">
              ✓
            </div>
            <span className="absolute -top-1 left-3 text-2xl">🎉</span>
            <span className="absolute -top-1 right-3 text-2xl">⭐</span>
          </div>
        )}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <span className="text-xs text-slate-600 break-keep">
          {done
            ? "참 잘했어요! 🎉"
            : hint ?? `${current + 1} / ${total}획 · 점에서 시작해요`}
        </span>
        <button
          type="button"
          onClick={reset}
          className="px-2.5 py-0.5 rounded-lg bg-white border border-slate-300 text-xs text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          지우기
        </button>
      </div>
    </div>
  );
}

/** Wraps the demo animation with a `보기` / `따라 쓰기` toggle and `다시 보기` replay */
function StrokeBox({
  strokeData,
  tone,
}: {
  strokeData: SingleCaseStroke;
  tone: "indigo" | "emerald";
}) {
  const [mode, setMode] = useState<"view" | "trace">("view");
  const [playSignal, setPlaySignal] = useState(0);
  const active =
    tone === "indigo"
      ? "bg-indigo-600 text-white border-indigo-700"
      : "bg-emerald-600 text-white border-emerald-700";
  const idle = "bg-white text-slate-600 border-slate-300 hover:bg-slate-100";
  return (
    <div className="flex flex-col items-center gap-1.5 w-full">
      <div className="inline-flex gap-1">
        {(["view", "trace"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`px-3 py-1 rounded-lg border text-xs cursor-pointer ${
              mode === m ? active : idle
            }`}
          >
            {m === "view" ? "보기" : "따라 쓰기"}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setMode("view");
            setPlaySignal((s) => s + 1);
          }}
          className="px-3 py-1 rounded-lg border text-xs bg-white text-slate-600 border-slate-300 hover:bg-slate-100 cursor-pointer"
        >
          다시 보기
        </button>
      </div>
      {mode === "view" ? (
        <FourLineStrokeSvg
          strokeData={strokeData}
          size="large"
          playSignal={playSignal}
        />
      ) : (
        <StrokeTraceCanvas strokeData={strokeData} />
      )}
    </div>
  );
}

function HighlightedPhonicsWord({
  word,
  highlights,
  isSpeaking,
}: {
  word: string;
  highlights: [number, number][];
  isSpeaking: boolean;
}) {
  if (!highlights.length) return <>{word}</>;
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  highlights.forEach(([start, end], i) => {
    if (start > cursor) {
      parts.push(<span key={`t-${i}`}>{word.slice(cursor, start)}</span>);
    }
    parts.push(
      <span
        key={`h-${i}`}
        className={
          isSpeaking
            ? "font-extrabold text-yellow-200 underline decoration-2 underline-offset-2"
            : "font-extrabold text-rose-600 underline decoration-rose-300 decoration-2 underline-offset-2"
        }
      >
        {word.slice(start, end)}
      </span>
    );
    cursor = end;
  });
  if (cursor < word.length) {
    parts.push(<span key="tail">{word.slice(cursor)}</span>);
  }
  return <>{parts}</>;
}

/** Shared interactive target-phoneme badges (supports single & multi-phoneme lesson tags). */
function PhonemeBadgeGroup({
  phonicsTag,
  scopeId,
  size = "lg",
  activeSpeech,
  onPlay,
}: {
  phonicsTag?: string;
  scopeId: string;
  size?: "lg" | "sm";
  activeSpeech: string | null;
  onPlay: (badge: ParsedPhonemeBadge, speechId: string, e: React.MouseEvent) => void;
}) {
  const { isReview, badges } = useMemo(
    () => parsePhonemeBadges(phonicsTag),
    [phonicsTag]
  );

  if (badges.length === 0) return null;

  const isLg = size === "lg";

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      {isReview && (
        <span
          className={`px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-bold whitespace-nowrap ${
            isLg ? "text-xs" : "text-[11px]"
          }`}
        >
          Review
        </span>
      )}
      {badges.map((badge) => {
        const speechId = `phbadge-${scopeId}-${badge.id}`;
        const isSpeaking = activeSpeech === speechId;
        return (
          <button
            key={speechId}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playChime("pop");
              onPlay(badge, speechId, e);
            }}
            title={`${badge.displayLabel} 소리 듣기`}
            aria-label={`${badge.displayLabel} 소리 듣기`}
            className={`border-2 border-b-4 active:translate-y-0.5 active:border-b-2 transition-all cursor-pointer font-english inline-flex items-center gap-1.5 whitespace-nowrap ${
              isLg
                ? "px-3.5 py-1.5 rounded-xl text-sm sm:text-base font-bold"
                : "px-2.5 py-1 rounded-lg text-xs font-bold"
            } ${
              isSpeaking
                ? "bg-amber-500 text-white border-amber-600 border-b-amber-700 ring-4 ring-amber-200/90 motion-safe:animate-pulse"
                : "bg-amber-100 hover:bg-amber-200/90 text-amber-950 border-amber-300 border-b-amber-400"
            }`}
            style={{ fontFamily: "'Fredoka', sans-serif" }}
          >
            <Volume2
              size={isLg ? 15 : 12}
              className={
                isSpeaking
                  ? "text-white motion-safe:animate-bounce shrink-0"
                  : "text-amber-700 shrink-0"
              }
            />
            <span>{badge.displayLabel}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function PhonicsModule({
  grade,
  voiceGender = "female",
  selectedPublisher = "all",
  onOpenTextbookPicker,
  studentNickname = null,
}: Props) {
  const [activeTab, setActiveTab] = useState<PhonicsTab>(
    grade === 3 ? "alphabet" : "curriculum"
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Alphabet & Stroke Order sub-states
  const [alphabetSubView, setAlphabetSubView] =
    useState<AlphabetSubView>("flashcards");
  const [filterType, setFilterType] = useState<"all" | "vowels" | "consonants">(
    "all"
  );
  const [globalFlipped, setGlobalFlipped] = useState<boolean>(false);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});
  const [activeSpeech, setActiveSpeech] = useState<string | null>(null);
  const [selectedStrokeLetter, setSelectedStrokeLetter] = useState<string>("A");

  // Interactive Practice Lab states (segmented into one activity at a time)
  const [practiceActivity, setPracticeActivity] = useState<"blending" | "quiz">(
    "blending"
  );
  const [practiceRuleIdx, setPracticeRuleIdx] = useState<number>(0);
  const [practiceWordIdx, setPracticeWordIdx] = useState<number>(0);
  const [tappedChunks, setTappedChunks] = useState<Set<number>>(new Set());
  const [blendedSuccess, setBlendedSuccess] = useState<boolean>(false);

  // Sound-Match Quiz states inside Practice Lab
  const [quizTargetIndex, setQuizTargetIndex] = useState<number>(0);
  const [quizSelectedRuleId, setQuizSelectedRuleId] = useState<string | null>(
    null
  );
  const [quizStreak, setQuizStreak] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);

  const UNIFIED_LESSON_STORAGE_PREFIX = "modu-textbook-lesson-g";

  const normalizedPublisher = useMemo(
    () => normalizePublisherForGrade(grade, selectedPublisher),
    [grade, selectedPublisher]
  );

  const textbookLessons = useMemo(() => {
    if (normalizedPublisher === "all") return [];
    const list =
      grade === 6
        ? getGrade6PublisherLessons(normalizedPublisher)
        : grade === 5
        ? getGrade5PublisherLessons(normalizedPublisher)
        : grade === 4
        ? getGrade4PublisherLessons(normalizedPublisher)
        : getPublisherLessons(normalizedPublisher);
    return list.map((l) => ({
      publisherId: normalizedPublisher,
      lesson: l.lesson,
      chipLabel: l.lesson === 0 ? "Hello ABC" : `L${l.lesson}`,
      title: l.title,
      keyWords: l.keyWords,
      phonics: "phonics" in l ? (l as { phonics?: string }).phonics : undefined,
    }));
  }, [grade, normalizedPublisher]);

  // Single-lesson focus state for Textbook Phonics (synced with global saved lesson)
  const [selectedTextbookLesson, setSelectedTextbookLesson] = useState<number | "all">(1);

  useEffect(() => {
    if (textbookLessons.length === 0) {
      setSelectedTextbookLesson("all");
      return;
    }
    let nextLesson: number | null = null;
    try {
      const raw = window.localStorage.getItem(`${UNIFIED_LESSON_STORAGE_PREFIX}${grade}`);
      const parsed = raw && raw !== "all" ? Number(raw) : NaN;
      if (Number.isFinite(parsed) && textbookLessons.some((l) => l.lesson === parsed)) {
        nextLesson = parsed;
      }
    } catch {
      // Ignore storage errors
    }
    if (nextLesson === null) {
      const lessonOne = textbookLessons.find((l) => l.lesson === 1);
      nextLesson = lessonOne ? 1 : textbookLessons[0].lesson;
    }
    setSelectedTextbookLesson(nextLesson);
  }, [grade, normalizedPublisher, textbookLessons]);

  const handleSelectTextbookLesson = (next: number | "all") => {
    setSelectedTextbookLesson(next);
    if (next !== "all") {
      try {
        window.localStorage.setItem(`${UNIFIED_LESSON_STORAGE_PREFIX}${grade}`, String(next));
      } catch {
        // Ignore storage errors
      }
    }
  };

  const isCompactStrokeMode =
    activeTab === "alphabet" &&
    (alphabetSubView === "strokeOrder" || alphabetSubView === "write") &&
    grade <= 4;

  const urlReadyRef = useRef(false);
  const prevGradeRef = useRef<Grade>(grade);

  // Restore sub-tab/mode from URL query params on mount (hydration-safe)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sub = params.get("sub");
    const az = params.get("az");
    const lab = params.get("lab");
    if (sub === "curriculum" || sub === "practice" || (sub === "alphabet" && grade <= 4)) {
      setActiveTab(sub);
    }
    if (az === "flashcards" || az === "strokeOrder" || az === "write") {
      setAlphabetSubView(az);
    }
    if (lab === "blending" || lab === "quiz") {
      setPracticeActivity(lab);
    }
    urlReadyRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist sub-tab selections to URL query params via replaceState
  useEffect(() => {
    if (!urlReadyRef.current || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("tab") !== "phonics") return;
    url.searchParams.set("sub", activeTab);
    if (activeTab === "alphabet") {
      url.searchParams.set("az", alphabetSubView);
    } else {
      url.searchParams.delete("az");
    }
    if (activeTab === "practice") {
      url.searchParams.set("lab", practiceActivity);
    } else {
      url.searchParams.delete("lab");
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [activeTab, alphabetSubView, practiceActivity]);

  // Reset indices when user actually switches Grade (do not clobber URL-restored tabs on mount)
  useEffect(() => {
    if (prevGradeRef.current === grade) return;
    prevGradeRef.current = grade;

    setSelectedCategory("all");
    setPracticeRuleIdx(0);
    setPracticeWordIdx(0);
    setTappedChunks(new Set());
    setBlendedSuccess(false);
    setQuizTargetIndex(0);
    setQuizSelectedRuleId(null);

    if (grade > 4 && activeTab === "alphabet") {
      setActiveTab("curriculum");
    }
  }, [grade, activeTab]);

  const theme = GRADE_PHONICS_THEMES[grade];
  const categories = GRADE_PHONICS_CATEGORIES[grade];

  const bannerCopy = useMemo(() => {
    if (activeTab === "alphabet" && alphabetSubView === "flashcards") {
      return {
        icon: "🔤",
        tag:
          grade === 3
            ? "2022 개정 [4영03-01] 알파벳 대·소문자를 식별하고 소리 익히기"
            : "2022 개정 초등 4학년 · 알파벳 음가와 대표 단어 복습",
        title: tGrade(
          grade,
          "A~Z 알파벳 카드 & 파닉스 소리",
          "A–Z Alphabet Cards · 알파벳 & 파닉스 소리",
          "A–Z Alphabet Flashcards & Sounds"
        ),
        subtitle: tGrade(
          grade,
          "카드를 눌러 A부터 Z까지 알파벳 이름과 파닉스 대표 단어 소리를 들어봐요!",
          "Tap each card to review A–Z letter names and phonics sounds! 카드를 뒤집어 소리를 확인해요.",
          "Tap any card to hear A–Z letter names and phonics sounds."
        ),
      };
    }

    if (activeTab === "alphabet" && alphabetSubView === "write") {
      return {
        icon: "✏️",
        tag: "2022 개정 [4영04-01] 알파벳 대·소문자를 바른 획순으로 쓰기",
        title: tGrade(
          grade,
          "알파벳 쓰기",
          "Alphabet Writing · 알파벳 쓰기",
          "Alphabet Tracing"
        ),
        subtitle: tGrade(
          grade,
          "번호 점을 순서대로 누르거나 손가락으로 따라 그리며 A~Z를 써 봐요!",
          "Tap the numbered dots or trace with your finger to write A–Z!",
          "Tap the numbered dots or trace with your finger to write each letter."
        ),
      };
    }

    if (activeTab === "alphabet" && alphabetSubView === "strokeOrder") {
      return {
        icon: "✏️",
        tag:
          grade === 3
            ? "2022 개정 [4영04-01] 알파벳 대·소문자를 바른 획순으로 쓰기"
            : "2022 개정 초등 4학년 · 4선 노트에 대·소문자 바르게 쓰기",
        title: tGrade(
          grade,
          "A~Z 대·소문자 쓰는 순서 (획순)",
          "A–Z Stroke Order · 대·소문자 획순 연습",
          "A–Z Letter Stroke Order Guide"
        ),
        subtitle: tGrade(
          grade,
          "알파벳을 고르고 그림을 눌러 4선 노트 위에서 쓰는 순서와 방향을 따라 해봐요!",
          "Pick a letter and tap the guide to watch each stroke! 4선 위에서 바른 획순을 연습해요.",
          "Select any letter and tap the diagram to watch each stroke step by step."
        ),
      };
    }

    if (activeTab === "practice") {
      return {
        icon: "🧩",
        tag: theme.curriculumStandardTag,
        title: tGrade(
          grade,
          "3학년 블렌딩 & 소리 실습",
          `Grade ${grade} Sound Lab · ${grade}학년 블렌딩 & 소리 실습`,
          "6th Grade Word Parts Practice"
        ),
        subtitle: tGrade(
          grade,
          "소리 조각 타일을 차례대로 눌러 단어를 완성하고, 발음을 듣고 알맞은 파닉스 규칙을 찾아봐요!",
          "Tap sound chunks in order to blend words, then listen and match the phonics pattern! 소리 조각 합치기와 패턴 퀴즈를 해봐요.",
          "Tap word chunks in order to build words, then test your ear with the pattern quiz!"
        ),
      };
    }

    return {
      icon: "🔤",
      tag: theme.curriculumStandardTag,
      title: tGrade(
        grade,
        theme.badgeTitleKo,
        theme.badgeTitleBilingual,
        theme.badgeTitleEn
      ),
      subtitle: tGrade(
        grade,
        theme.subtitleKo,
        theme.subtitleBilingual,
        theme.subtitleEn
      ),
    };
  }, [activeTab, alphabetSubView, grade, theme]);
  const allGradeRules = useMemo(
    () => getPhonicsRulesForGrade(grade, "all"),
    [grade]
  );
  const filteredRules = useMemo(
    () => getPhonicsRulesForGrade(grade, selectedCategory),
    [grade, selectedCategory]
  );

  // Flatten all example words with their parent rule for the Sound-Match Quiz
  const quizQuestions = useMemo(() => {
    const list: { rule: PhonicsRuleCard; example: PhonicsWordExample }[] = [];
    allGradeRules.forEach((rule) => {
      rule.examples.forEach((ex) => {
        list.push({ rule, example: ex });
      });
    });
    return list;
  }, [allGradeRules]);

  const currentQuizItem =
    quizQuestions[quizTargetIndex % Math.max(1, quizQuestions.length)] || null;

  const quizRuleOptions = useMemo(() => {
    if (!currentQuizItem) return [];
    const others = allGradeRules.filter(
      (r) => r.id !== currentQuizItem.rule.id
    );
    return [currentQuizItem.rule, ...others.slice(0, 3)].sort((a, b) =>
      a.id.localeCompare(b.id)
    );
  }, [allGradeRules, currentQuizItem]);

  // Sync all alphabet cards when global deck flip is toggled
  useEffect(() => {
    const nextState: Record<string, boolean> = {};
    alphabet.forEach((letter) => {
      nextState[letter] = globalFlipped;
    });
    setFlippedCards(nextState);
  }, [globalFlipped]);

  const toggleSingleCard = (letter: string) => {
    setFlippedCards((prev) => ({
      ...prev,
      [letter]: !prev[letter],
    }));
  };

  const speak = useCallback(
    (
      text: string,
      id: string,
      e?: React.MouseEvent,
      extraOptions?: Partial<SpeakOptions>
    ) => {
      e?.stopPropagation();
      setActiveSpeech(id);
      speakText(text, {
        gender: voiceGender,
        rate: 0.86,
        ...extraOptions,
        onEnd: () => setActiveSpeech((cur) => (cur === id ? null : cur)),
        onError: () => setActiveSpeech((cur) => (cur === id ? null : cur)),
      });
    },
    [voiceGender]
  );

  const filteredAlphabet = alphabet.filter((letter) => {
    if (filterType === "vowels") return VOWELS.has(letter);
    if (filterType === "consonants") return !VOWELS.has(letter);
    return true;
  });

  const currentPairStroke =
    ALPHABET_STROKE_ORDER[selectedStrokeLetter] || ALPHABET_STROKE_ORDER["A"];
  const currentLetterIdx = alphabet.indexOf(selectedStrokeLetter);

  // Active word in the Interactive Chunk Blender
  const activePracticeRule =
    allGradeRules[practiceRuleIdx % Math.max(1, allGradeRules.length)];
  const activePracticeExample =
    activePracticeRule?.examples[
      practiceWordIdx % Math.max(1, activePracticeRule.examples.length)
    ];

  const handleTapChunk = (chunkText: string, idx: number) => {
    const cleanChunk = chunkText.replace(/_/g, "").replace(/·/g, "");
    const resolved = resolvePhonemePlayback(cleanChunk);
    speak(resolved.spokenText, `chunk-${idx}`, undefined, resolved.speakOptions);
    setTappedChunks((prev) => {
      const next = new Set(prev);
      next.add(idx);
      if (
        activePracticeExample &&
        next.size >= activePracticeExample.chunks.length
      ) {
        setBlendedSuccess(true);
        setTimeout(() => {
          speak(activePracticeExample.word, "blend-full-auto");
        }, 380);
      }
      return next;
    });
  };

  const handleNextBlendWord = () => {
    setTappedChunks(new Set());
    setBlendedSuccess(false);
    if (!activePracticeRule) return;
    if (practiceWordIdx + 1 < activePracticeRule.examples.length) {
      setPracticeWordIdx((i) => i + 1);
    } else {
      setPracticeWordIdx(0);
      setPracticeRuleIdx((r) => (r + 1) % allGradeRules.length);
    }
  };

  const handleSelectQuizOption = (rule: PhonicsRuleCard) => {
    if (!currentQuizItem || quizSelectedRuleId) return;
    setQuizSelectedRuleId(rule.id);
    speak(currentQuizItem.example.word, `quiz-ans-${rule.id}`);

    playChime(rule.id === currentQuizItem.rule.id ? "ding" : "boop");
    if (rule.id === currentQuizItem.rule.id) {
      setQuizStreak((s) => s + 1);
      setQuizScore((sc) => sc + 20);
      setTimeout(() => {
        setQuizSelectedRuleId(null);
        setQuizTargetIndex((idx) => (idx + 1) % quizQuestions.length);
      }, 1100);
    } else {
      setQuizStreak(0);
      setTimeout(() => {
        setQuizSelectedRuleId(null);
      }, 900);
    }
  };

  return (
    <div className={`${isCompactStrokeMode ? "space-y-2" : "space-y-6"} animate-bounce-in`}>
      {/* ───────────────────────────────────────────────────────────── */}
      {/* Compact Grade-Scaled Pastel Header Banner & Mode Tabs         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div
        className={`${
          isCompactStrokeMode ? "px-4 py-2.5" : "p-5 sm:p-6"
        } rounded-3xl border-2 shadow-xs transition-colors duration-300 ${theme.headerBg}`}
      >
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`${
                isCompactStrokeMode ? "w-11 h-11 text-2xl" : "w-13 h-13 text-3xl"
              } rounded-2xl bg-white/90 border-2 border-white flex items-center justify-center shadow-xs shrink-0`}
            >
              {bannerCopy.icon}
            </div>
            <div className="min-w-0 space-y-0.5">
              <h2
                className={`${
                  isCompactStrokeMode
                    ? "text-xl sm:text-2xl"
                    : "text-2xl sm:text-3xl"
                } font-normal tracking-tight leading-snug break-keep`}
              >
                {bannerCopy.title}
              </h2>
              {!isCompactStrokeMode && (
                <p className="text-sm sm:text-base opacity-90 leading-relaxed break-keep">
                  {bannerCopy.subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Primary Mode Tabs (3rd Grade puts A–Z Alphabet first; 5th & 6th Grade omit A–Z Alphabet) */}
          <div
            className={`grid grid-cols-1 ${
              grade <= 4 ? "sm:grid-cols-3" : "sm:grid-cols-2"
            } gap-2 shrink-0`}
          >
            {grade === 3 && (
              <button
                onClick={() => setActiveTab("alphabet")}
                className={`modu-tactile-btn ${
                  isCompactStrokeMode ? "h-10 text-sm sm:text-[15px]" : "h-11 text-sm sm:text-base"
                } px-4 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer border-2 ${
                  activeTab === "alphabet"
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-white/85 border-white text-slate-800 hover:bg-white"
                }`}
              >
                <Layers size={17} />
                <span>A~Z 알파벳 & 획순</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("curriculum")}
              className={`modu-tactile-btn ${
                isCompactStrokeMode ? "h-10 text-sm sm:text-[15px]" : "h-11 text-sm sm:text-base"
              } px-4 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer border-2 ${
                activeTab === "curriculum"
                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                  : "bg-white/85 border-white text-slate-800 hover:bg-white"
              }`}
            >
              <Sparkles size={17} />
              <span>
                {tGrade(
                  grade,
                  `${grade}학년 파닉스`,
                  `Grade ${grade} Phonics · 파닉스`,
                  "6th Grade Word Parts"
                )}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("practice")}
              className={`modu-tactile-btn ${
                isCompactStrokeMode ? "h-10 text-sm sm:text-[15px]" : "h-11 text-sm sm:text-base"
              } px-4 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer border-2 ${
                activeTab === "practice"
                  ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                  : "bg-white/85 border-white text-slate-800 hover:bg-white"
              }`}
            >
              <Puzzle size={17} />
              <span>
                {tGrade(
                  grade,
                  "블렌딩 & 소리 실습",
                  "Sound Lab · 블렌딩 실습",
                  "Word Parts Practice"
                )}
              </span>
            </button>

            {grade === 4 && (
              <button
                onClick={() => setActiveTab("alphabet")}
                className={`modu-tactile-btn ${
                  isCompactStrokeMode ? "h-10 text-sm sm:text-[15px]" : "h-11 text-sm sm:text-base"
                } px-4 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer border-2 ${
                  activeTab === "alphabet"
                    ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                    : "bg-white/85 border-white text-slate-800 hover:bg-white"
                }`}
              >
                <Layers size={17} />
                <span>A–Z & Strokes · 알파벳/획순</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════════════ */}
      {/* TAB 1: TEXTBOOK-FIRST PHONICS + HELPFUL GRADE PHONICS RULES   */}
      {/* ═════════════════════════════════════════════════════════════ */}
      {activeTab === "curriculum" && (
        <div className="space-y-8">
          {/* Primary Section: Selected Textbook Lesson Phonics */}
          <section className="bg-white rounded-3xl border-2 border-amber-200/90 shadow-xs overflow-hidden">
            <div className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-50/90 via-yellow-50/70 to-orange-50/60 border-b border-amber-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
                  <BookOpen size={20} className="text-amber-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg sm:text-xl font-normal text-slate-900 leading-snug break-keep">
                    {normalizedPublisher === "all"
                      ? `${grade}학년 내 교과서 단원별 파닉스`
                      : `${grade}학년 · ${formatPublisherLabel(grade, normalizedPublisher)} 단원별 파닉스`}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-snug break-keep">
                    {normalizedPublisher === "all"
                      ? "내 교과서를 선택하면 단원별 소리와 핵심 단어가 바로 정리돼요."
                      : tGrade(
                          grade,
                          "단원별 핵심 단어와 목표 소리를 눌러 발음을 들어보세요!",
                          "단원별 목표 소리와 핵심 단어를 눌러 들어보세요! Tap words to listen.",
                          "Tap any lesson word below to practice its sound and pronunciation."
                        )}
                  </p>
                </div>
              </div>

              {onOpenTextbookPicker && (
                <button
                  type="button"
                  onClick={onOpenTextbookPicker}
                  className="modu-tactile-btn h-10 px-4 rounded-xl bg-white hover:bg-amber-50 border-2 border-amber-300 text-xs sm:text-sm text-amber-950 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <BookOpen size={15} />
                  <span>
                    {normalizedPublisher === "all" ? "내 교과서 선택하기" : "교과서 변경"}
                  </span>
                </button>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {normalizedPublisher === "all" ? (
                <div className="rounded-2xl border-2 border-dashed border-amber-200 bg-amber-50/40 px-5 py-7 text-center space-y-3">
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed break-keep">
                    {tGrade(
                      grade,
                      "지금은 전체 보기로 열려 있어요. 상단에서 내 교과서를 고르면 단원별 파닉스를 바로 볼 수 있어요!",
                      "전체 보기 모드예요. 내 교과서를 고르면 단원별 파닉스가 맨 위에 열려요!",
                      "Select your textbook to view lesson-by-lesson phonics right here."
                    )}
                  </p>
                  {onOpenTextbookPicker && (
                    <button
                      type="button"
                      onClick={onOpenTextbookPicker}
                      className="modu-tactile-btn h-11 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white border-2 border-amber-600 text-sm sm:text-base inline-flex items-center gap-2 cursor-pointer"
                    >
                      <BookOpen size={17} />
                      <span>내 교과서 선택하기</span>
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {(() => {
                    const hasPhonicsTags = textbookLessons.some((l) =>
                      Boolean(l.phonics)
                    );
                    const activeLessonIdx =
                      selectedTextbookLesson === "all"
                        ? -1
                        : textbookLessons.findIndex(
                            (l) => l.lesson === selectedTextbookLesson
                          );
                    const activeLesson =
                      activeLessonIdx >= 0
                        ? textbookLessons[activeLessonIdx]
                        : textbookLessons[0] ?? null;
                    const activeWords = activeLesson
                      ? getPhonicsLessonWords(
                          activeLesson.keyWords,
                          activeLesson.phonics
                        )
                      : [];
                    const hasSupplements = activeWords.some(
                      (w) => w.isSupplement
                    );

                    return (
                      <div className="space-y-4">
                        {/* Horizontal Lesson Selector Pill Bar */}
                        {textbookLessons.length > 0 && (
                          <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap no-scrollbar pb-1">
                            {textbookLessons.map((l) => {
                              const isSelected =
                                selectedTextbookLesson === l.lesson;
                              return (
                                <button
                                  key={l.lesson}
                                  type="button"
                                  title={`${l.chipLabel} · ${l.title}`}
                                  onClick={() =>
                                    handleSelectTextbookLesson(l.lesson)
                                  }
                                  className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm cursor-pointer shrink-0 transition-colors ${
                                    isSelected
                                      ? "bg-amber-500 text-white border-amber-600 font-bold shadow-2xs"
                                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300 font-semibold"
                                  }`}
                                >
                                  {l.chipLabel}
                                </button>
                              );
                            })}
                            <button
                              type="button"
                              onClick={() => handleSelectTextbookLesson("all")}
                              className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm cursor-pointer shrink-0 transition-colors ${
                                selectedTextbookLesson === "all"
                                  ? "bg-slate-800 text-white border-slate-900 font-bold shadow-2xs"
                                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100 font-semibold"
                              }`}
                            >
                              전체 보기
                            </button>
                          </div>
                        )}

                        {!hasPhonicsTags &&
                          !(
                            grade === 4 &&
                            normalizedPublisher === "cheonjae-lee"
                          ) && (
                            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed break-keep">
                              이 교과서는 단원별 음가 표기가 별도로 없어 각 단원의 핵심 단어를 눌러 발음을 연습해요.
                            </div>
                          )}

                        {/* Focused Single-Lesson View */}
                        {selectedTextbookLesson !== "all" && activeLesson ? (
                          <div className="rounded-2xl border-2 border-amber-200/80 bg-gradient-to-br from-amber-50/40 via-white to-slate-50/60 p-5 sm:p-6 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-amber-100">
                              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                                <span className="px-3 py-1 rounded-xl bg-amber-500 text-white text-xs sm:text-sm font-bold whitespace-nowrap shadow-2xs">
                                  {activeLesson.chipLabel}
                                </span>
                                <h4
                                  className="text-lg sm:text-xl font-bold text-slate-900 leading-snug font-english"
                                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                                >
                                  {activeLesson.title}
                                </h4>
                              </div>
                              {activeLesson.phonics && (
                                <PhonemeBadgeGroup
                                  phonicsTag={activeLesson.phonics}
                                  scopeId={`single-${activeLesson.publisherId}-${activeLesson.lesson}`}
                                  size="lg"
                                  activeSpeech={activeSpeech}
                                  onPlay={(badge, speechId, e) =>
                                    speak(
                                      badge.spokenText,
                                      speechId,
                                      e,
                                      badge.speakOptions
                                    )
                                  }
                                />
                              )}
                            </div>

                            <div className="space-y-3">
                              <div className="flex flex-wrap gap-2.5">
                                {activeWords.map((item) => {
                                  const sid = `tbph-${activeLesson.publisherId}-${activeLesson.lesson}-${item.word}`;
                                  const isSpk = activeSpeech === sid;
                                  return (
                                    <button
                                      key={item.word}
                                      type="button"
                                      onClick={(e) => speak(item.word, sid, e)}
                                      title={
                                        item.isSupplement
                                          ? "추가 연습 단어 (클릭해서 듣기)"
                                          : "클릭해서 듣기"
                                      }
                                      className={`modu-tactile-btn px-4 py-2.5 rounded-xl border-2 text-base sm:text-lg font-semibold cursor-pointer font-english inline-flex items-center gap-2 transition-colors ${
                                        isSpk
                                          ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                                          : item.isSupplement
                                          ? "bg-rose-50/60 text-slate-800 border-rose-200/90 border-dashed hover:bg-rose-50"
                                          : "bg-white text-slate-800 border-slate-200 hover:bg-amber-50 hover:border-amber-300 shadow-2xs"
                                      }`}
                                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                                    >
                                      <Volume2
                                        size={16}
                                        className={
                                          isSpk
                                            ? "text-white animate-bounce"
                                            : "text-amber-600"
                                        }
                                      />
                                      <HighlightedPhonicsWord
                                        word={item.word}
                                        highlights={item.highlights}
                                        isSpeaking={isSpk}
                                      />
                                    </button>
                                  );
                                })}
                              </div>

                              {hasSupplements && (
                                <p className="text-xs text-slate-500 break-keep">
                                  점선 테두리는 같은 소리를 연습하는 추가 단어예요.
                                </p>
                              )}
                            </div>

                            {/* Prev / Next Lesson Controls */}
                            <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-amber-100">
                              <button
                                type="button"
                                disabled={activeLessonIdx <= 0}
                                onClick={() => {
                                  if (activeLessonIdx > 0) {
                                    handleSelectTextbookLesson(
                                      textbookLessons[activeLessonIdx - 1]
                                        .lesson
                                    );
                                  }
                                }}
                                className="h-10 px-3.5 sm:px-4 rounded-xl bg-white hover:bg-amber-50 border-2 border-slate-200 hover:border-amber-300 text-xs sm:text-sm font-bold text-slate-700 disabled:opacity-40 disabled:hover:bg-white disabled:hover:border-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                              >
                                <ChevronLeft size={16} />
                                <span>이전 단원</span>
                              </button>

                              <span className="text-xs sm:text-sm font-bold text-slate-500">
                                {activeLessonIdx + 1} / {textbookLessons.length}
                              </span>

                              <button
                                type="button"
                                disabled={
                                  activeLessonIdx < 0 ||
                                  activeLessonIdx >= textbookLessons.length - 1
                                }
                                onClick={() => {
                                  if (
                                    activeLessonIdx >= 0 &&
                                    activeLessonIdx < textbookLessons.length - 1
                                  ) {
                                    handleSelectTextbookLesson(
                                      textbookLessons[activeLessonIdx + 1]
                                        .lesson
                                    );
                                  }
                                }}
                                className="h-10 px-3.5 sm:px-4 rounded-xl bg-amber-500 hover:bg-amber-600 border-2 border-amber-600 text-xs sm:text-sm font-bold text-white disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-colors whitespace-nowrap shadow-2xs"
                              >
                                <span>다음 단원</span>
                                <ChevronRight size={16} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* All-Lessons Overview Grid */
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                            {textbookLessons.map((l) => (
                              <div
                                key={`${l.publisherId}-${l.lesson}`}
                                className="rounded-2xl border-2 border-slate-200/80 bg-slate-50/50 p-4 space-y-2.5"
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSelectTextbookLesson(l.lesson)
                                    }
                                    className="text-left text-sm font-normal text-slate-900 hover:text-amber-700 leading-snug break-keep cursor-pointer"
                                  >
                                    <span className="inline-block mr-1.5 px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-xs text-amber-800 whitespace-nowrap">
                                      {l.chipLabel}
                                    </span>
                                    {l.title}
                                  </button>
                                  {l.phonics && (
                                    <PhonemeBadgeGroup
                                      phonicsTag={l.phonics}
                                      scopeId={`all-${l.publisherId}-${l.lesson}`}
                                      size="sm"
                                      activeSpeech={activeSpeech}
                                      onPlay={(badge, speechId, e) =>
                                        speak(
                                          badge.spokenText,
                                          speechId,
                                          e,
                                          badge.speakOptions
                                        )
                                      }
                                    />
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {getPhonicsLessonWords(
                                    l.keyWords,
                                    l.phonics
                                  ).map((item) => {
                                    const sid = `tbph-${l.publisherId}-${l.lesson}-${item.word}`;
                                    const isSpk = activeSpeech === sid;
                                    return (
                                      <button
                                        key={item.word}
                                        type="button"
                                        onClick={(e) => speak(item.word, sid, e)}
                                        title={
                                          item.isSupplement
                                            ? "추가 연습 단어 (클릭해서 듣기)"
                                            : "클릭해서 듣기"
                                        }
                                        className={`px-2.5 py-1 rounded-lg border text-xs sm:text-[13px] font-semibold cursor-pointer font-english transition-colors ${
                                          isSpk
                                            ? "bg-amber-500 text-white border-amber-600"
                                            : item.isSupplement
                                            ? "bg-rose-50/60 text-slate-700 border-rose-200/80 border-dashed hover:bg-rose-50"
                                            : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
                                        }`}
                                        style={{
                                          fontFamily: "'Fredoka', sans-serif",
                                        }}
                                      >
                                        <HighlightedPhonicsWord
                                          word={item.word}
                                          highlights={item.highlights}
                                          isSpeaking={isSpk}
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {grade === 4 && normalizedPublisher === "cheonjae-lee" && (
                    <div className="pt-2 space-y-2.5">
                      <div className="text-xs sm:text-sm font-bold text-orange-800">
                        Sound World (천재(이) 부록 음가 모음)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        {GRADE4_SOUND_WORLDS.map((sw) => (
                          <div
                            key={sw.id}
                            className="rounded-2xl border-2 border-orange-200/80 bg-orange-50/50 p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-bold text-orange-800 whitespace-nowrap">
                                {sw.unit}
                              </span>
                              <PhonemeBadgeGroup
                                phonicsTag={sw.phonics}
                                scopeId={`sw-${sw.id}`}
                                size="sm"
                                activeSpeech={activeSpeech}
                                onPlay={(badge, speechId, e) =>
                                  speak(
                                    badge.spokenText,
                                    speechId,
                                    e,
                                    badge.speakOptions
                                  )
                                }
                              />
                            </div>
                            <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed break-keep">
                              {sw.noteKo}
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {Array.from(new Set(sw.sampleWords)).map(
                                (w, wi) => {
                                  const sid = `g4sw-${sw.id}-${w}-${wi}`;
                                  const isSpk = activeSpeech === sid;
                                  const highlights = findPhonicsHighlightRanges(
                                    w,
                                    sw.phonics
                                  );
                                  return (
                                    <button
                                      key={`${w}-${wi}`}
                                      type="button"
                                      onClick={(e) => speak(w, sid, e)}
                                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer font-english ${
                                        isSpk
                                          ? "bg-amber-500 text-white border-amber-600"
                                          : "bg-white text-slate-800 border-orange-200 hover:bg-amber-50"
                                      }`}
                                      style={{
                                        fontFamily: "'Fredoka', sans-serif",
                                      }}
                                    >
                                      <HighlightedPhonicsWord
                                        word={w}
                                        highlights={highlights}
                                        isSpeaking={isSpk}
                                      />
                                    </button>
                                  );
                                }
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Secondary Section: Helpful Phonics Rules for Active Grade */}
          <section className="space-y-5 pt-2 border-t-2 border-dashed border-amber-200/80">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pt-4">
              <div className="space-y-1">
                <h3 className="text-xl sm:text-2xl font-normal text-slate-900 leading-snug break-keep">
                  Helpful Phonics for Grade {grade}! · {grade}학년 필수 파닉스
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed break-keep">
                  {tGrade(
                    grade,
                    "교과서 단어를 쉽게 읽는 데 꼭 도움이 되는 대표 규칙들을 모았어요.",
                    "교과서 외에 꼭 알아두면 좋은 대표 파닉스 규칙을 주제별로 살펴보세요.",
                    "Core phonics & word-part patterns that help you read new English words faster."
                  )}
                </p>
              </div>
            </div>

            {/* Category Filter Pills scoped to Secondary Grade Rules Section */}
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCategory(cat.key)}
                    className={`modu-tactile-btn h-10 px-4 rounded-xl text-sm sm:text-[15px] flex items-center gap-1.5 border-2 cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? theme.pillActive
                        : "bg-white border-slate-200 text-slate-700 hover:bg-amber-50 hover:border-amber-200"
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>
                      {tGrade(
                        grade,
                        cat.labelKo,
                        cat.labelBilingual,
                        cat.labelEn
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-7">
            {filteredRules.map((rule) => {
            const isRuleSpeaking = activeSpeech === `rule-${rule.id}`;
            return (
              <div
                key={rule.id}
                className={`modu-card-lift bg-white rounded-3xl border-2 p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6 ${theme.cardBorder}`}
              >
                {/* Top Section: Clean Pattern Pill + Listen Button, Full-Width Title & Explanation */}
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            speak(
                              rule.examples.map((e) => e.word).join(", "),
                              `rule-${rule.id}`,
                              undefined,
                              {
                                sequenceWords: rule.examples.map((e) => e.word),
                              }
                            )
                          }
                          className={`px-4 py-1.5 rounded-2xl border-2 cursor-pointer inline-flex items-center justify-center whitespace-nowrap transition-transform hover:scale-103 font-english ${theme.cardAccentBg}`}
                          style={{ fontFamily: "'Fredoka', sans-serif" }}
                          title="클릭하여 대표 단어 발음 연속 듣기"
                        >
                          <span
                            className={`text-lg sm:text-xl font-bold tracking-tight leading-none ${theme.cardAccentText}`}
                          >
                            {rule.pattern}
                          </span>
                        </button>
                        <span className="px-2.5 py-1 rounded-xl bg-slate-100/90 border border-slate-200/80 text-xs sm:text-sm text-slate-600 break-keep">
                          {tGrade(
                            grade,
                            rule.soundCueKo,
                            `${rule.soundCueKo}`,
                            rule.soundCueEn
                          )}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          speak(
                            rule.examples.map((e) => e.word).join(", "),
                            `rule-${rule.id}`,
                            undefined,
                            {
                              sequenceWords: rule.examples.map((e) => e.word),
                            }
                          )
                        }
                        className={`modu-tactile-btn h-10 px-3.5 rounded-xl border-2 flex items-center gap-1.5 text-xs sm:text-sm cursor-pointer shrink-0 whitespace-nowrap ${
                          isRuleSpeaking
                            ? "bg-amber-500 text-white border-amber-600"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
                        }`}
                      >
                        <Volume2
                          size={16}
                          className={isRuleSpeaking ? "motion-safe:animate-bounce" : ""}
                        />
                        <span>
                          {tGrade(
                            grade,
                            "소리 먼저 듣기",
                            "Listen First · 듣기",
                            "Listen First"
                          )}
                        </span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl sm:text-2xl font-normal text-slate-900 tracking-tight break-keep">
                        {tGrade(
                          grade,
                          rule.titleKo,
                          `${rule.titleKo} · ${rule.titleEn}`,
                          rule.titleEn
                        )}
                      </h3>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed break-keep">
                        {tGrade(
                          grade,
                          rule.ruleKo,
                          rule.ruleKo,
                          `${rule.ruleEn} (${rule.ruleKo})`
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Interactive Segmented Word Cards (3 Words per Rule, Aligned Rows) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    {rule.examples.map((ex) => {
                      const speakId = `ex-${rule.id}-${ex.word}`;
                      const isSpeakingWord = activeSpeech === speakId;

                      return (
                        <button
                          key={ex.word}
                          type="button"
                          onClick={() =>
                            speak(
                              ex.ttsChant || ex.word,
                              speakId,
                              undefined,
                              ex.ttsChant
                                ? {
                                    phonicsKind: "rule-chant",
                                    phonicsSlug: ex.ttsChant,
                                  }
                                : undefined
                            )
                          }
                          className={`modu-tactile-btn p-4 rounded-2xl border-2 text-left flex flex-col gap-3 h-full cursor-pointer ${
                            isSpeakingWord
                              ? "bg-amber-50/90 border-amber-400 ring-2 ring-amber-200"
                              : "bg-slate-50/75 border-slate-200/90 hover:bg-white hover:border-amber-300"
                          }`}
                        >
                          {/* Top Row: Emoji + Listen Chip */}
                          <div className="flex items-center justify-between w-full">
                            <span className="text-3xl leading-none">{ex.emoji}</span>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-amber-700 text-xs shadow-2xs whitespace-nowrap">
                              <Volume2
                                size={13}
                                className={
                                  isSpeakingWord ? "motion-safe:animate-bounce" : ""
                                }
                              />
                              <span>
                                {tGrade(grade, "듣기", "Listen", "Listen")}
                              </span>
                            </span>
                          </div>

                          {/* Segmented Phonics / Morpheme Chunks (Aligned across cards) */}
                          <div
                            className="flex items-center flex-wrap gap-1.5 font-english"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {ex.chunks.map((chunk, cIdx) => {
                              const isTarget = cIdx === ex.highlightIndex;
                              return (
                                <span
                                  key={`${ex.word}-chunk-${cIdx}`}
                                  className={`px-2.5 py-0.5 rounded-lg text-base sm:text-lg font-bold tracking-wide ${
                                    isTarget
                                      ? theme.chunkHighlightBg
                                      : "bg-white text-slate-800 border border-slate-200"
                                  }`}
                                >
                                  {chunk}
                                </span>
                              );
                            })}
                          </div>

                          {/* Stacked English Word + Full-Width Korean Meaning (No Cramped Columns) */}
                          <div className="space-y-0.5">
                            <div
                              className="text-xl sm:text-2xl font-bold text-slate-900 font-english leading-tight"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {ex.word}
                            </div>
                            <div
                              className="text-sm sm:text-base font-bold text-slate-600 font-korean leading-snug break-keep"
                              style={{
                                fontFamily: "'Poor Story', sans-serif",
                              }}
                            >
                              {ex.meaningKo}
                            </div>
                          </div>

                          {/* Friendly Korean EFL Pronunciation Guide (Pinned neatly to bottom) */}
                          <div className="mt-auto w-full text-xs text-amber-900/90 bg-amber-50/90 border border-amber-200/70 px-2.5 py-1.5 rounded-xl leading-snug break-keep">
                            🗣️ {ex.pronunciationKo}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
          </div>
          </section>
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════ */}
      {/* TAB 2: INTERACTIVE SOUND & BLENDING PRACTICE LAB (1 at a time)*/}
      {/* ═════════════════════════════════════════════════════════════ */}
      {activeTab === "practice" && (
        <div className="max-w-3xl mx-auto space-y-5">
          {/* Segmented Activity Switcher */}
          <div className="bg-white p-2 rounded-2xl border-2 border-amber-200/90 shadow-xs grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPracticeActivity("blending")}
              className={`modu-tactile-btn h-11 px-3 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer border-2 whitespace-nowrap ${
                practiceActivity === "blending"
                  ? "bg-amber-400 text-amber-950 border-amber-500 shadow-2xs"
                  : "bg-amber-50/50 border-transparent text-slate-600 hover:bg-amber-50"
              }`}
            >
              <Puzzle size={17} />
              <span>
                {tGrade(
                  grade,
                  "실습 1 · 소리 조각 합치기",
                  "Step-by-Step Blending",
                  "Activity 1 · Chunk Blender"
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPracticeActivity("quiz")}
              className={`modu-tactile-btn h-11 px-3 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer border-2 whitespace-nowrap ${
                practiceActivity === "quiz"
                  ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                  : "bg-indigo-50/40 border-transparent text-slate-600 hover:bg-indigo-50"
              }`}
            >
              <Headphones size={17} />
              <span>
                {tGrade(
                  grade,
                  "실습 2 · 소리 듣고 패턴 찾기",
                  "Sound & Pattern Match",
                  "Activity 2 · Ear Quiz"
                )}
              </span>
            </button>
          </div>

          {/* Exercise 1: Interactive Step-by-Step Chunk Blender */}
          {practiceActivity === "blending" &&
            activePracticeRule &&
            activePracticeExample && (
            <div
              className={`bg-white rounded-3xl border-2 p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6 ${theme.cardBorder}`}
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-xl border text-sm bg-amber-50 border-amber-200 text-amber-900">
                  <Puzzle size={16} />
                  <span>
                    {tGrade(
                      grade,
                      "실습 1 · 소리 조각 합치기 (Blending)",
                      "Activity 1 · Step-by-Step Blending",
                      "Activity 1 · Interactive Phoneme & Morpheme Blender"
                    )}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-normal text-slate-900">
                  {tGrade(
                    grade,
                    "조각 타일을 순서대로 눌러 단어를 완성해 보세요!",
                    "Tap each sound tile in order to blend the word!",
                    "Tap each chunk to hear its sound and blend the complete word!"
                  )}
                </h3>
              </div>

              {/* Target Word Visual & Chunk Tiles */}
              <div className="bg-slate-50/80 border-2 border-slate-200/80 rounded-3xl p-6 text-center space-y-5">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <span className="text-5xl">{activePracticeExample.emoji}</span>
                    <div className="text-left">
                      <span className="text-xs px-2.5 py-0.5 rounded-lg bg-white border border-slate-200 text-slate-600">
                        {activePracticeRule.pattern} ({activePracticeRule.soundCueKo})
                      </span>
                      <div
                        className="text-2xl sm:text-3xl font-bold text-slate-800 mt-1 font-korean"
                        style={{ fontFamily: "'Poor Story', sans-serif" }}
                      >
                        뜻: {activePracticeExample.meaningKo}
                      </div>
                      <div className="text-xs sm:text-sm text-amber-900 mt-0.5">
                        🗣️ 발음 힌트: {activePracticeExample.pronunciationKo}
                      </div>
                    </div>
                  </div>

                  {/* Audio-First Listen Button */}
                  <button
                    type="button"
                    onClick={() =>
                      speak(
                        activePracticeExample.ttsChant ||
                          activePracticeExample.word,
                        "blend-listen-first",
                        undefined,
                        activePracticeExample.ttsChant
                          ? {
                              phonicsKind: "rule-chant",
                              phonicsSlug: activePracticeExample.ttsChant,
                            }
                          : undefined
                      )
                    }
                    className="modu-tactile-btn h-11 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-amber-950 border-2 border-amber-500 text-sm sm:text-base flex items-center gap-2 cursor-pointer shadow-2xs"
                  >
                    <Volume2 size={18} />
                    <span>🔊 소리 먼저 듣기</span>
                  </button>
                </div>

                {/* Clickable Sound Chunks */}
                <div className="flex items-center justify-center flex-wrap gap-3 py-2">
                  {activePracticeExample.chunks.map((chunk, idx) => {
                    const isTapped = tappedChunks.has(idx);
                    const isHighlight =
                      idx === activePracticeExample.highlightIndex;
                    return (
                      <button
                        key={`blend-tile-${idx}`}
                        type="button"
                        onClick={() => handleTapChunk(chunk, idx)}
                        className={`modu-tactile-btn min-w-[88px] px-6 py-4 rounded-2xl border-2 text-2xl sm:text-3xl font-bold cursor-pointer font-english transition-all ${
                          activeSpeech === `chunk-${idx}` ? "ring-4 ring-amber-300 animate-pulse " : ""
                        }${
                          isTapped
                            ? `${theme.chunkHighlightBg} border-transparent shadow-md scale-105`
                            : isHighlight
                            ? `${theme.cardAccentBg} ${theme.cardAccentText}`
                            : "bg-white text-slate-800 border-slate-300 hover:border-amber-400"
                        }`}
                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                      >
                        {chunk}
                      </button>
                    );
                  })}
                </div>

                {/* Blended Full Word Result */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      speak(activePracticeExample.word, "blend-full-manual")
                    }
                    className={`modu-tactile-btn mx-auto px-6 py-3 rounded-2xl border-2 flex items-center justify-center gap-3 cursor-pointer ${
                      blendedSuccess
                        ? "bg-emerald-500 text-white border-emerald-600 shadow-md"
                        : "bg-white text-slate-800 border-slate-200 hover:border-amber-300"
                    }`}
                  >
                    <Volume2 size={22} />
                    <span
                      className="text-2xl sm:text-3xl font-bold font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {activePracticeExample.word}
                    </span>
                    {blendedSuccess && <Check size={22} strokeWidth={3} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-500">
                  {blendedSuccess
                    ? tGrade(
                        grade,
                        "참 잘했어요! 조각이 하나로 합쳐졌어요! 🎉",
                        "Awesome blending! 참 잘했어요! 🎉",
                        "Great job! You blended all chunks!"
                      )
                    : tGrade(
                        grade,
                        `조각 ${tappedChunks.size} / ${activePracticeExample.chunks.length}개 터치됨`,
                        `${tappedChunks.size} / ${activePracticeExample.chunks.length} Chunks Tapped`,
                        `${tappedChunks.size} / ${activePracticeExample.chunks.length} Chunks Activated`
                      )}
                </span>

                <button
                  type="button"
                  onClick={handleNextBlendWord}
                  className={`modu-tactile-btn h-12 px-5 rounded-xl text-base flex items-center gap-2 cursor-pointer shadow-xs ${theme.ctaBtnBg}`}
                >
                  <span>
                    {tGrade(
                      grade,
                      "다음 단어 블렌딩",
                      "Next Word · 다음 단어",
                      "Next Word"
                    )}
                  </span>
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}

          {/* Exercise 2: Sound-Pattern Ear Training Challenge */}
          {practiceActivity === "quiz" && currentQuizItem && (
            <div
              className={`bg-white rounded-3xl border-2 p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6 ${theme.cardBorder}`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-xl border text-sm bg-indigo-50 border-indigo-200 text-indigo-900">
                  <Headphones size={16} />
                  <span>
                    {tGrade(
                      grade,
                      "실습 2 · 소리 듣고 패턴 찾기",
                      "Activity 2 · Sound & Pattern Match",
                      "Activity 2 · Phoneme / Morpheme Ear Quiz"
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                    ⭐ {quizScore}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 text-sm">
                    🔥 {quizStreak}연속
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl sm:text-3xl font-normal text-slate-900">
                  {tGrade(
                    grade,
                    "단어 소리를 듣고 어떤 파닉스 규칙이 들어있는지 골라보세요!",
                    "Listen to the word and pick its matching phonics pattern!",
                    "Listen and identify the target phonics or root pattern!"
                  )}
                </h3>
              </div>

              {/* Prompt Card */}
              <div className="bg-slate-50/80 border-2 border-slate-200/80 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="text-5xl">
                    {currentQuizItem.example.emoji}
                  </span>
                  <div>
                    <div
                      className="text-3xl font-bold text-slate-900 font-english"
                      style={{ fontFamily: "'Fredoka', sans-serif" }}
                    >
                      {currentQuizItem.example.word}
                    </div>
                    <div
                      className="text-xl font-bold text-slate-600 font-korean"
                      style={{ fontFamily: "'Poor Story', sans-serif" }}
                    >
                      {currentQuizItem.example.meaningKo}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    speak(currentQuizItem.example.word, "quiz-prompt-audio")
                  }
                  className="modu-tactile-btn h-12 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-base flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Volume2 size={20} />
                  <span>
                    {tGrade(grade, "발음 듣기", "Listen · 듣기", "Play Audio")}
                  </span>
                </button>
              </div>

              {/* Pattern Choices from Active Grade */}
              <div className="grid grid-cols-2 gap-3">
                {quizRuleOptions.map((ruleOpt) => {
                  const isTarget = ruleOpt.id === currentQuizItem.rule.id;
                  const isChosen = quizSelectedRuleId === ruleOpt.id;
                  const showCorrect = isChosen && isTarget;
                  const showWrong = isChosen && !isTarget;

                  return (
                    <button
                      key={`quiz-opt-${ruleOpt.id}`}
                      type="button"
                      onClick={() => handleSelectQuizOption(ruleOpt)}
                      className={`modu-tactile-btn p-4 rounded-2xl border-2 text-left flex flex-col justify-between gap-1 cursor-pointer ${
                        showCorrect
                          ? "bg-emerald-500 text-white border-emerald-600 shadow-md"
                          : showWrong
                          ? "bg-rose-100 text-rose-900 border-rose-400"
                          : "bg-white hover:bg-amber-50/50 text-slate-800 border-slate-200 hover:border-amber-300"
                      }`}
                    >
                      <span
                        className="text-xl sm:text-2xl font-bold font-english"
                        style={{ fontFamily: "'Fredoka', sans-serif" }}
                      >
                        {ruleOpt.pattern}
                      </span>
                      <span
                        className={`text-xs sm:text-sm ${
                          showCorrect ? "text-emerald-50" : "text-slate-500"
                        }`}
                      >
                        {tGrade(
                          grade,
                          ruleOpt.titleKo,
                          ruleOpt.soundCueKo,
                          ruleOpt.titleEn
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═════════════════════════════════════════════════════════════ */}
      {/* TAB 3: A–Z ALPHABET FLASHCARDS & STROKE ORDER GUIDE (Gr 3–4)  */}
      {/* ═════════════════════════════════════════════════════════════ */}
      {activeTab === "alphabet" && grade <= 4 && (
        <div className={isCompactStrokeMode ? "space-y-2" : "space-y-6"}>
          {/* Sub-Bar for A–Z Cards vs Stroke Order */}
          <div
            className={`bg-white ${
              isCompactStrokeMode ? "px-3.5 py-2" : "p-5 sm:p-6"
            } rounded-3xl border border-amber-200 shadow-xs flex flex-wrap items-center justify-between gap-2.5`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setAlphabetSubView("flashcards")}
                className={`modu-tactile-btn ${isCompactStrokeMode ? "h-9 px-3.5" : "h-11 px-4"} rounded-xl text-sm sm:text-base flex items-center gap-2 cursor-pointer border-2 ${
                  alphabetSubView === "flashcards"
                    ? "bg-amber-400 text-amber-950 border-amber-500 shadow-2xs"
                    : "bg-amber-50/70 border-amber-200 text-slate-700"
                }`}
              >
                <Layers size={17} />
                <span>
                  {tGrade(
                    grade,
                    "A~Z 알파벳 3D 카드",
                    "A–Z 3D Cards · 알파벳 카드",
                    "A–Z 3D Flashcards"
                  )}
                </span>
              </button>
              <button
                onClick={() => setAlphabetSubView("write")}
                className={`modu-tactile-btn ${isCompactStrokeMode ? "h-9 px-3.5" : "h-11 px-4"} rounded-xl text-sm sm:text-base flex items-center gap-2 cursor-pointer border-2 ${
                  alphabetSubView === "write"
                    ? "bg-emerald-500 text-white border-emerald-600 shadow-2xs"
                    : grade === 3
                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100"
                    : "bg-amber-50/70 border-amber-200 text-slate-700"
                }`}
              >
                <PenTool size={17} />
                <span>알파벳 쓰기</span>
                {grade === 3 && alphabetSubView !== "write" && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-500 text-white text-[10px] font-bold leading-none">
                    NEW
                  </span>
                )}
              </button>
              <button
                onClick={() => setAlphabetSubView("strokeOrder")}
                className={`modu-tactile-btn ${isCompactStrokeMode ? "h-9 px-3.5" : "h-11 px-4"} rounded-xl text-sm sm:text-base flex items-center gap-2 cursor-pointer border-2 ${
                  alphabetSubView === "strokeOrder"
                    ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                    : "bg-amber-50/70 border-amber-200 text-slate-700"
                }`}
              >
                <PenTool size={17} />
                <span>
                  {tGrade(
                    grade,
                    "대·소문자 쓰는 순서 (A~Z)",
                    "Stroke Order · 획순 연습",
                    "A–Z Stroke Order Guide"
                  )}
                </span>
              </button>
            </div>

            {alphabetSubView === "flashcards" && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setFilterType("all")}
                  className={`h-10 px-3.5 rounded-xl text-sm cursor-pointer border-2 ${
                    filterType === "all"
                      ? "bg-amber-400 text-amber-950 border-amber-500"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  전체 (26)
                </button>
                <button
                  onClick={() => setFilterType("vowels")}
                  className={`h-10 px-3.5 rounded-xl text-sm cursor-pointer border-2 ${
                    filterType === "vowels"
                      ? "bg-amber-400 text-amber-950 border-amber-500"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  모음 (5)
                </button>
                <button
                  onClick={() => setFilterType("consonants")}
                  className={`h-10 px-3.5 rounded-xl text-sm cursor-pointer border-2 ${
                    filterType === "consonants"
                      ? "bg-amber-400 text-amber-950 border-amber-500"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  자음 (21)
                </button>

                <button
                  onClick={() => setGlobalFlipped((prev) => !prev)}
                  className={`h-10 flex items-center gap-1.5 px-3.5 rounded-xl text-sm border-2 cursor-pointer ${
                    globalFlipped
                      ? "bg-amber-500 text-white border-amber-600"
                      : "bg-white text-amber-900 border-amber-300 hover:bg-amber-50"
                  }`}
                >
                  <RotateCw size={15} />
                  <span>
                    {globalFlipped ? "앞면 보기" : "전체 카드 뒤집기"}
                  </span>
                </button>
              </div>
            )}
          </div>

          {alphabetSubView === "flashcards" ? (
            <div className="space-y-4">
              {filterType !== "all" && (() => {
                const guide =
                  filterType === "vowels"
                    ? {
                        boxClass:
                          "bg-rose-50/90 border-2 border-rose-200 text-rose-950",
                        chipClass:
                          "bg-white/90 border border-rose-200 text-rose-800",
                        heading: "🍯 모음 (Vowel)이란? — A, E, I, O, U (5개)",
                        body: tGrade(
                          grade,
                          "한글의 'ㅏ, ㅔ, ㅣ, ㅗ, ㅓ'처럼 입을 열고 시원하게 소리를 내는 글자예요! 영어 단어에도 한글처럼 모음이 꼭 들어가서 단어를 만들어요.",
                          "한글의 'ㅏ, ㅔ, ㅣ, ㅗ, ㅓ'처럼 입을 열어 소리 내는 5개 글자(A, E, I, O, U)예요! Like Korean vowels, English words need a vowel to make a sound.",
                          "Vowels (A, E, I, O, U) are open sounds like Korean ㅏ, ㅔ, ㅣ, ㅗ, ㅓ that every English word needs."
                        ),
                        example: "예: b(ㅂ) + a(ㅐ) + g(ㄱ) → bag",
                      }
                    : {
                        boxClass:
                          "bg-indigo-50/80 border-2 border-indigo-200 text-indigo-950",
                        chipClass:
                          "bg-white/90 border border-indigo-200 text-indigo-800",
                        heading:
                          "🍯 자음 (Consonant)이란? — 모음 5개를 뺀 나머지 21개",
                        body: tGrade(
                          grade,
                          "한글의 'ㄱ, ㄴ, ㄷ, ㅁ, ㅂ, ㅅ'처럼 입술이나 혀를 써서 내는 글자예요! 모음(A, E, I, O, U)과 만나야 단어 소리가 완성돼요.",
                          "한글의 'ㄱ, ㄴ, ㄷ, ㅁ, ㅂ, ㅅ'처럼 모음(A, E, I, O, U)과 합쳐져 단어를 만드는 21개 글자예요! Consonants team up with vowels to build words.",
                          "Consonants are the other 21 letters—like Korean ㄱ, ㄴ, ㄷ, ㅁ, ㅂ—that combine with vowels to form words."
                        ),
                        example: "예: c(ㅋ) + a(ㅐ) + t(ㅌ) → cat",
                      };

                return (
                  <div
                    className={`rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${guide.boxClass}`}
                  >
                    <div className="space-y-1">
                      <div className="text-sm sm:text-base font-bold break-keep">
                        {guide.heading}
                      </div>
                      <p className="text-xs sm:text-sm opacity-90 leading-relaxed break-keep">
                        {guide.body}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap self-start sm:self-center ${guide.chipClass}`}
                    >
                      {guide.example}
                    </span>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredAlphabet.map((letter) => {
                const data = alphabetData[letter];
                const isFlipped = !!flippedCards[letter];
                const isVowel = VOWELS.has(letter);
                const isSpeakingFront = activeSpeech === `letter-${letter}`;
                const isSpeakingBack = activeSpeech === `phonics-${letter}`;
                const lower = letter.toLowerCase();

                return (
                  <div
                    key={letter}
                    className={`flip-card h-80 cursor-pointer select-none group ${
                      isFlipped ? "flipped" : ""
                    }`}
                    style={{ height: "20rem" }}
                    onClick={() => toggleSingleCard(letter)}
                    title="카드를 클릭하여 3D로 뒤집기"
                  >
                    <div className="flip-card-inner">
                      <div className="flip-card-front bg-white border-2 border-amber-200 hover:border-amber-400 shadow-sm hover:shadow-xl transition-all rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
                        <div className="flex items-center justify-between w-full">
                          <span
                            className={`text-xs sm:text-sm px-3 py-1 rounded-xl border ${
                              isVowel
                                ? "bg-rose-100 text-rose-700 border-rose-200"
                                : "bg-slate-100 text-slate-600 border-slate-200"
                            }`}
                          >
                            {isVowel ? "모음 Vowel" : "자음 Consonant"}
                          </span>
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm text-amber-950/75 bg-amber-50/80 px-3 py-1.5 rounded-xl border border-amber-200/70">
                            <RotateCw size={13} />
                            <span>뒤집기</span>
                          </span>
                        </div>

                        <div
                          className="flex items-baseline justify-center gap-3.5 my-auto font-english"
                          style={{ fontFamily: "'Fredoka', sans-serif" }}
                        >
                          <span className="text-7xl sm:text-8xl font-bold text-amber-500 tracking-tight leading-none">
                            {letter}
                          </span>
                          <span className="text-5xl sm:text-6xl font-semibold text-slate-400 leading-none">
                            {lower}
                          </span>
                        </div>

                        <div className="flex items-center justify-between w-full pt-2.5 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedStrokeLetter(letter);
                              setAlphabetSubView("strokeOrder");
                            }}
                            className="text-xs sm:text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1.5 cursor-pointer"
                          >
                            <PenTool size={14} />
                            <span>획순 보기</span>
                          </button>

                          <button
                            onClick={(e) =>
                              speak(lower, `letter-${letter}`, e, {
                                phonicsKind: "letter",
                                phonicsSlug: lower,
                              })
                            }
                            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                              isSpeakingFront
                                ? "bg-amber-500 text-white shadow-md ring-4 ring-amber-200 scale-105"
                                : "bg-amber-50 text-amber-600 hover:bg-amber-400 hover:text-white border border-amber-200"
                            }`}
                            title={`알파벳 ${letter} 이름 듣기`}
                          >
                            <Volume2
                              size={20}
                              className={
                                isSpeakingFront ? "motion-safe:animate-bounce" : ""
                              }
                            />
                          </button>
                        </div>
                      </div>

                      <div className="flip-card-back bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 text-white shadow-xl rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
                        <div className="flex justify-end w-full text-xs text-white/90">
                          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl transition-colors cursor-pointer">
                            <RotateCw size={13} />
                            <span>뒤집기</span>
                          </span>
                        </div>

                        <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center w-full gap-2.5 py-1">
                          <div
                            className="w-24 h-24 rounded-2xl bg-white/95 border border-white/40 flex items-center justify-center p-3 shadow-sm overflow-hidden"
                            style={{
                              width: "6rem",
                              height: "6rem",
                              minWidth: "6rem",
                              minHeight: "6rem",
                              maxWidth: "6rem",
                              maxHeight: "6rem",
                            }}
                          >
                            <img
                              src={`/icons/${data.icon}`}
                              alt={data.example}
                              className="w-full h-full object-contain pointer-events-none select-none"
                              loading="lazy"
                            />
                          </div>

                          <div className="space-y-1">
                            <div
                              className="text-3xl sm:text-4xl font-bold text-white tracking-wide leading-tight font-english"
                              style={{ fontFamily: "'Fredoka', sans-serif" }}
                            >
                              {data.example.toLowerCase()}
                            </div>
                            <div
                              className="text-lg sm:text-xl font-bold text-yellow-200 font-korean"
                              style={{ fontFamily: "'Poor Story', sans-serif" }}
                            >
                              {data.korean}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between w-full pt-2.5 border-t border-white/20">
                          <span className="text-xs sm:text-sm text-white/90">
                            파닉스 소리 듣기
                          </span>

                          <button
                            onClick={(e) =>
                              speak(data.chantTts, `phonics-${letter}`, e, {
                                phonicsKind: "chant",
                                phonicsSlug: lower,
                              })
                            }
                            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                              isSpeakingBack
                                ? "bg-white text-amber-600 shadow-md ring-4 ring-white/40 scale-105"
                                : "bg-white/20 text-white hover:bg-white hover:text-amber-700"
                            }`}
                          >
                            <Volume2
                              size={20}
                              className={isSpeakingBack ? "motion-safe:animate-bounce" : ""}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          ) : alphabetSubView === "write" ? (
            <LetterTracing
              studentNickname={studentNickname}
              voiceGender={voiceGender}
            />
          ) : (
            <div className="space-y-3 animate-fadeIn">
              {/* Compact 26-Letter Pair Quick Selector Bar (Aa ~ Zz) — No Auto-Play */}
              <div className="bg-white px-4 py-3 rounded-3xl border border-indigo-200/90 shadow-xs space-y-2">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-xs sm:text-sm font-normal text-indigo-950 flex items-center gap-1.5">
                    <PenTool size={15} className="text-indigo-600" />
                    <span>알파벳 선택 (A a ~ Z z)</span>
                  </div>
                  <span className="text-xs text-slate-500">
                    상자를 직접 눌러야 쓰는 순서가 움직여요!
                  </span>
                </div>

                <div className="grid grid-cols-9 sm:grid-cols-13 gap-1">
                  {alphabet.map((lt) => {
                    const isSelected = selectedStrokeLetter === lt;
                    const isVowel = VOWELS.has(lt);
                    return (
                      <button
                        key={lt}
                        onClick={() => setSelectedStrokeLetter(lt)}
                        className={`py-1.5 px-0.5 rounded-lg font-bold text-xs sm:text-[13px] transition-all border flex items-baseline justify-center gap-0.5 cursor-pointer ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-xs scale-105"
                            : isVowel
                            ? "bg-rose-50/70 text-rose-800 border-rose-200/80 hover:bg-rose-100"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50 hover:border-indigo-300"
                        }`}
                      >
                        <span>{lt}</span>
                        <span className="text-[11px] opacity-85">
                          {lt.toLowerCase()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Featured Letter Pair Side-by-Side Capital & Lowercase Stroke Detail */}
              <div className="bg-gradient-to-br from-indigo-50/80 via-white to-sky-50/80 border-2 border-indigo-200 rounded-3xl px-4 sm:px-5 py-3.5 sm:py-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-indigo-100">
                  <div className="flex items-center gap-2.5">
                    <div className="px-3.5 py-1 rounded-2xl bg-indigo-600 text-white font-bold text-2xl tracking-tight shadow-sm flex items-baseline gap-1.5">
                      <span>{currentPairStroke.letter}</span>
                      <span className="text-lg text-indigo-200">
                        {currentPairStroke.lower}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="text-base sm:text-lg font-normal text-slate-900">
                        {currentPairStroke.letter} · {currentPairStroke.lower}{" "}
                        따라 쓰기
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {alphabetData[selectedStrokeLetter].emoji}{" "}
                        <strong className="font-english">
                          {alphabetData[selectedStrokeLetter].example}
                        </strong>{" "}
                        ({alphabetData[selectedStrokeLetter].korean})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() =>
                        speak(
                          selectedStrokeLetter.toLowerCase(),
                          `stroke-speak-${selectedStrokeLetter}`,
                          undefined,
                          {
                            phonicsKind: "letter",
                            phonicsSlug: selectedStrokeLetter.toLowerCase(),
                          }
                        )
                      }
                      className="h-9 px-3 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs sm:text-sm flex items-center gap-1.5 shadow-2xs cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 size={15} />
                      <span>소리 듣기</span>
                    </button>

                    <button
                      onClick={() =>
                        setSelectedStrokeLetter(
                          alphabet[(currentLetterIdx - 1 + 26) % 26]
                        )
                      }
                      className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      onClick={() =>
                        setSelectedStrokeLetter(
                          alphabet[(currentLetterIdx + 1) % 26]
                        )
                      }
                      className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-white rounded-2xl border border-indigo-200/80 p-3.5 sm:p-4 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm sm:text-base font-normal text-indigo-950">
                        <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 text-xs">
                          대문자
                        </span>
                        <span className="text-lg font-bold font-english">
                          {currentPairStroke.letter}
                        </span>
                      </span>
                      <span className="text-xs text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                        {currentPairStroke.upperStroke.strokesCount}획
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
                      <div className="sm:col-span-6 bg-slate-50/70 border-2 border-dashed border-indigo-200 rounded-2xl p-2.5 flex flex-col items-center justify-center">
                        <StrokeBox
                          key={`upper-${currentPairStroke.letter}`}
                          strokeData={currentPairStroke.upperStroke}
                          tone="indigo"
                        />
                      </div>

                      <div className="sm:col-span-6 space-y-1.5">
                        {currentPairStroke.upperStroke.steps.map((st, idx) => (
                          <div
                            key={st.num}
                            className="bg-slate-50/80 px-2.5 py-2 rounded-xl border border-slate-200/80 flex items-center gap-2"
                          >
                            <span
                              className="w-6 h-6 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor:
                                  BADGE_COLORS[idx % BADGE_COLORS.length],
                              }}
                            >
                              {st.num}
                            </span>
                            <span className="w-6 h-6 rounded-lg bg-indigo-100/80 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                              {st.direction}
                            </span>
                            <span className="text-xs sm:text-sm text-slate-800 break-keep">
                              {st.desc}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-indigo-200/80 p-3.5 sm:p-4 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-sm sm:text-base font-normal text-indigo-950">
                        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-xs">
                          소문자
                        </span>
                        <span className="text-lg font-bold font-english">
                          {currentPairStroke.lower}
                        </span>
                      </span>
                      <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-lg border border-emerald-100">
                        {currentPairStroke.lowerStroke.strokesCount}획
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
                      <div className="sm:col-span-6 bg-slate-50/70 border-2 border-dashed border-emerald-200 rounded-2xl p-2.5 flex flex-col items-center justify-center">
                        <StrokeBox
                          key={`lower-${currentPairStroke.letter}`}
                          strokeData={currentPairStroke.lowerStroke}
                          tone="emerald"
                        />
                      </div>

                      <div className="sm:col-span-6 space-y-1.5">
                        {currentPairStroke.lowerStroke.steps.map((st, idx) => (
                          <div
                            key={st.num}
                            className="bg-slate-50/80 px-2.5 py-2 rounded-xl border border-slate-200/80 flex items-center gap-2"
                          >
                            <span
                              className="w-6 h-6 rounded-full text-white font-bold text-xs flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor:
                                  BADGE_COLORS[idx % BADGE_COLORS.length],
                              }}
                            >
                              {st.num}
                            </span>
                            <span className="w-6 h-6 rounded-lg bg-emerald-100/80 text-emerald-700 font-bold text-sm flex items-center justify-center shrink-0">
                              {st.direction}
                            </span>
                            <span className="text-xs sm:text-sm text-slate-800 break-keep">
                              {st.desc}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-amber-50/90 border border-amber-200 rounded-2xl px-4 py-2 text-xs sm:text-sm text-amber-950 flex items-center gap-2 break-keep">
                  <span className="text-base">🍯</span>
                  <span>{currentPairStroke.koreanTip}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
