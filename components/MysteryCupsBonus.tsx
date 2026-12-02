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
  /** Immediate score change */
  points?: number;
  /** Score multiplier for the next `questions` questions */
  mult?: number;
  /** Seconds added (+) or removed (âˆ’) from each of the next `questions` questions */
  timeDelta?: number;
  /** How many upcoming questions the mult / timeDelta applies to */
  questions?: number;
}

export const GOOD_OUTCOMES: CupOutcome[] = [
  {
    id: "double",
    kind: "good",
    emoji: "âœ¨",
    title: "ì ìˆ˜ 2ë°°!",
    titleEn: "Double Points!",
    desc: "ë‹¤ìŒ 3ë¬¸ì œ ì ìˆ˜ê°€ 2ë°°!",
    mult: 2,
    questions: 3,
  },
  {
    id: "time",
    kind: "good",
    emoji: "â³",
    title: "ì‹œê°„ ë³´ë„ˆìŠ¤!",
    titleEn: "Extra Time!",
    desc: "ë‹¤ìŒ 3ë¬¸ì œ ì‹œê°„ì´ +4ì´ˆ!",
    timeDelta: 4,
    questions: 3,
  },
  {
    id: "coins",
    kind: "good",
    emoji: "ðŸ’°",
    title: "ë³´ë„ˆìŠ¤ +30ì !",
    titleEn: "+30 Points!",
    desc: "ì ìˆ˜ 30ì ì„ ë°”ë¡œ ë°›ì•„ìš”!",
    points: 30,
  },
  {
    id: "jackpot",
    kind: "good",
    emoji: "ðŸŒŸ",
    title: "í–‰ìš´ì˜ +20ì  & ì‹œê°„+",
    titleEn: "Lucky Combo!",
    desc: "+20ì  ê·¸ë¦¬ê³  ë‹¤ìŒ 2ë¬¸ì œ +3ì´ˆ!",
    points: 20,
    timeDelta: 3,
    questions: 2,
  },
];

