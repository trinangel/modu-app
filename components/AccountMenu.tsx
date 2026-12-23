"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookMarked,
  ChevronDown,
  LogIn,
  LogOut,
  RotateCcw,
  Settings,
  Trophy,
  UserCircle2,
  UserPlus,
} from "lucide-react";
import type { StudentProfilePublic } from "@/lib/studentAuth";

interface Props {
  profile: StudentProfilePublic | null;
  reviewWordCount: number;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onOpenMyWordbook: () => void;
  onOpenReviewWords: () => void;
  onOpenGameRecords: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export default function AccountMenu({
  profile,
  reviewWordCount,
  onOpenLogin,
  onOpenRegister,
  onOpenMyWordbook,
  onOpenReviewWords,
  onOpenGameRecords,
  onOpenSettings,
  onLogout,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearHoverTimer = () => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  useEffect(() => () => clearHoverTimer(), []);

  const handleMouseEnter = () => {
    clearHoverTimer();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    clearHoverTimer();
    hoverCloseTimer.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  const runAction = (fn: () => void) => {
    setIsOpen(false);
    fn();
  };

  return (
    <div
      ref={containerRef}
      className="relative shrink-0"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title={profile ? `내 계정 (${profile.displayNickname})` : "내 계정"}
        className={`modu-tactile-btn h-11 sm:h-12 lg:h-14 px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm lg:text-base font-normal shadow-xs whitespace-nowrap cursor-pointer flex items-center gap-1.5 border-2 transition-colors ${
          profile
            ? "bg-emerald-50 text-emerald-900 border-emerald-300 hover:bg-emerald-100"
            : "bg-white text-slate-700 border-slate-200 hover:bg-amber-50 hover:border-amber-300"
        }`}
      >
        <UserCircle2
          size={18}
          className={`shrink-0 ${profile ? "text-emerald-600" : "text-slate-500"}`}
        />
        <span className="max-w-[96px] sm:max-w-[130px] truncate">
          {profile ? profile.displayNickname : "내 계정"}
        </span>
        <ChevronDown
          size={13}
          className={`shrink-0 opacity-75 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 mt-2 min-w-[244px] rounded-2xl bg-white border-2 border-amber-200/90 shadow-xl py-1.5 z-[80] animate-bounce-in"
        >
          {profile ? (
            <>
              <div className="px-4 py-2 border-b border-slate-100">
                <div className="text-xs font-jua-readable text-emerald-700">
                  로그인됨
                </div>
                <div
                  className="text-[15px] font-bold text-slate-900 truncate font-english"
                  style={{ fontFamily: "'Fredoka', sans-serif" }}
                >
                  {profile.displayNickname}
                </div>
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onOpenMyWordbook)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-slate-700 hover:bg-amber-50 hover:text-amber-950 flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <BookMarked size={16} className="text-amber-500 shrink-0" />
                <span>내 단어장</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onOpenReviewWords)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-slate-700 hover:bg-rose-50/70 hover:text-rose-900 flex items-center justify-between gap-2 cursor-pointer transition-colors whitespace-nowrap"
              >
                <span className="flex items-center gap-2.5">
                  <RotateCcw size={16} className="text-rose-500 shrink-0" />
                  <span>다시 볼 단어</span>
                </span>
                <span
                  className={`min-w-[22px] h-5 px-1.5 rounded-full text-xs inline-flex items-center justify-center ${
                    reviewWordCount > 0
                      ? "bg-rose-100 text-rose-700 border border-rose-200"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {reviewWordCount}
                </span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onOpenGameRecords)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-slate-700 hover:bg-amber-50 hover:text-amber-950 flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Trophy size={16} className="text-amber-500 shrink-0" />
                <span>내 게임 기록 보기</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onOpenSettings)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-slate-700 hover:bg-indigo-50 hover:text-indigo-900 flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <Settings size={16} className="text-indigo-500 shrink-0" />
                <span>계정 설정</span>
              </button>
              <div className="my-1 border-t border-slate-100" />
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onLogout)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <LogOut size={16} className="shrink-0" />
                <span>로그아웃</span>
              </button>
            </>
          ) : (
            <>
              <div className="px-4 py-2.5 border-b border-slate-100 text-[13px] font-normal text-slate-600 leading-snug break-keep">
                게스트로도 모든 기능을 자유롭게 쓸 수 있어요!
              </div>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onOpenLogin)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-slate-800 hover:bg-amber-50 hover:text-amber-950 flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <LogIn size={16} className="text-amber-500 shrink-0" />
                <span>로그인</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runAction(onOpenRegister)}
                className="w-full px-4 py-2.5 text-left text-[15px] font-jua-readable text-emerald-700 hover:bg-emerald-50 flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap"
              >
                <UserPlus size={16} className="text-emerald-600 shrink-0" />
                <span>새 계정 만들기</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
