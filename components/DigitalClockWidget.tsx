"use client";

import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import { pad2, stepHour, stepMinute, type ClockTime } from "@/lib/clockTime";
import { playChime } from "@/lib/soundChimes";

interface Props {
  hour: number;
  minute: number;
  allowOneMinuteToggle: boolean;
  minuteStep: 1 | 5;
  onMinuteStepChange: (step: 1 | 5) => void;
  onChange: (next: ClockTime) => void;
  accent?: "amber" | "emerald";
}

export default function DigitalClockWidget({
  hour,
  minute,
  allowOneMinuteToggle,
  minuteStep,
  onMinuteStepChange,
  onChange: onChangeProp,
  accent = "amber",
}: Props) {
  const onChange: typeof onChangeProp = (t) => {
    playChime("pop");
    onChangeProp(t);
  };
  const effectiveStep: 1 | 5 = allowOneMinuteToggle ? minuteStep : 5;

  const styles =
    accent === "emerald"
      ? {
          wrap: "bg-emerald-50/70 border-emerald-200/90",
          badge: "text-emerald-700",
          digitBox: "bg-slate-900 text-emerald-300 border-emerald-500/40",
          stepBtn:
            "bg-white hover:bg-emerald-100 text-emerald-800 border-emerald-200 hover:border-emerald-400",
          toggleActive: "bg-emerald-600 text-white",
          toggleIdle: "text-emerald-800 hover:bg-emerald-100/70",
          toggleWrap: "bg-white border-emerald-200",
        }
      : {
          wrap: "bg-amber-50/75 border-amber-200/90",
          badge: "text-amber-700",
          digitBox: "bg-slate-900 text-amber-300 border-amber-400/40",
          stepBtn:
            "bg-white hover:bg-amber-100 text-amber-900 border-amber-200 hover:border-amber-400",
          toggleActive: "bg-amber-500 text-white",
          toggleIdle: "text-amber-900 hover:bg-amber-100/70",
          toggleWrap: "bg-white border-amber-200",
        };

  return (
    <div
      className={`inline-flex flex-wrap items-center gap-3 sm:gap-4 rounded-2xl border-2 px-3.5 py-2.5 sm:px-4 sm:py-3 ${styles.wrap}`}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        <Clock size={16} className={styles.badge} />
        <span className={`text-xs font-bold whitespace-nowrap ${styles.badge}`}>
          시계 맞추기
        </span>
      </div>

      {/* [ HH ] : [ MM ] Steppers */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Hour Column */}
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => onChange({ hour: stepHour(hour, 1), minute })}
            aria-label="시 올리기"
            className={`w-14 h-7 rounded-lg border flex items-center justify-center cursor-pointer transition-colors active:scale-95 ${styles.stepBtn}`}
          >
            <ChevronUp size={16} strokeWidth={2.5} />
          </button>
          <div
            className={`w-14 h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-[1.7rem] font-bold tabular-nums tracking-wider shadow-inner font-english ${styles.digitBox}`}
            style={{ fontFamily: "'Fredoka', sans-serif" }}
          >
            {pad2(hour)}
          </div>
          <button
            type="button"
            onClick={() => onChange({ hour: stepHour(hour, -1), minute })}
            aria-label="시 내리기"
            className={`w-14 h-7 rounded-lg border flex items-center justify-center cursor-pointer transition-colors active:scale-95 ${styles.stepBtn}`}
          >
            <ChevronDown size={16} strokeWidth={2.5} />
          </button>
          <span className="text-[11px] font-bold text-slate-500">시</span>
        </div>

        <span
          className="text-2xl sm:text-3xl font-bold text-slate-700 pb-5 select-none"
          style={{ fontFamily: "'Fredoka', sans-serif" }}
        >
          :
        </span>

        {/* Minute Column */}
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() =>
              onChange({ hour, minute: stepMinute(minute, 1, effectiveStep) })
            }
            aria-label={`분 올리기 (+${effectiveStep}분)`}
            className={`w-14 h-7 rounded-lg border flex items-center justify-center cursor-pointer transition-colors active:scale-95 ${styles.stepBtn}`}
          >
            <ChevronUp size={16} strokeWidth={2.5} />
          </button>
          <div
            className={`w-14 h-12 rounded-xl border-2 flex items-center justify-center text-2xl sm:text-[1.7rem] font-bold tabular-nums tracking-wider shadow-inner font-english ${styles.digitBox}`}
            style={{ fontFamily: "'Fredoka', sans-serif" }}
          >
            {pad2(minute)}
          </div>
          <button
            type="button"
            onClick={() =>
              onChange({ hour, minute: stepMinute(minute, -1, effectiveStep) })
            }
            aria-label={`분 내리기 (-${effectiveStep}분)`}
            className={`w-14 h-7 rounded-lg border flex items-center justify-center cursor-pointer transition-colors active:scale-95 ${styles.stepBtn}`}
          >
            <ChevronDown size={16} strokeWidth={2.5} />
          </button>
          <span className="text-[11px] font-bold text-slate-500">분</span>
        </div>
      </div>

      {/* Grade 5 Only: 5분 / 1분 Increment Toggle */}
      {allowOneMinuteToggle && (
        <div
          className={`inline-flex items-center p-0.5 rounded-xl border shrink-0 ${styles.toggleWrap}`}
          role="group"
          aria-label="분 단위 선택"
        >
          <button
            type="button"
            onClick={() => onMinuteStepChange(5)}
            className={`h-8 px-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
              minuteStep === 5 ? styles.toggleActive : styles.toggleIdle
            }`}
          >
            5분
          </button>
          <button
            type="button"
            onClick={() => onMinuteStepChange(1)}
            className={`h-8 px-2.5 rounded-lg text-xs font-bold cursor-pointer transition-colors whitespace-nowrap ${
              minuteStep === 1 ? styles.toggleActive : styles.toggleIdle
            }`}
          >
            1분
          </button>
        </div>
      )}
    </div>
  );
}