export const BAD_OUTCOMES: CupOutcome[] = [
  {
    id: "minus",
    kind: "bad",
    emoji: "ðŸ’£",
    title: "ì•—! -15ì ",
    titleEn: "Oops! -15 Points",
    desc: "ì ìˆ˜ 15ì ì´ ì¤„ì–´ë“¤ì–´ìš”.",
    points: -15,
  },
  {
    id: "fast",
    kind: "bad",
    emoji: "ðŸŒâž¡ï¸âš¡",
    title: "ì‹œê°„ì´ ë¹¨ë¼ì ¸ìš”!",
    titleEn: "Speed Up!",
    desc: "ë‹¤ìŒ 3ë¬¸ì œ ì‹œê°„ì´ -4ì´ˆ!",
    timeDelta: -4,
    questions: 3,
  },
  {
    id: "ghost",
    kind: "bad",
    emoji: "ðŸ‘»",
    title: "ìœ ë ¹ ë°©í•´! -10ì  & ì‹œê°„-",
    titleEn: "Ghost Trouble!",
    desc: "-10ì  ê·¸ë¦¬ê³  ë‹¤ìŒ 2ë¬¸ì œ -3ì´ˆ!",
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
      className="h-9 px-3 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-2xs"
    >
      {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
      <span>
        {isFullscreen
          ? tGrade(grade, "화면 축소", "Exit Full", "Exit Fullscreen")
          : tGrade(grade, "전체 화면", "Fullscreen", "Fullscreen")}
      </span>
    </button>
  );

  const prizeRow = (o: CupOutcome) => (
    <li
      key={o.id}
      className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left ${
        o.kind === "good"
          ? "bg-emerald-50/80 border-emerald-200"
          : "bg-rose-50/80 border-rose-200"
      }`}
    >
      <span className="text-3xl sm:text-4xl shrink-0 w-12 text-center">{o.emoji}</span>
      <span className="min-w-0">
        <span className="block text-sm sm:text-lg text-slate-800">
          {tGrade(grade, o.title, o.titleEn, o.titleEn)}
        </span>
        <span className="block text-xs sm:text-base text-slate-600">{o.desc}</span>
      </span>
    </li>
  );

  const headline = () => {
    if (phase === "intro")
      return tGrade(
        grade,
        "🎪 보너스 컵 게임 방법",
        "🎪 How to Play · 게임 방법",
        "🎪 How to Play the Bonus Cup Game"
      );
    if (phase === "reveal")
      return tGrade(
        grade,
        "👻 유령 컵의 위치를 잘 기억하세요!",
        "Remember the 👻 ghost cup! · 유령 컵을 기억해요!",
        "Remember where the 👻 ghost cup is!"
      );
    if (phase === "shuffle")
      return tGrade(
        grade,
        "컵이 섞이고 있어요… 👀",
        "Shuffling… watch the 👻! · 잘 보세요",
        "Shuffling… keep your eyes on the 👻!"
      );
    if (phase === "pick")
      return tGrade(grade, "컵 하나를 골라요! 🎁", "Pick a cup! · 컵을 골라요", "Pick a cup!");
    return picked?.outcome.kind === "good"
      ? tGrade(grade, "🎉 행운의 컵!", "🎉 Lucky Cup!", "🎉 Lucky Cup!")
      : tGrade(grade, "😱 앗, 유령 컵!", "😱 Oh no, the ghost!", "😱 Oh no, the ghost cup!");
  };

  return (
    <div
      ref={rootRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 w-screen h-screen overflow-y-auto bg-gradient-to-b from-amber-50 via-orange-50/70 to-sky-50 p-4 sm:p-8 flex items-center justify-center"
          : "w-full max-w-4xl mx-auto"
      }
    >
      <div
        className={`bg-white rounded-3xl border-2 border-amber-200/90 shadow-[0_14px_36px_-14px_rgba(30,41,59,0.25)] text-center space-y-4 sm:space-y-5 animate-bounce-in w-full ${
          isFullscreen ? "max-w-6xl p-6 sm:p-10" : "p-5 sm:p-8"
        }`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs sm:text-sm shadow-2xs">
            🎪 {tGrade(grade, "보너스 컵 게임!", "Bonus Cup Game! · 보너스", "Bonus Cup Game!")}
          </span>
          {fsBtn}
        </div>

        <h2
          className={`text-slate-800 ${
            isFullscreen ? "text-3xl sm:text-5xl" : "text-2xl sm:text-3xl"
          }`}
        >
          {phase === "result" ? (
            <span className={picked?.outcome.kind === "good" ? "text-emerald-600" : "text-rose-600"}>
              {headline()}
            </span>
          ) : (
            headline()
          )}
        </h2>

        {/* ── INTRO: rules + prize list + start button ── */}
        {phase === "intro" && (
          <div className="space-y-4 text-left">
            <ol className="grid gap-2 text-sm sm:text-lg text-slate-700">
              {[
                tGrade(
                  grade,
                  "컵 3개 중 2개에는 선물 🎁, 1개에는 유령 👻이 숨어 있어요.",
                  "2 cups hide gifts 🎁 and 1 cup hides a ghost 👻.",
                  "Two cups hide gifts 🎁 and one cup hides a ghost 👻."
                ),
                tGrade(
                  grade,
                  `'${START_LABEL[grade]}' 버튼을 누르면 컵이 열려서 유령 위치를 보여줘요. 잘 기억하세요!`,
                  `Press '${START_LABEL[grade]}' and the cups lift to show the ghost. Remember it!`,
                  `Press '${START_LABEL[grade]}' and the cups will lift to show where the ghost is. Remember it!`
                ),
                tGrade(
                  grade,
                  "컵이 내려오면서 빠르게 섞여요. 유령 컵을 눈으로 따라가세요!",
                  "The cups drop and shuffle fast. Follow the ghost cup with your eyes!",
                  "The cups drop and shuffle quickly. Keep your eyes on the ghost cup!"
                ),
                tGrade(
                  grade,
                  "컵 하나를 골라요. 유령은 피하고 선물 컵을 찾아보세요!",
                  "Pick a cup. Avoid the ghost and find a gift!",
                  "Pick a cup. Avoid the ghost and win a gift!"
                ),
              ].map((text, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 rounded-2xl bg-amber-50/70 border border-amber-100 px-3.5 py-2.5"
                >
                  <span className="shrink-0 w-7 h-7 rounded-full bg-amber-400 text-white text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>

            <div className="grid md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <div className="text-sm sm:text-lg text-emerald-700">
                  🎁 {tGrade(grade, "선물 컵 (좋은 상품)", "Gift Cups · Good Prizes", "Gift Cups (Good Prizes)")}
                </div>
                <ul className="space-y-2">{GOOD_OUTCOMES.map(prizeRow)}</ul>
              </div>
              <div className="space-y-2">
                <div className="text-sm sm:text-lg text-rose-700">
                  👻 {tGrade(grade, "유령 컵 (나쁜 상품)", "Ghost Cup · Bad Prizes", "Ghost Cup (Bad Prizes)")}
                </div>
                <ul className="space-y-2">{BAD_OUTCOMES.map(prizeRow)}</ul>
                <p className="text-xs sm:text-sm text-slate-500 px-1">
                  {tGrade(
                    grade,
                    "※ 매번 선물 2개와 나쁜 상품 1개가 무작위로 나와요.",
                    "※ Each round: 2 random gifts + 1 random bad prize.",
                    "Each round has 2 random gifts and 1 random bad prize."
                  )}
                </p>
              </div>
            </div>

            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={() => setPhase("reveal")}
                className="h-14 sm:h-16 px-10 sm:px-14 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 hover:from-amber-500 hover:to-rose-500 text-white text-2xl sm:text-3xl tracking-wide shadow-[0_10px_24px_-8px_rgba(249,115,22,0.6)] cursor-pointer active:scale-95 transition-transform"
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
                maxWidth: isFullscreen ? "min(92vw, 150vh)" : "100%",
                aspectRatio: "5 / 2.3",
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
                        transform: `translateY(${
                          lifted ? "-62%" : phase === "pick" ? "0%" : "0%"
                        })`,
                        transition: "transform 520ms cubic-bezier(0.34, 1.4, 0.64, 1), filter 150ms",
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
                className={`rounded-2xl border-2 p-4 sm:p-5 space-y-2.5 animate-bounce-in ${
                  picked.outcome.kind === "good"
                    ? "bg-emerald-50 border-emerald-300"
                    : "bg-rose-50 border-rose-300"
                }`}
              >
                <div className={`text-slate-800 ${isFullscreen ? "text-4xl" : "text-2xl sm:text-3xl"}`}>
                  {picked.outcome.emoji}{" "}
                  {tGrade(grade, picked.outcome.title, picked.outcome.titleEn, picked.outcome.titleEn)}
                </div>
                <p className="text-sm sm:text-lg text-slate-600">{picked.outcome.desc}</p>
                <div className="flex items-center justify-center gap-2 flex-wrap text-xs sm:text-sm text-slate-500">
                  <span>{tGrade(grade, "다른 컵에는:", "Other cups:", "Other cups:")}</span>
                  {cups
                    .filter((c) => c.id !== picked.id)
                    .map((c) => (
                      <span
                        key={c.id}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-200"
                      >
                        {c.outcome.emoji} {c.outcome.title}
                      </span>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={finish}
                  className="h-11 px-7 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm sm:text-lg cursor-pointer shadow-sm"
                >
                  {tGrade(grade, "퀴즈 계속하기 🚀", "Continue Quiz · 계속", "Continue Quiz 🚀")}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
