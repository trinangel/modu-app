"use client";

import { useState, useEffect, useMemo } from "react";
import {
  BookOpen,
  MessageCircle,
  Sparkles,
  ChevronRight,
  Zap,
  Volume2,
  CheckCircle2,
  Star,
  Gamepad2,
} from "lucide-react";
import { Grade, ViewId, VoiceGender, WordCollection } from "@/lib/types";
import {
  DEFAULT_COLLECTION_ID,
  createDefaultCollection,
  loadCollectionsFromStorage,
  saveCollectionsToStorage,
  getAllCollectedWordIds,
  addCustomCollection,
  updateCollectionMeta,
  removeCollection,
  toggleWordInCollection,
} from "@/lib/collections";
import VocabularyModule from "@/components/VocabularyModule";
import PhonicsModule from "@/components/PhonicsModule";
import SentencesModule from "@/components/SentencesModule";
import MySetView from "@/components/MySetView";
import MatchingGameModule from "@/components/MatchingGameModule";
import { getGradeUiCopy } from "@/utils/gradeLanguage";

const grades: { grade: Grade; label: string; emoji: string }[] = [
  { grade: 3, label: "3학년", emoji: "🌱" },
  { grade: 4, label: "4학년", emoji: "🌊" },
  { grade: 5, label: "5학년", emoji: "🔮" },
  { grade: 6, label: "6학년", emoji: "🚀" },
];

const gradeMeta: Record<
  Grade,
  {
    label: string;
    emoji: string;
    subtitle: string;
    unitTag: string;
    btnInactive: string;
    btnActive: string;
    bannerBg: string;
    bannerGlowA: string;
    bannerGlowB: string;
    bannerTitleText: string;
    bannerSubText: string;
    bannerTagPill: string;
    bannerModePill: string;
    bannerIconBox: string;
    bannerVoicePill: string;
  }
