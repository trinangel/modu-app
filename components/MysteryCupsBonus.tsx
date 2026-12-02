"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { Grade } from "@/lib/types";
import { tGrade } from "@/utils/gradeLanguage";

export interface CupOutcome {
  id: string;
  kind: "good" | "bad";
  emoji: string;
  title: string; // Korean title
  titleEn: string;
  desc: string; // Korean description
  descEn: string; // English description
  /** Immediate score change */
  points?: number;
  /** Score multiplier for the next `questions` questions */
  mult?: number;
  /** Seconds added (+) or removed (−) from each of the next `questions` questions */
  timeDelta?: number;
  /** How many upcoming questions the mult / timeDelta applies to */
  questions?: number;
}

export const GOOD_OUTCOMES: CupOutcome[] = [
  {
    id: "double",
    kind: "good",
    emoji: "✨",
    title: "점수 2배!",
    titleEn: "Double Points!",
    desc: "다음 3문제 점수가 2배!",
    descEn: "2x points for 3 questions!",
    mult: 2,
    questions: 3,
  },
  {
    id: "time",
    kind: "good",
    emoji: "⏳",
    title: "시간 보너스!",
    titleEn: "Extra Time!",
    desc: "다음 3문제 시간이 +4초!",
    descEn: "+4 seconds for 3 questions!",
    timeDelta: 4,
    questions: 3,
  },
  {
    id: "coins",
    kind: "good",
    emoji: "💰",
    title: "보너스 +30점!",
    titleEn: "+30 Points!",
    desc: "점수 30점을 바로 받아요!",
    descEn: "Get +30 points right away!",
    points: 30,
  },
  {
    id: "jackpot",
    kind: "good",
    emoji: "🌟",
    title: "+20점 & 시간 +3초!",
    titleEn: "Lucky Combo!",
    desc: "+20점 + 다음 2문제 +3초!",
    descEn: "+20 pts & +3 sec for 2 Qs!",
    points: 20,
    timeDelta: 3,
    questions: 2,
  },
];

export const BAD_OUTCOMES: CupOutcome[] = [
  {
    id: "minus",
    kind: "bad",
    emoji: "💣",
    title: "앗! -15점",
    titleEn: "Oops! -15 Points",
    desc: "점수 15점이 줄어들어요.",
    descEn: "Lose 15 points.",
    points: -15,
  },
  {
    id: "fast",
    kind: "bad",
    emoji: "⚡",
    title: "시간 빨라짐!",
    titleEn: "Speed Up!",
    desc: "다음 3문제 시간이 -4초!",
    descEn: "-4 seconds for 3 questions!",
    timeDelta: -4,
    questions: 3,
  },
  {
    id: "ghost",
    kind: "bad",
    emoji: "👻",
    title: "-10점 & 시간 -3초!",
    titleEn: "Ghost Trouble!",
    desc: "-10점 + 다음 2문제 -3초!",
    descEn: "-10 pts & -3 sec for 2 Qs!",
    points: -10,
    timeDelta: -3,
    questions: 2,
  },
];

interface Props {
  grade?: Grade;
  onDone: (outcome: CupOutcome) => void;
}

type Phase = "intro" | "reveal" | "shuffle" | "pick" | "result";

interface Cup {
  id: number;
  outcome: CupOutcome;
}

const SHUFFLE_SWAPS = 8;
const SWAP_MS = 480;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Start-button label by grade: 3 → GO! · 4 → LET'S GO! · 5 → LET'S START! · 6 → SHUFFLE!
const START_LABEL: Record<Grade, string> = {
  3: "GO!",
  4: "LET'S GO!",
  5: "LET'S START!",
  6: "SHUFFLE!",
};

