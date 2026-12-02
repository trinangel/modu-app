"use client";

import { Volume2 } from "lucide-react";
import { Grade, ViewId, VoiceGender } from "@/lib/types";
import { getGradeUiCopy } from "@/utils/gradeLanguage";

interface HeaderProps {
  grade: Grade;
  setGrade: (g: Grade) => void;
  view: ViewId;
  setView: (v: ViewId) => void;
  starCount: number;
  voiceGender: VoiceGender;
  setVoiceGender: (gender: VoiceGender) => void;
}

const gradePastelStyles: Record<
  Grade,
  { btnInactive: string; btnActive: string }
> = {
  // 3rd Grade: Soft Pastel Red / Coral
  3: {
    btnInactive:
      "bg-rose-50/90 border-rose-200/90 text-rose-900 hover:bg-rose-100/90 hover:border-rose-300",
    btnActive:
      "bg-gradient-to-r from-rose-200 via-red-200 to-orange-200 text-rose-950 border-rose-400 shadow-sm shadow-rose-300/30 ring-2 ring-rose-300/70",
  },
  // 4th Grade: Soft Pastel Yellow
  4: {
    btnInactive:
      "bg-amber-50/90 border-amber-200/90 text-amber-900 hover:bg-amber-100/90 hover:border-amber-300",
    btnActive:
      "bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-200 text-amber-950 border-amber-400 shadow-sm shadow-amber-300/30 ring-2 ring-amber-300/70",
  },
  // 5th Grade: Soft Pastel Green
  5: {
    btnInactive:
      "bg-emerald-50/90 border-emerald-200/90 text-emerald-900 hover:bg-emerald-100/90 hover:border-emerald-300",
    btnActive:
      "bg-gradient-to-r from-emerald-200 via-teal-200 to-lime-200 text-emerald-950 border-emerald-400 shadow-sm shadow-emerald-300/30 ring-2 ring-emerald-300/70",
  },
  // 6th Grade: Soft Pastel Blue
  6: {
    btnInactive:
      "bg-sky-50/90 border-sky-200/90 text-sky-900 hover:bg-sky-100/90 hover:border-sky-300",
    btnActive:
      "bg-gradient-to-r from-sky-200 via-blue-200 to-indigo-200 text-sky-950 border-sky-400 shadow-sm shadow-sky-300/30 ring-2 ring-sky-300/70",
  },
};

