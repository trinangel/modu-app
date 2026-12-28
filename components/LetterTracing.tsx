"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw, Volume2 } from "lucide-react";
import AnimalBuddy, {
  useAnimalBuddy,
  type BuddyMood,
} from "@/components/AnimalBuddy";
import { speakText } from "@/lib/tts";
import { playChime } from "@/lib/soundChimes";
import { resolvePhonemePlayback } from "@/lib/phonemeAudio";
import { pickNonRepeating } from "@/lib/microSession";
import {
  GUIDE_LINES,
  UPPERCASE_LETTERS,
  getLetterStrokes,
  type LetterCase,
} from "@/lib/letterStrokes";
import type { VoiceGender } from "@/lib/types";

interface Props {
  studentNickname?: string | null;
  voiceGender?: VoiceGender;
}

type TraceMode = "click" | "trace";

const STORAGE_KEY = "modu-letter-tracing-v1";
const CHECKPOINTS = 14;
const HIT_RADIUS = 13;
const COMPLETE_RATIO = 0.85;
const STROKE_COLORS = ["#4f46e5", "#059669", "#d97706", "#0284c7"];
const PRAISE_POOL = ["잘했어!", "멋져!", "완벽해!", "최고야!"] as const;

interface Practiced {
  upper: string[];
  lower: string[];
}

function loadPracticed(): Practiced {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { upper: [], lower: [] };
    const parsed = JSON.parse(raw) as Partial<Practiced>;
    return {
      upper: Array.isArray(parsed.upper) ? parsed.upper : [],
      lower: Array.isArray(parsed.lower) ? parsed.lower : [],
    };
  } catch {
    return { upper: [], lower: [] };
  }
}