> = {
  // 3rd Grade: Soft Pastel Red / Coral
  3: {
    label: "3학년",
    emoji: "🌱",
    subtitle: "처음 만나는 신나는 알파벳과 교과서 첫 단어!",
    unitTag: "Grade 3 Unit",
    btnInactive:
      "bg-rose-50/90 border-rose-200/90 text-rose-900 hover:bg-rose-100/90 hover:border-rose-300",
    btnActive:
      "bg-gradient-to-r from-rose-200 via-red-200 to-orange-200 text-rose-950 border-rose-400 shadow-sm shadow-rose-300/30 ring-2 ring-rose-300/70",
    bannerBg:
      "bg-gradient-to-r from-rose-200/95 via-red-100/95 to-orange-100/95 border-b border-rose-300/80 text-rose-950",
    bannerGlowA: "bg-rose-300/25",
    bannerGlowB: "bg-orange-200/30",
    bannerTitleText: "text-rose-950",
    bannerSubText: "text-rose-900/90",
    bannerTagPill: "bg-white/90 text-rose-950 border-rose-300",
    bannerModePill: "bg-rose-300/45 text-rose-950 border-rose-400/50",
    bannerIconBox: "bg-white/80 border-rose-300/80 text-rose-950",
    bannerVoicePill: "bg-white/75 border-rose-300/80 text-rose-950",
  },
  // 4th Grade: Soft Pastel Yellow
  4: {
    label: "4학년",
    emoji: "🌊",
    subtitle: "자신감 있게 말하는 일상 영어 표현과 어휘 확장!",
    unitTag: "Grade 4 Unit",
    btnInactive:
      "bg-amber-50/90 border-amber-200/90 text-amber-900 hover:bg-amber-100/90 hover:border-amber-300",
    btnActive:
      "bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-200 text-amber-950 border-amber-400 shadow-sm shadow-amber-300/30 ring-2 ring-amber-300/70",
    bannerBg:
      "bg-gradient-to-r from-amber-200/95 via-yellow-100/95 to-amber-100/95 border-b border-amber-300/80 text-amber-950",
    bannerGlowA: "bg-yellow-300/25",
    bannerGlowB: "bg-amber-200/30",
    bannerTitleText: "text-amber-950",
    bannerSubText: "text-amber-900/90",
    bannerTagPill: "bg-white/90 text-amber-950 border-amber-300",
    bannerModePill: "bg-amber-300/45 text-amber-950 border-amber-400/50",
    bannerIconBox: "bg-white/80 border-amber-300/80 text-amber-950",
    bannerVoicePill: "bg-white/75 border-amber-300/80 text-amber-950",
  },
  // 5th Grade: Soft Pastel Green
  5: {
    label: "5학년",
    emoji: "🔮",
    subtitle: "다양한 동작과 문장 구조를 배우는 실력 쑥쑥 단계!",
    unitTag: "Grade 5 Unit",
    btnInactive:
      "bg-emerald-50/90 border-emerald-200/90 text-emerald-900 hover:bg-emerald-100/90 hover:border-emerald-300",
    btnActive:
      "bg-gradient-to-r from-emerald-200 via-teal-200 to-lime-200 text-emerald-950 border-emerald-400 shadow-sm shadow-emerald-300/30 ring-2 ring-emerald-300/70",
    bannerBg:
      "bg-gradient-to-r from-emerald-200/95 via-teal-100/95 to-lime-100/95 border-b border-emerald-300/80 text-emerald-950",
    bannerGlowA: "bg-emerald-300/25",
    bannerGlowB: "bg-lime-200/30",
    bannerTitleText: "text-emerald-950",
    bannerSubText: "text-emerald-900/90",
    bannerTagPill: "bg-white/90 text-emerald-950 border-emerald-300",
    bannerModePill: "bg-emerald-300/45 text-emerald-950 border-emerald-400/50",
    bannerIconBox: "bg-white/80 border-emerald-300/80 text-emerald-950",
    bannerVoicePill: "bg-white/75 border-emerald-300/80 text-emerald-950",
  },
  // 6th Grade: Soft Pastel Blue
  6: {
    label: "6학년",
    emoji: "🚀",
    subtitle: "생각을 조리 있게 표현하고 중학 영어를 준비해요!",
    unitTag: "6th Grade Unit",
    btnInactive:
      "bg-sky-50/90 border-sky-200/90 text-sky-900 hover:bg-sky-100/90 hover:border-sky-300",
    btnActive:
      "bg-gradient-to-r from-sky-200 via-blue-200 to-indigo-200 text-sky-950 border-sky-400 shadow-sm shadow-sky-300/30 ring-2 ring-sky-300/70",
    bannerBg:
      "bg-gradient-to-r from-sky-200/95 via-blue-100/95 to-indigo-100/95 border-b border-sky-300/80 text-sky-950",
    bannerGlowA: "bg-sky-300/25",
    bannerGlowB: "bg-indigo-200/30",
    bannerTitleText: "text-sky-950",
    bannerSubText: "text-sky-900/90",
    bannerTagPill: "bg-white/90 text-sky-950 border-sky-300",
    bannerModePill: "bg-sky-300/45 text-sky-950 border-sky-400/50",
    bannerIconBox: "bg-white/80 border-sky-300/80 text-sky-950",
    bannerVoicePill: "bg-white/75 border-sky-300/80 text-sky-950",
  },
};