export default function Header({
  grade,
  setGrade,
  view,
  setView,
  starCount,
  voiceGender,
  setVoiceGender,
}: HeaderProps) {
  const ui = getGradeUiCopy(grade);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs transition-all">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10">
        {/* Top bar: Bigger Brand Logo + 5 Equal-Sized h-12 Nav Tabs + h-12 Right Action Buttons */}
        <div className="flex items-center justify-between py-3 sm:py-3.5 gap-3 lg:gap-6">
          {/* Logo Branding ("M" in Londrina Solid, "MODU" in Londrina Sketch) */}
          <button
            onClick={() => setView("dashboard")}
            className="flex items-center gap-3 text-left group transition-transform hover:scale-[1.01] shrink-0 cursor-pointer"
          >
            <div
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-600 flex items-center justify-center shadow-md shadow-amber-500/25 text-white text-3xl sm:text-4xl leading-none group-hover:rotate-2 transition-transform font-ui"
              style={{ fontFamily: "'Londrina Solid', sans-serif" }}
            >
              M
            </div>
            <span
              className="text-3xl sm:text-4xl lg:text-5xl font-normal text-amber-950 tracking-wider leading-none font-logo"
              style={{ fontFamily: "'Londrina Sketch', cursive" }}
            >
              MODU
            </span>
          </button>

          {/* Center Navigation Tabs (5 Strictly Equal-Width Tabs, Same Size Across Grades 3-6, Zero Cutoff) */}
          <nav className="hidden md:grid grid-cols-5 gap-2 flex-1 max-w-[820px] min-w-0">
            <button
              onClick={() => setView("dashboard")}
              className={`w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                view === "dashboard"
                  ? "bg-amber-400 text-amber-950 border-amber-500 shadow-xs"
                  : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-amber-950 hover:bg-amber-100/70 hover:border-amber-300"
              }`}
            >
              <span>{ui.nav.home}</span>
            </button>
            <button
              onClick={() => setView("phonics")}
              className={`w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                view === "phonics"
                  ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                  : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-amber-900 hover:bg-amber-100/70 hover:border-amber-300"
              }`}
            >
              <span>{ui.nav.phonics}</span>
            </button>
            <button
              onClick={() => setView("vocabulary")}
              className={`w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                view === "vocabulary"
                  ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                  : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-indigo-800 hover:bg-amber-100/70 hover:border-amber-300"
              }`}
            >
              <span>{ui.nav.vocabulary}</span>
            </button>
            <button
              onClick={() => setView("sentences")}
              className={`w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                view === "sentences"
                  ? "bg-rose-500 text-white border-rose-600 shadow-xs"
                  : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-rose-800 hover:bg-amber-100/70 hover:border-amber-300"
              }`}
            >
              <span>{ui.nav.sentences}</span>
            </button>
            <button
              onClick={() => setView("game")}
              className={`w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                view === "game"
                  ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                  : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-emerald-800 hover:bg-amber-100/70 hover:border-amber-300"
              }`}
            >
              <span>{ui.nav.game}</span>
            </button>
          </nav>

          {/* Right Action Cluster (Consistent Width Across Grades 3-6) */}
          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            {/* Voice Gender Switcher with Clear Speaker + Label */}
            <div
              className="h-11 lg:h-12 px-1.5 rounded-xl bg-amber-50/80 border-2 border-amber-200/80 flex items-center gap-1.5"
              role="group"
              aria-label="영어 음성 선택"
              title="영어 발음 목소리 선택 (여성 / 남성)"
            >
              <span className="inline-flex items-center gap-1 pl-1.5 pr-0.5 text-xs lg:text-sm text-amber-900 whitespace-nowrap select-none">
                <Volume2 size={15} className="text-amber-700 shrink-0" />
                <span>{grade === 3 ? "음성" : "Voice"}</span>
              </span>
              <div className="grid grid-cols-2 gap-1">
                <button
                  onClick={() => setVoiceGender("female")}
                  className={`h-8 lg:h-9 min-w-[78px] xl:min-w-[92px] px-2 rounded-lg text-xs lg:text-sm xl:text-base transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border ${
                    voiceGender === "female"
                      ? "bg-rose-100 text-rose-800 border-rose-300 shadow-2xs"
                      : "bg-white/80 border-amber-200/70 text-slate-600 hover:text-slate-900"
                  }`}
                  title="여성 영어 음성으로 듣기"
                >
                  <span>{ui.nav.voiceFemale}</span>
                </button>
                <button
                  onClick={() => setVoiceGender("male")}
                  className={`h-8 lg:h-9 min-w-[78px] xl:min-w-[92px] px-2 rounded-lg text-xs lg:text-sm xl:text-base transition-all flex items-center justify-center whitespace-nowrap cursor-pointer border ${
                    voiceGender === "male"
                      ? "bg-blue-100 text-blue-800 border-blue-300 shadow-2xs"
                      : "bg-white/80 border-amber-200/70 text-slate-600 hover:text-slate-900"
                  }`}
                  title="남성 영어 음성으로 듣기"
                >
                  <span>{ui.nav.voiceMale}</span>
                </button>
              </div>
            </div>

            {/* My Practice Set Button — Consistent Width Across Grades */}
            <button
              onClick={() => setView("myset")}
              className={`h-11 lg:h-12 sm:min-w-[162px] xl:min-w-[180px] px-3 rounded-xl text-sm lg:text-base xl:text-lg transition-all shadow-xs whitespace-nowrap cursor-pointer flex items-center justify-center gap-2 border-2 ${
                view === "myset"
                  ? "bg-gradient-to-r from-amber-400 to-amber-500 text-white border-amber-500 shadow-sm"
                  : "bg-amber-50 text-amber-950 hover:bg-amber-100 border-amber-200/90"
              }`}
            >
              <span className="hidden sm:inline">{ui.nav.myWordbook}</span>
              <span
                className={`min-w-[26px] h-6 px-2 rounded-lg text-sm flex items-center justify-center ${
                  view === "myset"
                    ? "bg-white text-amber-600"
                    : "bg-amber-400 text-white"
                }`}
              >
                {starCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row (visible only on small mobile screens below md) */}
        <div className="grid md:hidden grid-cols-5 gap-1.5 pb-2.5 pt-2 border-t border-amber-100/70">
          <button
            onClick={() => setView("dashboard")}
            className={`h-11 px-2 rounded-xl text-base transition-all flex items-center justify-center whitespace-nowrap ${
              view === "dashboard"
                ? "bg-amber-400 text-amber-950 shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-amber-950"
            }`}
          >
            <span className="truncate">{ui.nav.home}</span>
          </button>
          <button
            onClick={() => setView("phonics")}
            className={`h-11 px-2 rounded-xl text-base transition-all flex items-center justify-center whitespace-nowrap ${
              view === "phonics"
                ? "bg-amber-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-amber-900"
            }`}
          >
            <span className="truncate">{ui.nav.phonics}</span>
          </button>
          <button
            onClick={() => setView("vocabulary")}
            className={`h-11 px-2 rounded-xl text-base transition-all flex items-center justify-center whitespace-nowrap ${
              view === "vocabulary"
                ? "bg-indigo-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-indigo-800"
            }`}
          >
            <span className="truncate">{ui.nav.vocabulary}</span>
          </button>
          <button
            onClick={() => setView("sentences")}
            className={`h-11 px-2 rounded-xl text-base transition-all flex items-center justify-center whitespace-nowrap ${
              view === "sentences"
                ? "bg-rose-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-rose-800"
            }`}
          >
            <span className="truncate">{ui.nav.sentences}</span>
          </button>
          <button
            onClick={() => setView("game")}
            className={`h-11 px-2 rounded-xl text-base transition-all flex items-center justify-center whitespace-nowrap ${
              view === "game"
                ? "bg-emerald-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-emerald-800"
            }`}
          >
            <span className="truncate">{ui.nav.game}</span>
          </button>
        </div>

        {/* Grade-Based Pastel Color-Coded Selector Bar */}
        <div className="flex items-center justify-between gap-3 py-2.5 border-t border-amber-100/80">
          <span className="text-base sm:text-lg text-amber-950 pr-1 flex items-center whitespace-nowrap shrink-0">
            <span>{ui.nav.gradeLabel}</span>
          </span>

          <div className="grid grid-cols-4 gap-2.5 sm:gap-3 flex-1">
            {([3, 4, 5, 6] as Grade[]).map((g) => {
              const isActive = grade === g;
              const style = gradePastelStyles[g];
              return (
                <button
                  key={g}
                  onClick={() => setGrade(g)}
                  className={`h-12 px-3 sm:px-5 rounded-xl text-base sm:text-lg lg:text-xl transition-all duration-200 flex items-center justify-center gap-2 whitespace-nowrap border-2 cursor-pointer ${
                    isActive ? style.btnActive : style.btnInactive
                  }`}
                >
                  <span>{ui.nav.gradeButton(g)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