export default function MysteryCupsBonus({ grade = 3, onDone }: Props) {
  // 2 different good prizes + 1 bad prize, randomly assigned to cups 0-2
  const cups = useMemo<Cup[]>(() => {
    const goods = shuffle(GOOD_OUTCOMES).slice(0, 2);
    const bad = shuffle(BAD_OUTCOMES)[0];
    return shuffle([...goods, bad]).map((outcome, id) => ({ id, outcome }));
  }, []);

  const rootRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [slots, setSlots] = useState<number[]>([0, 1, 2]); // slots[cupId] = slot index
  const [phase, setPhase] = useState<Phase>("intro");
  const [swapCount, setSwapCount] = useState(0);
  const [pickedId, setPickedId] = useState<number | null>(null);
  const doneRef = useRef(false);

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
      // Fall back to CSS full-viewport mode below
    }
    setIsFullscreen((v) => !v);
  }, []);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, []);

  // Reveal → shuffle (cups drop over the prizes, then start swapping)
  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("shuffle"), 3200);
    return () => clearTimeout(t);
  }, [phase]);

  // Shuffle: swap two random cups every SWAP_MS
  useEffect(() => {
    if (phase !== "shuffle") return;
    const t = setTimeout(
      () => {
        if (swapCount >= SHUFFLE_SWAPS) {
          setPhase("pick");
          return;
        }
        setSlots((prev) => {
          const a = Math.floor(Math.random() * 3);
          let b = Math.floor(Math.random() * 3);
          while (b === a) b = Math.floor(Math.random() * 3);
          const next = [...prev];
          [next[a], next[b]] = [next[b], next[a]];
          return next;
        });
        setSwapCount((c) => c + 1);
      },
      swapCount === 0 ? 900 : SWAP_MS
    );
    return () => clearTimeout(t);
  }, [phase, swapCount]);

  const pickCup = (id: number) => {
    if (phase !== "pick" || pickedId !== null) return;
    setPickedId(id);
    setPhase("result");
  };

  const picked = pickedId !== null ? cups[pickedId] : null;

  const finish = () => {
    if (doneRef.current || !picked) return;
    doneRef.current = true;
    onDone(picked.outcome);
  };

  // Auto-continue after the result is shown
  useEffect(() => {
    if (phase !== "result") return;
    const t = setTimeout(finish, 6000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const lifted = phase === "reveal" || phase === "result";

  const fsBtn = (
    <button
      type="button"
      onClick={toggleFullscreen}
      className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs shrink-0"
    >
      {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
      <span>
        {isFullscreen
          ? tGrade(grade, "화면 축소", "축소 · Exit", "Exit Fullscreen")
          : tGrade(grade, "전체 화면", "전체 · Fullscreen", "Fullscreen")}
      </span>
    </button>
  );

  const prizeChip = (o: CupOutcome) => (
    <li
      key={o.id}
      className={`flex items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left ${
        o.kind === "good"
          ? "bg-emerald-50/80 border-emerald-200"
          : "bg-rose-50/80 border-rose-200"
      }`}
    >
      <span className="text-2xl leading-none shrink-0 w-9 h-9 rounded-lg bg-white/90 border border-black/5 flex items-center justify-center">
        {o.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm sm:text-base text-slate-800 leading-tight truncate">
          {tGrade(grade, o.title, `${o.titleEn} · ${o.title}`, o.titleEn)}
        </span>
        <span className="block text-xs text-slate-600 leading-snug break-keep">
          {tGrade(grade, o.desc, `${o.descEn} (${o.desc})`, o.descEn)}
        </span>
      </span>
    </li>
  );

  const headline = () => {
    if (phase === "intro")
      return tGrade(
        grade,
        "🎪 보너스 컵 게임 방법",
        "🎪 게임 방법 · How to Play",
        "🎪 How to Play the Bonus Cup Game"
      );
    if (phase === "reveal")
      return tGrade(
        grade,
        "⚠️ 유령 👻은 고르지 마세요! 선물 🎁을 기억해요!",
        "⚠️ Avoid the 👻 ghost! · 유령은 피하고 선물 🎁을 찾으세요!",
        "⚠️ Watch out! Don't pick the 👻 ghost cup!"
      );
    if (phase === "shuffle")
      return tGrade(
        grade,
        "컵이 섞이고 있어요! 유령 👻을 잘 피해서 보세요 👀",
        "Shuffling! Avoid the 👻 ghost! · 유령을 피해서 잘 따라가요 👀",
        "Shuffling… Keep away from the 👻 ghost cup!"
      );
    if (phase === "pick")
      return tGrade(
        grade,
        "선물 🎁 컵 하나를 골라요! (유령 👻은 피하기!)",
        "Pick a 🎁 gift! Avoid 👻! · 유령을 피해 선물을 고르세요!",
        "Pick a 🎁 gift cup — don't choose the 👻 ghost!"
      );
    return picked?.outcome.kind === "good"
      ? tGrade(grade, "🎉 행운의 선물 컵!", "🎉 Lucky Cup! · 행운의 컵!", "🎉 Lucky Cup!")
      : tGrade(
          grade,
          "😱 앗! 유령 컵을 골랐어요!",
          "😱 Oh no, the ghost! · 앗, 유령 컵!",
          "😱 Oh no! You picked the ghost!"
        );
  };

  return (
    <div
      ref={rootRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 w-screen h-screen overflow-y-auto bg-gradient-to-b from-amber-50 via-orange-50/70 to-sky-50 p-3 sm:p-6 flex items-center justify-center"
          : "w-full"
      }
    >
      <div
        className={`bg-white rounded-3xl border-2 border-amber-200/90 shadow-[0_14px_36px_-14px_rgba(30,41,59,0.25)] text-center animate-bounce-in w-full ${
          isFullscreen
            ? "max-w-6xl p-5 sm:p-8 space-y-4"
            : "p-4 sm:p-6 space-y-3"
        }`}
      >
        {/* Top bar + Title row */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs sm:text-sm shadow-2xs shrink-0">
            🎪{" "}
            {tGrade(
              grade,
              "보너스 컵 게임!",
              "보너스 컵 게임 · Bonus",
              "Bonus Cup Game!"
            )}
          </span>
          <h2
            className={`text-slate-800 flex-1 text-center min-w-[200px] ${
              isFullscreen ? "text-2xl sm:text-4xl" : "text-xl sm:text-2xl"
            }`}
          >
            {phase === "result" ? (
              <span
                className={
                  picked?.outcome.kind === "good"
                    ? "text-emerald-600"
                    : "text-rose-600"
                }
              >
                {headline()}
              </span>
            ) : (
              headline()
            )}
          </h2>
          {fsBtn}
        </div>

        {/* ── INTRO: fits cleanly on one screen without scrolling ── */}
        {phase === "intro" && (
          <div className="space-y-3 text-left">
            {/* Compact 2x2 numbered instructions */}
            <ol className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700">
              {[
                tGrade(
                  grade,
                  "컵 3개 중 2개는 선물 🎁, 1개는 나쁜 유령 👻이에요.",
                  "2 cups have gifts 🎁, 1 has a ghost 👻! (선물 2개, 유령 1개)",
                  "Two cups hide gifts 🎁 and one cup hides a bad ghost 👻."
                ),
                tGrade(
                  grade,
                  `'${START_LABEL[grade]}'를 누르면 컵이 열려요. 유령은 고르면 안 돼요!`,
                  `Press '${START_LABEL[grade]}'! (버튼을 눌러 유령 위치를 피할 준비해요!)`,
                  `Press '${START_LABEL[grade]}' to peek — spot the ghost so you avoid it!`
                ),
                tGrade(
                  grade,
                  "컵이 빠르게 섞일 때 유령 컵이 어디로 가는지 잘 피해서 봐요!",
                  "Follow carefully as the cups shuffle! (유령 컵을 잘 따라가요!)",
                  "Follow the shuffling cups closely so you never pick the ghost!"
                ),
                tGrade(
                  grade,
                  "유령 👻은 피하고, 선물 🎁 컵 하나를 고르세요!",
                  "Avoid the 👻 ghost & pick a 🎁 gift! (유령을 피해 선물을 고르세요!)",
                  "Avoid the 👻 ghost and pick a 🎁 gift cup!"
                ),
              ].map((text, i) => (
                <li
                  key={i}
                  className="flex items-center gap-2.5 rounded-xl bg-amber-50/75 border border-amber-100 px-3 py-2 break-keep"
                >
                  <span className="shrink-0 w-6 h-6 rounded-full bg-amber-400 text-white text-xs flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            {/* Compact 2-column prize overview (each with 2x2 mini cards) */}
            <div className="grid lg:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <div className="text-xs sm:text-sm text-emerald-700 px-0.5">
                  🎁{" "}
                  {tGrade(
                    grade,
                    "선물 컵 (좋은 상품 — 이걸 골라요!)",
                    "Gift Cups · 선물 컵 (좋은 상품)",
                    "Gift Cups (Good Prizes — Aim for These!)"
                  )}
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {GOOD_OUTCOMES.map(prizeChip)}
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs sm:text-sm text-rose-700 px-0.5">
                  👻{" "}
                  {tGrade(
                    grade,
                    "유령 컵 (나쁜 상품 — 고르지 마세요!)",
                    "Ghost Cup · 유령 컵 (고르면 손해! 피하세요!)",
                    "Ghost Cup (Bad Prize — Avoid This One!)"
                  )}
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {BAD_OUTCOMES.map(prizeChip)}
                  <li className="flex items-center justify-center text-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-600 break-keep">
                    {tGrade(
                      grade,
                      "※ 매번 선물 2개 + 유령 1개가 무작위로 숨어 있어요!",
                      "※ 매번 선물 2개 + 유령 1개가 무작위로 나와요!",
                      "Each round hides 2 random gifts + 1 random bad prize!"
                    )}
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-0.5 flex justify-center">
              <button
                type="button"
                onClick={() => setPhase("reveal")}
                className="h-12 sm:h-14 px-10 sm:px-14 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white text-2xl sm:text-3xl tracking-wide shadow-[0_10px_24px_-8px_rgba(249,115,22,0.6)] cursor-pointer active:scale-95 transition-transform"
                style={{ fontFamily: "'Londrina Solid', 'Jua', sans-serif" }}
              >
                {START_LABEL[grade]}
              </button>
            </div>
          </div>
        )}

        {/* ── CUP STAGE (reveal / shuffle / pick / result) ── */}
        {phase !== "intro" && (
          <>
            <div
              className="relative mx-auto w-full"
              style={{
                maxWidth: isFullscreen
                  ? "min(92vw, 130vh)"
                  : "min(760px, 100%)",
                aspectRatio: "5 / 2.2",
                containerType: "inline-size",
              }}
            >
              {cups.map((cup) => {
                const slot = slots[cup.id];
                const isPicked = pickedId === cup.id;
                const isBad = cup.outcome.kind === "bad";
                return (
                  <div
                    key={cup.id}
                    className="absolute bottom-0 h-full flex items-end justify-center"
                    style={{
                      width: "33.333%",
                      left: `${slot * (100 / 3)}%`,
                      transition: `left ${SWAP_MS - 60}ms cubic-bezier(0.45, 0, 0.25, 1)`,
                    }}
                  >
                    {/* Prize under the cup */}
                    <div
                      className={`absolute transition-all duration-300 ${
                        lifted ? "opacity-100 scale-100" : "opacity-0 scale-50"
                      } ${phase === "result" && isPicked ? "animate-bounce-in" : ""}`}
                      style={{ bottom: "3%", fontSize: "13cqw", lineHeight: 1 }}
                    >
                      {phase === "result" ? cup.outcome.emoji : isBad ? "👻" : "🎁"}
                    </div>

                    {/* The cup */}
                    <button
                      type="button"
                      onClick={() => pickCup(cup.id)}
                      disabled={phase !== "pick"}
                      aria-label="컵"
                      className={`relative z-10 flex items-center justify-center text-white select-none ${
                        phase === "pick"
                          ? "cursor-pointer hover:brightness-110 active:scale-95"
                          : "cursor-default"
                      }`}
                      style={{
                        width: "26cqw",
                        height: "28cqw",
                        fontSize: "9cqw",
                        clipPath: "polygon(16% 0, 84% 0, 100% 100%, 0 100%)",
                        background: isPicked
                          ? "linear-gradient(180deg,#fbbf24,#f97316)"
                          : "linear-gradient(180deg,#fb7185,#f43f5e)",
                        transform: `translateY(${lifted ? "-62%" : "0%"})`,
                        transition:
                          "transform 520ms cubic-bezier(0.34, 1.4, 0.64, 1), filter 150ms",
                        opacity: phase === "result" && !isPicked ? 0.55 : 1,
                        filter: "drop-shadow(0 10px 14px rgba(15,23,42,0.28))",
                      }}
                    >
                      <span style={{ marginTop: "6cqw" }}>{lifted ? "" : "❓"}</span>
                    </button>
                  </div>
                );
              })}
              {/* Table */}
              <div className="absolute inset-x-0 bottom-0 h-2 sm:h-3 rounded-full bg-amber-200/80" />
            </div>

            {/* Result card */}
            {phase === "result" && picked && (
              <div
                className={`rounded-2xl border-2 p-4 sm:p-5 space-y-2 animate-bounce-in ${
                  picked.outcome.kind === "good"
                    ? "bg-emerald-50 border-emerald-300"
                    : "bg-rose-50 border-rose-300"
                }`}
              >
                <div
                  className={`text-slate-800 ${
                    isFullscreen ? "text-3xl sm:text-4xl" : "text-2xl sm:text-3xl"
                  }`}
                >
                  {picked.outcome.emoji}{" "}
                  {tGrade(
                    grade,
                    picked.outcome.title,
                    `${picked.outcome.titleEn} · ${picked.outcome.title}`,
                    picked.outcome.titleEn
                  )}
                </div>
                <p className="text-sm sm:text-base text-slate-600">
                  {tGrade(
                    grade,
                    picked.outcome.desc,
                    `${picked.outcome.descEn} (${picked.outcome.desc})`,
                    picked.outcome.descEn
                  )}
                </p>
                <div className="flex items-center justify-center gap-2 flex-wrap text-xs sm:text-sm text-slate-500">
                  <span>
                    {tGrade(
                      grade,
                      "다른 컵에는:",
                      "다른 컵 · Other cups:",
                      "Other cups:"
                    )}
                  </span>
                  {cups
                    .filter((c) => c.id !== picked.id)
                    .map((c) => (
                      <span
                        key={c.id}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200"
                      >
                        {c.outcome.emoji}{" "}
                        {tGrade(
                          grade,
                          c.outcome.title,
                          `${c.outcome.titleEn} (${c.outcome.title})`,
                          c.outcome.titleEn
                        )}
                      </span>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={finish}
                  className="h-11 px-7 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm sm:text-lg cursor-pointer shadow-sm"
                >
                  {tGrade(
                    grade,
                    "퀴즈 계속하기 🚀",
                    "계속하기 · Continue 🚀",
                    "Continue Quiz 🚀"
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