export default function Home() {
  const [grade, setGrade] = useState<Grade>(3);
  const [view, setView] = useState<ViewId>("dashboard");
  const [collections, setCollections] = useState<WordCollection[]>(() => [
    createDefaultCollection(),
  ]);
  const [activeCollectionId, setActiveCollectionId] =
    useState<string>(DEFAULT_COLLECTION_ID);
  const [collectionsHydrated, setCollectionsHydrated] =
    useState<boolean>(false);
  const [voiceGender, setVoiceGender] = useState<VoiceGender>("female");

  // Load collections & preferences from localStorage on client mount
  useEffect(() => {
    try {
      const loaded = loadCollectionsFromStorage();
      setCollections(loaded);
      setCollectionsHydrated(true);

      const savedGender = localStorage.getItem("modu-voice-gender") as VoiceGender;
      if (savedGender === "female" || savedGender === "male") {
        setVoiceGender(savedGender);
      }
    } catch {
      setCollectionsHydrated(true);
    }
  }, []);

  // Persist collections to localStorage whenever they change after hydration
  useEffect(() => {
    if (!collectionsHydrated) return;
    saveCollectionsToStorage(collections);
  }, [collections, collectionsHydrated]);

  // All word IDs present in at least one collection
  const starredIds = useMemo(
    () => getAllCollectedWordIds(collections),
    [collections]
  );

  const handleSetVoiceGender = (gender: VoiceGender) => {
    setVoiceGender(gender);
    try {
      localStorage.setItem("modu-voice-gender", gender);
    } catch {}
  };

  // Toggles a word in the default collection (or removes from all if starred and only in default)
  const toggleStar = (wordId: string) => {
    setCollections((prev) =>
      toggleWordInCollection(prev, DEFAULT_COLLECTION_ID, wordId)
    );
  };

  const handleToggleWordInCollection = (
    collectionId: string,
    wordId: string
  ) => {
    setCollections((prev) =>
      toggleWordInCollection(prev, collectionId, wordId)
    );
  };

  const handleCreateCollection = (
    name: string,
    emoji: string,
    initialWordIds: string[] = []
  ): WordCollection => {
    const { collections: next, created } = addCustomCollection(
      collections,
      name,
      emoji,
      initialWordIds
    );
    setCollections(next);
    return created;
  };

  const handleCreateCollectionWithWord = (
    name: string,
    emoji: string,
    wordId: string
  ) => {
    handleCreateCollection(name, emoji, [wordId]);
  };

  const handleRenameCollection = (
    collectionId: string,
    name: string,
    emoji?: string
  ) => {
    setCollections((prev) =>
      updateCollectionMeta(prev, collectionId, name, emoji)
    );
  };

  const handleDeleteCollection = (collectionId: string) => {
    setCollections((prev) => removeCollection(prev, collectionId));
  };

  const meta = gradeMeta[grade];
  const ui = useMemo(() => getGradeUiCopy(grade), [grade]);

  const modules = [
    {
      id: "phonics" as ViewId,
      title: ui.modules.phonics.title,
      korean: ui.modules.phonics.subtitle,
      descKo: ui.modules.phonics.desc,
      badgeBg: "bg-amber-100 text-amber-600 shadow-md shadow-amber-100",
      pillBadge: "bg-amber-100/80 text-amber-800 border-amber-200",
      btnBg: "bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-white shadow-amber-300/40",
      icon: <Sparkles size={30} className="text-amber-600" />,
      tag: ui.modules.phonics.tag,
      cta: ui.modules.phonics.cta,
    },
    {
      id: "vocabulary" as ViewId,
      title: ui.modules.vocabulary.title,
      korean: ui.modules.vocabulary.subtitle,
      descKo: ui.modules.vocabulary.desc,
      badgeBg: "bg-indigo-100 text-indigo-600 shadow-md shadow-indigo-100",
      pillBadge: "bg-indigo-100/80 text-indigo-800 border-indigo-200",
      btnBg: "bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white shadow-indigo-300/40",
      icon: <BookOpen size={30} className="text-indigo-600" />,
      tag: ui.modules.vocabulary.tag,
      cta: ui.modules.vocabulary.cta,
      featured: true,
    },
    {
      id: "sentences" as ViewId,
      title: ui.modules.sentences.title,
      korean: ui.modules.sentences.subtitle,
      descKo: ui.modules.sentences.desc,
      badgeBg: "bg-rose-100 text-rose-600 shadow-md shadow-rose-100",
      pillBadge: "bg-rose-100/80 text-rose-800 border-rose-200",
      btnBg: "bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white shadow-rose-300/40",
      icon: <MessageCircle size={30} className="text-rose-600" />,
      tag: ui.modules.sentences.tag,
      cta: ui.modules.sentences.cta,
    },
    {
      id: "game" as ViewId,
      title: ui.modules.game.title,
      korean: ui.modules.game.subtitle,
      descKo: ui.modules.game.desc,
      badgeBg: "bg-emerald-100 text-emerald-600 shadow-md shadow-emerald-100",
      pillBadge: "bg-emerald-100/80 text-emerald-800 border-emerald-200",
      btnBg: "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-emerald-300/40",
      icon: <Gamepad2 size={30} className="text-emerald-600" />,
      tag: ui.modules.game.tag,
      cta: ui.modules.game.cta,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/90 via-orange-50/50 to-sky-50/60 text-slate-800 antialiased selection:bg-amber-200 selection:text-amber-950">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* Top Navigation & Grade Selector Header (Uniform h-12 Cells)   */}
      {/* ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs transition-all">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10">
          {/* Top Bar: Bigger Brand Logo + 5 Equal-Sized h-12 Nav Tabs + h-12 Right Action Buttons */}
          <div className="flex items-center justify-between py-3 sm:py-3.5 gap-3 lg:gap-6">
            {/* Brand Logo ("M" in Londrina Solid, "MODU" in Londrina Sketch) */}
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
                className={`modu-tactile-btn w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                  view === "dashboard"
                    ? "bg-amber-400 text-amber-950 border-amber-500 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-amber-950 hover:bg-amber-100/70 hover:border-amber-300"
                }`}
              >
                <span>{ui.nav.home}</span>
              </button>
              <button
                onClick={() => setView("phonics")}
                className={`modu-tactile-btn w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                  view === "phonics"
                    ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-amber-900 hover:bg-amber-100/70 hover:border-amber-300"
                }`}
              >
                <span>{ui.nav.phonics}</span>
              </button>
              <button
                onClick={() => setView("vocabulary")}
                className={`modu-tactile-btn w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                  view === "vocabulary"
                    ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-indigo-800 hover:bg-amber-100/70 hover:border-amber-300"
                }`}
              >
                <span>{ui.nav.vocabulary}</span>
              </button>
              <button
                onClick={() => setView("sentences")}
                className={`modu-tactile-btn w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
                  view === "sentences"
                    ? "bg-rose-500 text-white border-rose-600 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-rose-800 hover:bg-amber-100/70 hover:border-amber-300"
                }`}
              >
                <span>{ui.nav.sentences}</span>
              </button>
              <button
                onClick={() => setView("game")}
                className={`modu-tactile-btn w-full h-11 lg:h-12 px-2 rounded-xl text-sm lg:text-base xl:text-lg flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${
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
                    onClick={() => handleSetVoiceGender("female")}
                    className={`modu-tactile-btn h-8 lg:h-9 min-w-[78px] xl:min-w-[92px] px-2 rounded-lg text-xs lg:text-sm xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border ${
                      voiceGender === "female"
                        ? "bg-rose-100 text-rose-800 border-rose-300 shadow-2xs"
                        : "bg-white/80 border-amber-200/70 text-slate-600 hover:text-slate-900"
                    }`}
                    title="여성 영어 음성으로 듣기"
                  >
                    <span>{ui.nav.voiceFemale}</span>
                  </button>
                  <button
                    onClick={() => handleSetVoiceGender("male")}
                    className={`modu-tactile-btn h-8 lg:h-9 min-w-[78px] xl:min-w-[92px] px-2 rounded-lg text-xs lg:text-sm xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border ${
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
                className={`modu-tactile-btn h-11 lg:h-12 sm:min-w-[162px] xl:min-w-[180px] px-3 rounded-xl text-sm lg:text-base xl:text-lg shadow-xs whitespace-nowrap cursor-pointer flex items-center justify-center gap-2 border-2 ${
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
                  {starredIds.size}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Navigation Row (visible on screens below md, 5 equal h-11 cells, No Emojis, Larger Text) */}
          <div className="grid md:hidden grid-cols-5 gap-1.5 pb-2.5 pt-2 border-t border-amber-100/70">
            <button
              onClick={() => setView("dashboard")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${
                view === "dashboard"
                  ? "bg-amber-400 text-amber-950 shadow-xs"
                  : "bg-amber-50/70 text-slate-600 hover:text-amber-950"
              }`}
            >
              <span className="truncate">{ui.nav.home}</span>
            </button>
            <button
              onClick={() => setView("phonics")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${
                view === "phonics"
                  ? "bg-amber-500 text-white shadow-xs"
                  : "bg-amber-50/70 text-slate-600 hover:text-amber-900"
              }`}
            >
              <span className="truncate">{ui.nav.phonics}</span>
            </button>
            <button
              onClick={() => setView("vocabulary")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${
                view === "vocabulary"
                  ? "bg-indigo-500 text-white shadow-xs"
                  : "bg-amber-50/70 text-slate-600 hover:text-indigo-800"
              }`}
            >
              <span className="truncate">{ui.nav.vocabulary}</span>
            </button>
            <button
              onClick={() => setView("sentences")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${
                view === "sentences"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "bg-amber-50/70 text-slate-600 hover:text-rose-800"
              }`}
            >
              <span className="truncate">{ui.nav.sentences}</span>
            </button>
            <button
              onClick={() => setView("game")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${
                view === "game"
                  ? "bg-emerald-500 text-white shadow-xs"
                  : "bg-amber-50/70 text-slate-600 hover:text-emerald-800"
              }`}
            >
              <span className="truncate">{ui.nav.game}</span>
            </button>
          </div>

          {/* Grade-Based Pastel Color-Coded Selector Bar (3rd Red/Coral, 4th Yellow, 5th Green, 6th Blue) */}
          <div className="flex items-center justify-between gap-3 py-3 border-t border-amber-100/80">
            <span className="text-base sm:text-lg text-amber-950 pr-1 flex items-center whitespace-nowrap shrink-0">
              <span>{ui.nav.gradeLabel}</span>
            </span>

            <div className="grid grid-cols-4 gap-3 sm:gap-4 flex-1">
              {([3, 4, 5, 6] as Grade[]).map((g) => {
                const gm = gradeMeta[g];
                const isActive = grade === g;
                return (
                  <button
                    key={g}
                    onClick={() => setGrade(g)}
                    className={`modu-tactile-btn h-12 px-3 sm:px-5 rounded-xl text-base sm:text-lg lg:text-xl flex items-center justify-center gap-2 whitespace-nowrap border-2 cursor-pointer ${
                      isActive ? gm.btnActive : gm.btnInactive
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

      {/* ───────────────────────────────────────────────────────────── */}
      {/* Full-Width Flush Hero Banner Matching Active Grade Pastel     */}
      {/* ───────────────────────────────────────────────────────────── */}
      {view === "dashboard" && (
        <section
          className={`w-full relative overflow-hidden shadow-xs transition-colors duration-300 font-ui ${meta.bannerBg}`}
        >
          <div
            className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl -translate-y-24 translate-x-24 pointer-events-none ${meta.bannerGlowA}`}
          />
          <div
            className={`absolute bottom-0 left-1/3 w-72 h-72 rounded-full blur-3xl translate-y-20 pointer-events-none ${meta.bannerGlowB}`}
          />

          <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 py-9 sm:py-12 relative z-10 flex items-start sm:items-center gap-6 sm:gap-7">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-3xl backdrop-blur-md border-2 flex items-center justify-center text-4xl sm:text-5xl shadow-xs shrink-0 transition-colors ${meta.bannerIconBox}`}
            >
              {meta.emoji}
            </div>

            <div className="space-y-2.5">
              {/* English Sub-tagline Pill */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 border px-4 py-1 rounded-xl text-sm sm:text-base lg:text-lg tracking-wide shadow-2xs transition-colors ${meta.bannerTagPill}`}
                  style={{ fontFamily: "'Londrina Solid', 'Jua', sans-serif" }}
                >
                  ✨ {ui.hero.subTagline}
                </span>
              </div>

              {/* Main Title / Hook */}
              <h1
                className={`text-2xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-tight leading-snug transition-colors ${meta.bannerTitleText}`}
                style={{ fontFamily: "'Jua', 'Londrina Solid', sans-serif" }}
              >
                {ui.hero.mainTitle}
              </h1>

              {/* Grade-Scaled Friendly Subtitle */}
              <p
                className={`text-base sm:text-lg lg:text-xl transition-colors ${meta.bannerSubText}`}
              >
                {ui.hero.gradeSubtitle}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* Wide Main Container (Streamlined Whitespace & Low Load)       */}
      {/* ───────────────────────────────────────────────────────────── */}
      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-10 sm:py-12">
        {view === "dashboard" && (
          <div className="space-y-12 animate-bounce-in">
            {/* ───────────────────────────────────────────────────────── */}
            {/* Core Learning Module Cards (Unified Signaling & Lift)     */}
            {/* ───────────────────────────────────────────────────────── */}
            <div className="space-y-6">
              <h2 className="text-2xl sm:text-3xl text-slate-800 tracking-tight flex items-center gap-2.5">
                <span>📚</span>
                <span>{ui.hero.courseSectionTitle}</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8">
                {modules.map((mod) => (
                  <div
                    key={mod.id}
                    onClick={() => setView(mod.id)}
                    className="modu-card-lift bg-white rounded-3xl border-2 border-amber-100/90 hover:border-amber-300 p-7 sm:p-8 shadow-xs cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-2 mb-6">
                      <div
                        className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-108 shrink-0 ${mod.badgeBg}`}
                      >
                        {mod.icon}
                      </div>
                      <span
                        className={`text-xs sm:text-sm px-3.5 py-1.5 rounded-xl border ${mod.pillBadge}`}
                      >
                        {mod.tag}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h3 className="text-2xl sm:text-[1.65rem] font-normal text-slate-800 tracking-tight group-hover:text-amber-600 transition-colors leading-snug whitespace-nowrap">
                          {mod.title}
                        </h3>
                        <p className="text-base sm:text-lg text-amber-900/80 mt-0.5 whitespace-nowrap">
                          {mod.korean}
                        </p>
                      </div>
                      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                        {mod.descKo}
                      </p>
                    </div>

                    <div className="pt-7">
                      <button
                        className={`modu-tactile-btn w-full h-12 px-5 rounded-xl text-base sm:text-lg flex items-center justify-center gap-2 shadow-xs cursor-pointer ${mod.btnBg}`}
                      >
                        <span>{mod.cta}</span>
                        <ChevronRight size={20} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ───────────────────────────────────────────────────────── */}
            {/* Printables Teaser Card                                    */}
            {/* ───────────────────────────────────────────────────────── */}
            <div className="bg-gradient-to-r from-sky-50 via-teal-50/60 to-indigo-50/50 border border-sky-200/80 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-sky-400 text-white flex items-center justify-center flex-shrink-0 text-3xl shadow-sm">
                  🩵
                </div>
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-base sm:text-lg text-slate-800">
                      {ui.printables.title}
                    </span>
                    <span className="bg-sky-200 text-sky-900 text-xs px-2.5 py-0.5 rounded-lg uppercase">
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-600 mt-1">
                    {ui.printables.desc}
                  </p>
                </div>
              </div>
              <button
                disabled
                className="h-12 px-5 rounded-xl text-sm sm:text-base bg-white text-sky-900 border border-sky-200 cursor-not-allowed opacity-85 whitespace-nowrap shadow-2xs"
              >
                {ui.printables.btn}
              </button>
            </div>
          </div>
        )}

        {/* Other Full Views */}
        {view === "vocabulary" && (
          <VocabularyModule
            grade={grade}
            starredIds={starredIds}
            toggleStar={toggleStar}
            setView={setView}
            voiceGender={voiceGender}
            collections={collections}
            onToggleWordInCollection={handleToggleWordInCollection}
            onCreateCollectionWithWord={handleCreateCollectionWithWord}
          />
        )}

        {view === "myset" && (
          <MySetView
            starredIds={starredIds}
            toggleStar={toggleStar}
            setView={setView}
            voiceGender={voiceGender}
            collections={collections}
            activeCollectionId={activeCollectionId}
            setActiveCollectionId={setActiveCollectionId}
            onCreateCollection={handleCreateCollection}
            onRenameCollection={handleRenameCollection}
            onDeleteCollection={handleDeleteCollection}
            onToggleWordInCollection={handleToggleWordInCollection}
          />
        )}

        {view === "phonics" && (
          <PhonicsModule grade={grade} setView={setView} voiceGender={voiceGender} />
        )}

        {view === "sentences" && (
          <SentencesModule grade={grade} setView={setView} voiceGender={voiceGender} />
        )}

        {view === "game" && (
          <MatchingGameModule
            grade={grade}
            setView={setView}
            voiceGender={voiceGender}
            collections={collections}
            initialCollectionId={activeCollectionId}
          />
        )}
      </main>
    </div>
  );
}