export default function LetterTracing({
  studentNickname = null,
  voiceGender,
}: Props) {
  const { animal, swap, canSwap } = useAnimalBuddy(studentNickname);

  const [letterCase, setLetterCase] = useState<LetterCase>("upper");
  const [mode, setMode] = useState<TraceMode>("click");
  const [letter, setLetter] = useState<string>("A");
  const [fills, setFills] = useState<number[]>([]);
  const [strokeIdx, setStrokeIdx] = useState(0);
  const [done, setDone] = useState(false);
  const [practiced, setPracticed] = useState<Practiced>({ upper: [], lower: [] });
  const [message, setMessage] = useState<string | null>(null);
  const [reaction, setReaction] = useState<"idle" | "happy" | "retry">("idle");
  const [speaking, setSpeaking] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [bubbleKey, setBubbleKey] = useState(0);
  const [pen, setPen] = useState<{ x: number; y: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const cpRef = useRef<{ x: number; y: number }[]>([]);
  const nextCpRef = useRef(0);
  const drawingRef = useRef(false);
  const lockRef = useRef(false);
  const lastPraiseRef = useRef<string | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const strokes = useMemo(
    () => getLetterStrokes(letter, letterCase),
    [letter, letterCase]
  );

  const later = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(fn, ms);
    timersRef.current.push(t);
  }, []);

  useEffect(() => {
    setPracticed(loadPracticed());
    const timers = timersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    };
  }, []);

  // Reset progress whenever the letter, case, or mode changes
  useEffect(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setFills(Array(strokes.length).fill(0));
    setStrokeIdx(0);
    setDone(false);
    setMessage(null);
    setPen(null);
    drawingRef.current = false;
    lockRef.current = false;
    nextCpRef.current = 0;
  }, [strokes, mode]);

  // Sample ordered checkpoints along the active stroke (trace mode)
  useEffect(() => {
    nextCpRef.current = 0;
    cpRef.current = [];
    if (mode !== "trace" || done) return;
    const path = pathRefs.current[strokeIdx];
    if (!path) return;
    const len = path.getTotalLength();
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < CHECKPOINTS; i++) {
      const p = path.getPointAtLength((len * i) / (CHECKPOINTS - 1));
      pts.push({ x: p.x, y: p.y });
    }
    cpRef.current = pts;
  }, [strokes, strokeIdx, mode, done]);

  const showReaction = (kind: "happy" | "retry", ms: number, text?: string) => {
    if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    setReaction(kind);
    if (text) {
      setBubble(text);
      setBubbleKey((k) => k + 1);
    }
    reactionTimerRef.current = setTimeout(() => setReaction("idle"), ms);
  };

  const nudge = (text: string) => {
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    setMessage(text);
    showReaction("retry", 900);
    messageTimerRef.current = setTimeout(() => setMessage(null), 2600);
  };

  const playLetterName = () => {
    setSpeaking(true);
    speakText(letter.toLowerCase(), {
      gender: voiceGender,
      rate: 0.86,
      phonicsKind: "letter",
      phonicsSlug: letter.toLowerCase(),
      onEnd: () => setSpeaking(false),
      onError: () => setSpeaking(false),
    });
  };

  const finishLetter = () => {
    setDone(true);
    setPen(null);
    setMessage(null);
    playChime("ding");

    const list = practiced[letterCase];
    if (!list.includes(letter)) {
      const next: Practiced = { ...practiced, [letterCase]: [...list, letter] };
      setPracticed(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }

    const praise = pickNonRepeating(PRAISE_POOL, lastPraiseRef.current);
    lastPraiseRef.current = praise;
    showReaction("happy", 1600, praise);

    later(() => {
      const r = resolvePhonemePlayback(letter.toLowerCase());
      setSpeaking(true);
      speakText(r.spokenText, {
        gender: voiceGender,
        ...r.speakOptions,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    }, 380);
  };

  const completeStroke = () => {
    const idx = strokeIdx;
    lockRef.current = true;
    drawingRef.current = false;
    setPen(null);
    setFills((prev) => prev.map((v, i) => (i === idx ? 1 : v)));
    playChime("pop");
    if (idx + 1 >= strokes.length) {
      later(finishLetter, mode === "click" ? 450 : 120);
    } else {
      later(
        () => {
          setStrokeIdx(idx + 1);
          lockRef.current = false;
        },
        mode === "click" ? 450 : 120
      );
    }
  };

  // ── Mode 1: tap the numbered dots in order ────────────────────────────────
  const handleDotTap = (i: number) => {
    if (done || lockRef.current || mode !== "click") return;
    if (i !== strokeIdx) {
      nudge(`${strokeIdx + 1}번 점부터 눌러 볼까요?`);
      return;
    }
    completeStroke();
  };

  // ── Mode 2: trace with finger / mouse ─────────────────────────────────────
  const toLocal = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const r = svg.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
    };
  };

  const advanceCheckpoints = (pt: { x: number; y: number }) => {
    const cps = cpRef.current;
    if (cps.length === 0) return;
    let n = nextCpRef.current;
    while (
      n < cps.length &&
      Math.hypot(pt.x - cps[n].x, pt.y - cps[n].y) <= HIT_RADIUS
    ) {
      n++;
    }
    if (n === nextCpRef.current) return;
    nextCpRef.current = n;
    const progress = n > 0 ? (n - 1) / (cps.length - 1) : 0;
    if (progress >= COMPLETE_RATIO) {
      completeStroke();
      return;
    }
    setFills((prev) => prev.map((v, i) => (i === strokeIdx ? progress : v)));
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (mode !== "trace" || done || lockRef.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const pt = toLocal(e);
    setPen(pt);
    advanceCheckpoints(pt);
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const pt = toLocal(e);
    setPen(pt);
    advanceCheckpoints(pt);
  };

  const onPointerEnd = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setPen(null);
    if (lockRef.current) return;
    nudge(
      nextCpRef.current === 0
        ? `${strokeIdx + 1}번 점에서 시작해 점선을 따라 그려 보세요!`
        : "조금만 더! 끝까지 이어서 그려 볼까요?"
    );
  };

  // ── Controls ──────────────────────────────────────────────────────────────
  const resetLetter = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setFills(Array(strokes.length).fill(0));
    setStrokeIdx(0);
    setDone(false);
    setMessage(null);
    setPen(null);
    drawingRef.current = false;
    lockRef.current = false;
    nextCpRef.current = 0;
    playChime("pop");
  };

  const goToLetter = (next: string) => {
    setLetter(next);
    playChime("pop");
  };
  const idx = UPPERCASE_LETTERS.indexOf(letter);
  const prevLetter = UPPERCASE_LETTERS[(idx + 25) % 26];
  const nextLetter = UPPERCASE_LETTERS[(idx + 1) % 26];

  const shown = letterCase === "upper" ? letter : letter.toLowerCase();
  const practicedCount = practiced[letterCase].length;
  const guideText = done
    ? "참 잘했어요! 다음 글자로 가볼까요?"
    : mode === "click"
    ? "빛나는 번호 점을 눌러 순서대로 써 보세요!"
    : "번호 점에서 시작해 점선을 따라 그려 보세요!";

  const effectiveMood: BuddyMood =
    reaction !== "idle"
      ? reaction
      : done
      ? "happy"
      : speaking
      ? "listening"
      : "idle";

  const activeStroke = !done ? strokes[strokeIdx] : undefined;

  return (
    <div className="bg-white rounded-3xl border-2 border-emerald-200 shadow-xs p-3 sm:p-4 space-y-3 animate-fadeIn">
      {/* Compact header: case toggle + mode toggle + sound */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="대문자 소문자 선택"
            className="inline-flex items-center p-0.5 rounded-xl bg-emerald-50 border border-emerald-200"
          >
            {(["upper", "lower"] as const).map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={letterCase === c}
                onClick={() => setLetterCase(c)}
                className={`h-9 px-3.5 rounded-lg text-base font-bold font-english cursor-pointer transition-all whitespace-nowrap ${
                  letterCase === c
                    ? "bg-emerald-500 text-white shadow-2xs"
                    : "text-emerald-900 hover:bg-emerald-100"
                }`}
              >
                {c === "upper" ? "A" : "a"}
                <span className="ml-1.5 text-xs font-normal">
                  {c === "upper" ? "대문자" : "소문자"}
                </span>
              </button>
            ))}
          </div>

          <div
            role="tablist"
            aria-label="연습 방법 선택"
            className="inline-flex items-center p-0.5 rounded-xl bg-indigo-50 border border-indigo-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "click"}
              onClick={() => setMode("click")}
              className={`h-9 px-3 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-all whitespace-nowrap ${
                mode === "click"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-indigo-900 hover:bg-indigo-100"
              }`}
            >
              👆 순서대로 누르기
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "trace"}
              onClick={() => setMode("trace")}
              className={`h-9 px-3 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-all whitespace-nowrap ${
                mode === "trace"
                  ? "bg-indigo-600 text-white shadow-2xs"
                  : "text-indigo-900 hover:bg-indigo-100"
              }`}
            >
              ✍️ 따라 그리기
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 whitespace-nowrap">
            연습한 글자 {practicedCount} / 26
          </span>
          <button
            type="button"
            onClick={playLetterName}
            className={`modu-tactile-btn h-9 px-3 rounded-xl border-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              speaking
                ? "bg-amber-500 text-white border-amber-600"
                : "bg-amber-50 text-amber-900 border-amber-200 hover:bg-amber-100"
            }`}
          >
            <Volume2
              size={15}
              className={speaking ? "motion-safe:animate-bounce" : ""}
            />
            <span>소리 듣기</span>
          </button>
        </div>
      </div>

      {/* Canvas + buddy / controls */}
      <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] gap-4 items-center">
        <div
          className="relative justify-self-center touch-none select-none rounded-2xl border-2 border-dashed border-emerald-200 bg-gradient-to-b from-sky-50/60 to-white"
          style={{ height: "clamp(220px, 38vh, 320px)", aspectRatio: "1 / 1" }}
        >
          <svg
            ref={svgRef}
            viewBox="0 0 100 100"
            className="w-full h-full overflow-visible touch-none select-none"
            style={{
              touchAction: "none",
              cursor: mode === "trace" && !done ? "crosshair" : "default",
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            role="img"
            aria-label={`${shown} 쓰기 연습`}
          >
            {/* 4-line guide */}
            <line x1="4" y1={GUIDE_LINES.cap} x2="96" y2={GUIDE_LINES.cap} stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="4" y1={GUIDE_LINES.mid} x2="96" y2={GUIDE_LINES.mid} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 2" />
            <line x1="4" y1={GUIDE_LINES.base} x2="96" y2={GUIDE_LINES.base} stroke="#f87171" strokeWidth="1.5" />
            <line x1="4" y1={GUIDE_LINES.desc} x2="96" y2={GUIDE_LINES.desc} stroke="#93c5fd" strokeWidth="1" strokeDasharray="3 2" />

            {/* Guide channels + dashed centerlines */}
            {strokes.map((s, i) => {
              const isActive = !done && i === strokeIdx;
              const color = STROKE_COLORS[i % STROKE_COLORS.length];
              return (
                <g key={`guide-${letter}-${letterCase}-${i}`} pointerEvents="none">
                  <path
                    ref={(el) => {
                      pathRefs.current[i] = el;
                    }}
                    d={s.d}
                    fill="none"
                    stroke={isActive ? "#e0e7ff" : "#e2e8f0"}
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={s.d}
                    fill="none"
                    stroke={isActive ? color : "#94a3b8"}
                    strokeWidth="1.2"
                    strokeDasharray="2.5 3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })}

            {/* Live fill of each stroke */}
            {strokes.map((s, i) => (
              <path
                key={`fill-${letter}-${letterCase}-${mode}-${i}`}
                d={s.d}
                pathLength={1}
                fill="none"
                stroke={STROKE_COLORS[i % STROKE_COLORS.length]}
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1 2"
                strokeDashoffset={1 - (fills[i] ?? 0)}
                opacity={(fills[i] ?? 0) > 0 ? 1 : 0}
                pointerEvents="none"
                className={`${
                  mode === "click"
                    ? "transition-[stroke-dashoffset] duration-500 ease-out"
                    : "transition-[stroke-dashoffset] duration-75 ease-linear"
                } motion-reduce:transition-none`}
              />
            ))}

            {/* Click mode: numbered dots (future dots first so the active one sits on top) */}
            {mode === "click" &&
              !done &&
              strokes.map((s, i) => ({ s, i }))
                .filter(({ i }) => i > strokeIdx)
                .map(({ s, i }) => (
                  <g
                    key={`dot-${i}`}
                    onClick={() => handleDotTap(i)}
                    className="cursor-pointer"
                  >
                    <circle cx={s.start.x} cy={s.start.y} r="13" fill="transparent" />
                    <circle cx={s.start.x} cy={s.start.y} r="6" fill="#cbd5e1" stroke="white" strokeWidth="1.5" />
                    <text x={s.start.x} y={s.start.y + 3} textAnchor="middle" fontSize="8" fontWeight="800" fill="white" pointerEvents="none">
                      {s.order}
                    </text>
                  </g>
                ))}

            {/* Active stroke: start dot + direction arrow */}
            {activeStroke && (
              <g
                onClick={mode === "click" ? () => handleDotTap(strokeIdx) : undefined}
                className={mode === "click" ? "cursor-pointer" : ""}
                pointerEvents={mode === "click" ? "auto" : "none"}
                role={mode === "click" ? "button" : undefined}
                tabIndex={mode === "click" ? 0 : undefined}
                aria-label={`${activeStroke.order}번 점`}
                onKeyDown={
                  mode === "click"
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleDotTap(strokeIdx);
                        }
                      }
                    : undefined
                }
              >
                <circle cx={activeStroke.start.x} cy={activeStroke.start.y} r="14" fill="transparent" />
                {mode === "click" && (
                  <circle
                    cx={activeStroke.start.x}
                    cy={activeStroke.start.y}
                    r="11"
                    fill={STROKE_COLORS[strokeIdx % STROKE_COLORS.length]}
                    opacity="0.25"
                    className="motion-safe:animate-pulse motion-reduce:animate-none"
                  />
                )}
                <circle
                  cx={activeStroke.start.x}
                  cy={activeStroke.start.y}
                  r="7.5"
                  fill={STROKE_COLORS[strokeIdx % STROKE_COLORS.length]}
                  stroke="white"
                  strokeWidth="1.5"
                />
                <text
                  x={activeStroke.start.x}
                  y={activeStroke.start.y + 3.2}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="900"
                  fill="white"
                  pointerEvents="none"
                >
                  {activeStroke.order}
                </text>
                <g
                  transform={`translate(${activeStroke.start.x} ${activeStroke.start.y}) rotate(${activeStroke.direction})`}
                  pointerEvents="none"
                  opacity="0.85"
                >
                  <path
                    d="M10 0 L19 0 M15.5 -3.5 L19 0 L15.5 3.5"
                    fill="none"
                    stroke={STROKE_COLORS[strokeIdx % STROKE_COLORS.length]}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </g>
            )}

            {/* Pen indicator while tracing */}
            {pen && (
              <circle cx={pen.x} cy={pen.y} r="3.5" fill="#f97316" opacity="0.8" pointerEvents="none" />
            )}
          </svg>

          {done && (
            <div className="absolute top-2 right-2 w-12 h-12 rounded-full bg-emerald-500 text-white flex items-center justify-center text-2xl shadow-md pointer-events-none">
              ✓
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 min-w-0">
          <div className="flex items-center gap-3">
            <div className="pt-8 shrink-0">
              {canSwap ? (
                <button
                  type="button"
                  onClick={() => {
                    playChime("pop");
                    swap();
                  }}
                  title="눌러서 공부 친구 바꾸기"
                  aria-label="공부 친구 바꾸기"
                  className="rounded-2xl p-0.5 hover:bg-amber-50 transition-colors cursor-pointer"
                >
                  <AnimalBuddy
                    animal={animal}
                    mood={effectiveMood}
                    size={84}
                    bubble={bubble}
                    bubbleKey={bubbleKey}
                  />
                </button>
              ) : (
                <AnimalBuddy
                  animal={animal}
                  mood={effectiveMood}
                  size={84}
                  bubble={bubble}
                  bubbleKey={bubbleKey}
                />
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold text-slate-900 font-english leading-none">
                  {letterCase === "upper" ? letter : letter.toLowerCase()}
                </span>
                <span className="text-sm font-bold text-slate-500">
                  {done
                    ? `${strokes.length}획 완성!`
                    : `${strokeIdx + 1} / ${strokes.length}획`}
                </span>
              </div>
              <p
                className={`text-sm leading-snug break-keep min-h-[2.5rem] ${
                  message ? "text-amber-700 font-bold" : "text-slate-600"
                }`}
              >
                {message ?? guideText}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => goToLetter(prevLetter)}
              className="modu-tactile-btn h-11 px-3.5 rounded-2xl bg-white border-2 border-slate-200 border-b-4 text-slate-700 text-sm font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft size={17} />
              <span>이전 글자</span>
            </button>
            <button
              type="button"
              onClick={resetLetter}
              className="modu-tactile-btn h-11 px-3.5 rounded-2xl bg-amber-50 border-2 border-amber-200 border-b-4 border-b-amber-300 text-amber-900 text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw size={15} />
              <span>다시 그리기</span>
            </button>
            <button
              type="button"
              onClick={() => goToLetter(nextLetter)}
              className={`modu-tactile-btn h-11 px-4 rounded-2xl border-2 border-b-4 text-sm font-bold inline-flex items-center gap-1 cursor-pointer text-white ${
                done
                  ? "bg-emerald-500 border-emerald-600 border-b-emerald-700"
                  : "bg-indigo-600 border-indigo-700 border-b-indigo-800"
              }`}
            >
              <span>다음 글자</span>
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Compact A–Z strip with practiced badges */}
      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pt-1.5 pb-0.5 pr-1">
        {UPPERCASE_LETTERS.map((lt) => {
          const isSel = lt === letter;
          const isDone = practiced[letterCase].includes(lt);
          return (
            <button
              key={lt}
              type="button"
              onClick={() => goToLetter(lt)}
              aria-label={`${lt} 선택${isDone ? " (연습 완료)" : ""}`}
              className={`relative shrink-0 w-9 sm:flex-1 sm:min-w-[30px] h-9 rounded-lg border text-sm font-bold font-english cursor-pointer transition-all ${
                isSel
                  ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                  : isDone
                  ? "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                  : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50 hover:border-emerald-300"
              }`}
            >
              {letterCase === "upper" ? lt : lt.toLowerCase()}
              {isDone && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white text-[9px] leading-none flex items-center justify-center border border-white">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
