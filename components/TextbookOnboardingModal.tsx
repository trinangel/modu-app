"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Check, X } from "lucide-react";
import type { Grade, PublisherId } from "@/lib/types";
import { getPublisherPickerCards } from "@/lib/textbookSelection";

interface Props {
  isOpen: boolean;
  isFirstVisit: boolean;
  initialGrade: Grade;
  initialPublisher: PublisherId | "all";
  onSelect: (grade: Grade, publisher: PublisherId | "all") => void;
  onClose?: () => void;
}

const GRADE_OPTIONS: {
  grade: Grade;
  label: string;
  emoji: string;
  inactive: string;
  active: string;
}[] = [
  {
    grade: 3,
    label: "3학년",
    emoji: "🌱",
    inactive: "bg-rose-50/80 border-rose-200 text-rose-900 hover:bg-rose-100/80",
    active: "bg-gradient-to-br from-rose-200 to-orange-200 border-rose-400 text-rose-950 ring-2 ring-rose-300 shadow-sm",
  },
  {
    grade: 4,
    label: "4학년",
    emoji: "🌊",
    inactive: "bg-amber-50/80 border-amber-200 text-amber-900 hover:bg-amber-100/80",
    active: "bg-gradient-to-br from-amber-200 to-yellow-200 border-amber-400 text-amber-950 ring-2 ring-amber-300 shadow-sm",
  },
  {
    grade: 5,
    label: "5학년",
    emoji: "🔮",
    inactive: "bg-emerald-50/80 border-emerald-200 text-emerald-900 hover:bg-emerald-100/80",
    active: "bg-gradient-to-br from-emerald-200 to-teal-200 border-emerald-400 text-emerald-950 ring-2 ring-emerald-300 shadow-sm",
  },
  {
    grade: 6,
    label: "6학년",
    emoji: "🚀",
    inactive: "bg-sky-50/80 border-sky-200 text-sky-900 hover:bg-sky-100/80",
    active: "bg-gradient-to-br from-sky-200 to-indigo-200 border-sky-400 text-sky-950 ring-2 ring-sky-300 shadow-sm",
  },
];

export default function TextbookOnboardingModal({
  isOpen,
  isFirstVisit,
  initialGrade,
  initialPublisher,
  onSelect,
  onClose,
}: Props) {
  const [draftGrade, setDraftGrade] = useState<Grade>(initialGrade);

  useEffect(() => {
    if (isOpen) {
      setDraftGrade(initialGrade);
    }
  }, [isOpen, initialGrade]);

  useEffect(() => {
    if (!isOpen || isFirstVisit || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isFirstVisit, onClose]);

  const publisherCards = useMemo(
    () => getPublisherPickerCards(draftGrade),
    [draftGrade]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="textbook-picker-title"
      onClick={() => {
        if (!isFirstVisit && onClose) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border-2 border-amber-200/90 shadow-2xl p-5 sm:p-7 space-y-6 animate-bounce-in relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-400 to-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-300/40 shrink-0">
              <BookOpen size={24} />
            </div>
            <div>
              <h2
                id="textbook-picker-title"
                className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug"
              >
                내 학년과 교과서를 선택해 주세요!
              </h2>
              <p className="text-sm sm:text-base text-slate-500 mt-0.5">
                한 번만 선택하면 모든 학습 메뉴가 내 교과서에 맞춰 열려요.
              </p>
            </div>
          </div>

          {!isFirstVisit && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Step 1: Grade Picker */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 text-xs font-black flex items-center justify-center">
              1
            </span>
            <span>몇 학년인가요?</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GRADE_OPTIONS.map((opt) => {
              const isSelected = draftGrade === opt.grade;
              return (
                <button
                  key={opt.grade}
                  type="button"
                  onClick={() => setDraftGrade(opt.grade)}
                  className={`modu-tactile-btn h-14 sm:h-16 rounded-2xl border-2 px-3 flex items-center justify-center gap-2 text-base sm:text-lg font-bold cursor-pointer transition-all ${
                    isSelected ? opt.active : opt.inactive
                  }`}
                >
                  <span className="text-xl leading-none">{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Publisher Picker */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-800 text-xs font-black flex items-center justify-center">
                2
              </span>
              <span>우리 학교 {draftGrade}학년 영어 교과서는 어디 건가요?</span>
            </div>
            {publisherCards.length > 0 && (
              <span className="text-xs font-semibold text-slate-400">
                2022 개정 {publisherCards.length}종
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {publisherCards.map((pub) => {
                const isCurrent =
                  !isFirstVisit &&
                  draftGrade === initialGrade &&
                  initialPublisher === pub.id;
                return (
                  <button
                    key={pub.id}
                    type="button"
                    onClick={() => onSelect(draftGrade, pub.id)}
                    className={`modu-tactile-btn group rounded-2xl border-2 px-3.5 py-3 text-left flex items-center gap-3 cursor-pointer transition-all ${
                      isCurrent
                        ? pub.cardActive
                        : `bg-white ${pub.cardBorder} ${pub.cardHover}`
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl ${pub.accentBg} text-white font-black text-base flex items-center justify-center shadow-xs shrink-0 group-hover:scale-105 transition-transform`}
                    >
                      {pub.badgeText}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm sm:text-base font-bold truncate ${pub.accentText}`}>
                        {pub.labelKo}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {pub.nameEn}
                      </div>
                    </div>
                    {isCurrent && (
                      <Check size={16} className={`${pub.accentText} shrink-0`} />
                    )}
                  </button>
                );
              })}
            </div>
        </div>

        {/* Bottom Escape Hatch */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => onSelect(draftGrade, "all")}
            className="w-full sm:w-auto h-11 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-sm font-bold cursor-pointer transition-colors"
          >
            교과서를 잘 모르겠어요 (전체 보기)
          </button>

          {!isFirstVisit && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-slate-400 hover:text-slate-700 px-3 py-1.5 cursor-pointer"
            >
              변경하지 않고 닫기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
