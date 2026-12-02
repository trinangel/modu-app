"use client";

import { useState, useMemo } from "react";
import {
  BookOpen,
  Mic,
  Sparkles,
  ChevronRight,
  Zap,
  Volume2,
  CheckCircle2,
  Search,
  X,
  RotateCw,
  Layers,
  ArrowRight,
  Filter,
} from "lucide-react";
import { Grade, ViewId, VoiceGender } from "@/lib/types";
import {
  vocabularyData,
  MINISTRY_CATEGORIES,
  CATEGORY_LABELS_KO,
  VocabWord,
} from "@/lib/data";
import VocabCard from "./VocabCard";

interface Props {
  grade: Grade;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  starredIds: Set<string>;
  toggleStar: (id: string) => void;
}

const gradeMeta: Record<
  Grade,
  { label: string; emoji: string; subtitle: string; unitTag: string }
> = {
  3: {
    label: "3학년",
    emoji: "🌱",
    subtitle: "처음 만나는 신나는 알파벳과 교과서 첫 단어!",
    unitTag: "Grade 3 Unit",
  },
  4: {
    label: "4학년",
    emoji: "🌊",
    subtitle: "자신감 있게 말하는 일상 영어 표현과 어휘 확장!",
    unitTag: "Grade 4 Unit",
  },
  5: {
    label: "5학년",
    emoji: "🔮",
    subtitle: "다양한 동작과 문장 구조를 배우는 실력 쑥쑥 단계!",
    unitTag: "Grade 5 Unit",
  },
  6: {
    label: "6학년",
    emoji: "🚀",
    subtitle: "생각을 조리 있게 표현하고 중학 영어를 준비해요!",
    unitTag: "6th Grade Unit",
  },
};

const CATEGORY_THEMES: Record<
  string,
  {
    icon: string;
    label: string;
    inactive: string;
    active: string;
  }
> = {
  All: {
    icon: "🌈",
    label: "전체",
    inactive: "bg-white text-slate-700 border-amber-200/80 hover:bg-amber-50 hover:border-amber-300",
    active: "bg-slate-900 text-white border-slate-900 shadow-sm",
  },
  "Animals & Nature": {
    icon: "🐾",
    label: "동물 및 자연",
    inactive: "bg-white text-emerald-900 border-emerald-200/90 hover:bg-emerald-50 hover:border-emerald-300",
    active: "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-400/30",
  },
  "Time, Seasons & Weather": {
    icon: "☀️",
    label: "시간 및 날씨",
    inactive: "bg-white text-sky-900 border-sky-200/90 hover:bg-sky-50 hover:border-sky-300",
    active: "bg-sky-600 text-white border-sky-600 shadow-sm shadow-sky-400/30",
  },
  "Daily Life & Hobbies": {
    icon: "🎨",
    label: "일상 및 취미",
    inactive: "bg-white text-violet-900 border-violet-200/90 hover:bg-violet-50 hover:border-violet-300",
    active: "bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-400/30",
  },
  "Places & Directions": {
    icon: "🗺️",
    label: "장소 및 길안내",
    inactive: "bg-white text-teal-900 border-teal-200/90 hover:bg-teal-50 hover:border-teal-300",
    active: "bg-teal-600 text-white border-teal-600 shadow-sm shadow-teal-400/30",
  },
  "School & Classroom": {
    icon: "🏫",
    label: "학교 및 교실",
    inactive: "bg-white text-amber-900 border-amber-200/90 hover:bg-amber-50 hover:border-amber-300",
    active: "bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-400/30",
  },
  "Food & Meals": {
    icon: "🍎",
    label: "음식 및 식사",
    inactive: "bg-white text-rose-900 border-rose-200/90 hover:bg-rose-50 hover:border-rose-300",
    active: "bg-rose-500 text-white border-rose-500 shadow-sm shadow-rose-400/30",
  },
  "Personal & Greetings": {
    icon: "👋",
    label: "인사 및 소개",
    inactive: "bg-white text-orange-900 border-orange-200/90 hover:bg-orange-50 hover:border-orange-300",
    active: "bg-orange-500 text-white border-orange-500 shadow-sm shadow-orange-400/30",
  },
  "Feelings & Health": {
    icon: "💖",
    label: "감정 및 건강",
    inactive: "bg-white text-pink-900 border-pink-200/90 hover:bg-pink-50 hover:border-pink-300",
    active: "bg-pink-500 text-white border-pink-500 shadow-sm shadow-pink-400/30",
  },
};

export default function Dashboard({
  grade,
  setView,
  voiceGender = "female",
  starredIds,
  toggleStar,
}: Props) {
  const meta = gradeMeta[grade];

  // Interactive flashcard states on dashboard
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [globalFlipped, setGlobalFlipped] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(8);

  // Grade-filtered words
  const gradeWords = useMemo(() => {
    return vocabularyData.filter((w) => w.grade === grade);
  }, [grade]);

  // Compute category counts for current grade
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: gradeWords.length };
    Object.keys(CATEGORY_THEMES).forEach((cat) => {
      if (cat !== "All") {
        counts[cat] = gradeWords.filter(
          (w) => (w.category || w.theme) === cat
        ).length;
      }
    });
    return counts;
  }, [gradeWords]);

  // Filtered words based on category and search query
  const filteredWords = useMemo(() => {
    let list = gradeWords;
    if (selectedCategory !== "All") {
      list = list.filter((w) => (w.category || w.theme) === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (w) =>
          (w.word || w.english || "").toLowerCase().includes(q) ||
          (w.meaning || w.korean || "").toLowerCase().includes(q) ||
          (w.phonics || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [gradeWords, selectedCategory, searchQuery]);

  const displayedWords = useMemo(() => {
    return filteredWords.slice(0, visibleCount);
  }, [filteredWords, visibleCount]);

  const modules = [
    {
      id: "phonics" as ViewId,
      title: "Phonics & Alphabet",
      korean: "파닉스 & 알파벳",
      description: "Learn letter sounds and pronunciation patterns",
      descKo: "A부터 Z까지 26개 알파벳 소리와 규칙을 자연스러운 원어민 발음으로 익혀요.",
      badgeBg: "bg-amber-100 text-amber-600 shadow-md shadow-amber-100",
      pillBadge: "bg-amber-100/80 text-amber-800 border-amber-200",
      btnBg: "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white shadow-amber-300/40",
      icon: <Sparkles size={26} className="text-amber-600" />,
      tag: "26 알파벳 3D 카드",
    },
    {
      id: "vocabulary" as ViewId,
      title: "Curriculum Vocabulary",
      korean: "교과서 핵심 어휘",
      description: "Master key words from your English textbook",
      descKo: "초등 3~6학년 교과서 주제별 필수 단어를 3D 플래시카드로 완벽하게 마스터해요.",
      badgeBg: "bg-indigo-100 text-indigo-600 shadow-md shadow-indigo-100",
      pillBadge: "bg-indigo-100/80 text-indigo-800 border-indigo-200",
      btnBg: "bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white shadow-indigo-300/40",
      icon: <BookOpen size={26} className="text-indigo-600" />,
      tag: "교과서 단어 & 별표 복습",
      featured: true,
    },
    {
      id: "sentences" as ViewId,
      title: "Sentence Patterns & Speaking",
      korean: "문장 패턴 & 말하기",
      description: "Practice common sentence patterns for real conversation",
      descKo: "자주 쓰이는 핵심 문장 패턴과 실생활 예문으로 입체 회화를 연습해요.",
      badgeBg: "bg-rose-100 text-rose-600 shadow-md shadow-rose-100",
      pillBadge: "bg-rose-100/80 text-rose-800 border-rose-200",
      btnBg: "bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-rose-300/40",
      icon: <Mic size={26} className="text-rose-600" />,
      tag: "패턴 회화 & 말하기",
    },
  ];

  return (
    <div className="space-y-10 animate-bounce-in">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. Large Warm Yellow/Orange Hero Banner */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="rounded-3xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 shadow-xl shadow-amber-500/20 p-6 sm:p-8 text-white relative overflow-hidden">
        {/* Soft radial glowing circles */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 rounded-full blur-2xl -translate-y-24 translate-x-24 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-300/30 rounded-full blur-xl translate-y-20 -translate-x-16 pointer-events-none" />

        <div className="relative z-10 space-y-4">
          {/* Floating glassmorphism rectangular badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-white/25 backdrop-blur-md border border-white/35 text-amber-950 px-3 py-1 rounded-xl text-xs font-black tracking-wide shadow-2xs">
              ⭐ MODU {meta.unitTag}
            </span>
            <span className="bg-white/25 backdrop-blur-md border border-white/35 text-white px-3 py-1 rounded-xl text-xs font-bold">
              {meta.label} 맞춤 학습
            </span>
            <span className="bg-amber-950/20 backdrop-blur-md border border-white/25 text-amber-100 px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 ml-auto">
              <Volume2 size={13} />
              <span>원어민 음성: {voiceGender === "female" ? "👩 Ava (여성)" : "👨 Guy (남성)"}</span>
            </span>
          </div>

          {/* Friendly Elementary Typography */}
          <div className="flex items-center gap-3">
            <span className="text-4xl sm:text-5xl filter drop-shadow">{meta.emoji}</span>
            <div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-tight text-white drop-shadow-xs">
                반가워요! {meta.label} 영어 학습을 시작해볼까요?
              </h1>
              <p className="text-amber-100/95 text-sm sm:text-base font-semibold mt-1">
                {meta.subtitle}
              </p>
            </div>
          </div>

          {/* Bilingual Tagline */}
          <div className="bg-white/15 backdrop-blur-md rounded-2xl p-3 border border-white/25 text-xs sm:text-sm text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
            <div>
              <span className="font-extrabold text-amber-200">KO</span> &ldquo;모두가 즐겁게 배우는 모듈형 영어, 한 유닛씩 완성하는 맞춤 학습&rdquo;
            </div>
            <div className="text-white/85 text-[11px] sm:text-xs font-medium">
              <span className="font-bold text-amber-200">EN</span> &ldquo;Modular English Learning for Everyone&rdquo;
            </div>
          </div>

          {/* Quick highlight boxes */}
          <div className="flex flex-wrap gap-2 text-xs font-bold pt-1">
            <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-xl flex items-center gap-1 text-amber-950 font-black">
              <CheckCircle2 size={13} className="text-white" /> 3D 플래시카드 뒤집기
            </span>
            <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-xl flex items-center gap-1 text-white">
              <CheckCircle2 size={13} className="text-amber-200" /> 고품질 원어민 TTS (여성/남성)
            </span>
            <span className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-xl flex items-center gap-1 text-white">
              <CheckCircle2 size={13} className="text-amber-200" /> 전체 카드 일괄 뒤집기 지원
            </span>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. The 3 Core Landing Modules Cards */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <span>📚</span>
              <span>{meta.label} 핵심 학습 코스</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              원하는 학습 모듈을 선택하여 맞춤형 영어 학습을 시작하세요.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {modules.map((mod) => (
            <div
              key={mod.id}
              onClick={() => setView(mod.id)}
              className={`bg-white rounded-3xl border-2 p-6 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
                mod.featured
                  ? "border-amber-300/90 ring-2 ring-amber-200/80 ring-offset-2"
                  : "border-amber-100 hover:border-amber-200"
              }`}
            >
              {/* Top row */}
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${mod.badgeBg}`}
                >
                  {mod.icon}
                </div>
                <span
                  className={`text-[11px] font-bold px-3 py-1 rounded-xl border ${mod.pillBadge}`}
                >
                  {mod.tag}
                </span>
              </div>

              {/* Content */}
              <div className="space-y-2">
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight group-hover:text-amber-600 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm font-bold text-amber-900/70">{mod.korean}</p>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  {mod.descKo}
                </p>
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <button
                  className={`w-full py-2.5 px-5 rounded-xl font-bold text-xs sm:text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 ${mod.btnBg}`}
                >
                  <span>시작하기</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. Interactive Vocabulary & 3D Flashcard View */}
      {/* ───────────────────────────────────────────────────────────── */}
      <section className="bg-white rounded-3xl border-2 border-amber-100 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-amber-100">
          <div>
            <div className="inline-flex items-center gap-1.5 bg-amber-100/80 text-amber-900 text-xs font-black px-3 py-1 rounded-xl mb-2">
              <Sparkles size={13} className="text-amber-600" />
              <span>3D 인터랙티브 플래시카드 & 원어민 발음</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
              <span>🗂️</span>
              <span>{meta.label} 교과서 필수 단어장</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              카드를 클릭하면 3D로 뒤집히며 한국어 뜻과 예문이 나타납니다. 스피커(🔊)로 발음을 듣고 별표(★)를 눌러 복습하세요.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Global Flip Button */}
            <button
              onClick={() => setGlobalFlipped((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all border shadow-2xs hover:scale-102 active:scale-98 cursor-pointer ${
                globalFlipped
                  ? "bg-amber-500 text-white border-amber-500 shadow-amber-300"
                  : "bg-amber-50/70 text-amber-950 border-amber-200/90 hover:bg-amber-100"
              }`}
            >
              <RotateCw size={13} className={globalFlipped ? "rotate-180 transition-transform" : ""} />
              <span>{globalFlipped ? "앞면으로 뒤집기" : "전체 카드 뒤집기"}</span>
            </button>

            {/* Jump to Full Vocabulary Module */}
            <button
              onClick={() => setView("vocabulary")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition-all shadow-2xs"
            >
              <span>전체 단어장 보기</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Real-time Search Bar & Live Counter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-500"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="단어(cat, apple...) 또는 뜻(고양이, 사과...)을 실시간 검색해보세요"
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-amber-50/50 border border-amber-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                title="검색어 지우기"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-start gap-2">
            <span className="text-xs font-bold text-amber-950/80 bg-amber-50 px-3 py-2 rounded-xl border border-amber-200 whitespace-nowrap">
              검색 결과: <strong className="text-amber-600">{filteredWords.length}</strong>개 단어
            </span>
          </div>
        </div>

        {/* Thematic Category Filter Pills */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span className="flex items-center gap-1.5">
              <Filter size={13} className="text-amber-600" />
              <span>주제별 카테고리 필터</span>
            </span>
            {selectedCategory !== "All" && (
              <button
                onClick={() => setSelectedCategory("All")}
                className="text-amber-600 hover:underline text-[11px]"
              >
                전체 보기로 초기화
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(CATEGORY_THEMES).map(([catKey, theme]) => {
              const isActive = selectedCategory === catKey;
              const count = categoryCounts[catKey] ?? 0;
              if (catKey !== "All" && count === 0) return null;

              return (
                <button
                  key={catKey}
                  onClick={() => {
                    setSelectedCategory(catKey);
                    setVisibleCount(8);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 border shadow-2xs hover:scale-102 active:scale-98 cursor-pointer ${
                    isActive ? theme.active : theme.inactive
                  }`}
                >
                  <span>{theme.icon}</span>
                  <span>{theme.label}</span>
                  <span
                    className={`ml-1 text-[10px] font-black px-1.5 py-0.2 rounded-lg ${
                      isActive ? "bg-white/30 text-white" : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flashcard Grid View */}
        {displayedWords.length > 0 ? (
          <div className="space-y-6 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {displayedWords.map((word) => (
                <VocabCard
                  key={word.id}
                  word={word}
                  isStarred={starredIds.has(word.id)}
                  onToggleStar={toggleStar}
                  voiceGender={voiceGender}
                  forceFlipped={globalFlipped}
                />
              ))}
            </div>

            {/* Pagination / Show More Button */}
            {filteredWords.length > visibleCount && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 8)}
                  className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 shadow-xs hover:shadow-md transition-all flex items-center gap-2"
                >
                  <span>더 많은 {meta.label} 단어 보기 (+8)</span>
                  <span className="text-xs text-amber-600 font-black">
                    ({visibleCount}/{filteredWords.length})
                  </span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 px-4 rounded-3xl bg-amber-50/50 border border-dashed border-amber-200 space-y-3">
            <div className="text-4xl">🔍</div>
            <h3 className="text-base font-bold text-slate-700">검색된 단어가 없습니다</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              &lsquo;{searchQuery}&rsquo; 검색어 또는 선택한 카테고리에 해당하는 단어가 없습니다. 다른 검색어를 입력해보세요!
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="px-4 py-1.5 rounded-xl text-xs font-bold bg-amber-400 text-amber-950 hover:bg-amber-500 transition-colors"
            >
              필터 및 검색어 초기화
            </button>
          </div>
        )}
      </section>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. SaaS Printable Worksheets Roadmap Teaser */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-sky-50 via-teal-50/60 to-indigo-50/50 border border-sky-200/80 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-400 text-white flex items-center justify-center flex-shrink-0 text-2xl shadow-sm">
            🩵
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-800">
                선생님 & 학부모님을 위한 맞춤 학습지 출력 (Printables)
              </span>
              <span className="bg-sky-200 text-sky-900 text-[10px] font-black px-2 py-0.5 rounded-lg uppercase">
                Coming Soon
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 font-medium">
              클릭 한 번으로 2022 개정 초등 필수 단어 쓰기 연습장, 단어 카드 시험지, 퀴즈 워크시트를 A4 PDF로 인쇄할 수 있습니다.
            </p>
          </div>
        </div>
        <button
          disabled
          className="px-4 py-2 rounded-xl text-xs font-bold bg-white text-sky-900 border border-sky-200 cursor-not-allowed opacity-85 whitespace-nowrap shadow-2xs"
        >
          출력 기능 준비 중 🖨️
        </button>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 5. Quick Interactive Tip Card */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50/60 border border-amber-200/90 rounded-3xl p-5 flex items-center gap-4 shadow-xs">
        <div className="w-11 h-11 rounded-2xl bg-amber-400 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
          <Zap size={22} />
        </div>
        <div className="space-y-0.5 flex-1">
          <div className="text-xs font-black text-amber-950 uppercase tracking-wide">
            💡 MODU 3D 플래시카드 & 발음 가이드
          </div>
          <p className="text-xs sm:text-sm text-slate-700 font-medium">
            카드를 클릭하면 <strong>3D 애니메이션으로 뒤집히며 한국어 뜻과 예문</strong>이 나타나요. 상단의 <strong>&ldquo;전체 카드 뒤집기&rdquo;</strong> 버튼으로 모든 카드를 한 번에 확인할 수도 있습니다!
          </p>
        </div>
      </div>
    </div>
  );
}
