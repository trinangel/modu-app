"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Star,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Play,
  RotateCw,
  Plus,
  FolderPlus,
  Trash2,
  Pencil,
  Check,
  X,
  Search,
  CheckCircle2,
} from "lucide-react";
import { Grade, PublisherId, ViewId, VoiceGender, WordCollection } from "@/lib/types";
import {
  vocabularyData,
  getCategoriesForGrade,
  getCategoryDisplay,
} from "@/lib/data";
import {
  formatPublisherLabel,
  getTextbookLessonDecks,
} from "@/lib/textbookSelection";
import {
  COLLECTION_EMOJIS,
  QUICK_COLLECTION_PRESETS,
  DEFAULT_COLLECTION_ID,
  getCollectionWords,
} from "@/lib/collections";
import VocabCard from "./VocabCard";
import SelfCheckPanel from "./SelfCheckPanel";

interface Props {
  grade?: Grade;
  selectedPublisher?: PublisherId | "all";
  onOpenTextbookPicker?: () => void;
  starredIds: Set<string>;
  toggleStar: (id: string) => void;
  setView: (v: ViewId) => void;
  voiceGender?: VoiceGender;
  collections: WordCollection[];
  activeCollectionId: string;
  setActiveCollectionId: (id: string) => void;
  onCreateCollection: (name: string, emoji: string, initialWordIds?: string[]) => WordCollection;
  onRenameCollection: (id: string, name: string, emoji?: string) => void;
  onDeleteCollection: (id: string) => void;
  onToggleWordInCollection: (collectionId: string, wordId: string) => void;
}

export default function MySetView({
  grade = 3,
  selectedPublisher = "all",
  onOpenTextbookPicker,
  starredIds,
  toggleStar,
  setView,
  voiceGender = "female",
  collections,
  activeCollectionId,
  setActiveCollectionId,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onToggleWordInCollection,
}: Props) {
  const [viewMode, setViewMode] = useState<"cards" | "selfcheck">("cards");
  const [practiceMode, setPracticeMode] = useState<boolean>(false);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [globalFlipped, setGlobalFlipped] = useState<boolean>(false);

  // Create collection state
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>("");
  const [newEmoji, setNewEmoji] = useState<string>("📚");

  // Rename collection state
  const [isRenaming, setIsRenaming] = useState<boolean>(false);
  const [renameText, setRenameText] = useState<string>("");
  const [renameEmoji, setRenameEmoji] = useState<string>("⭐");

  // Delete / Clear confirmation modal state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);

  // Add/Remove words picker panel state (sourced from active grade & saved textbook)
  const [showWordPicker, setShowWordPicker] = useState<boolean>(false);
  const [pickerCategory, setPickerCategory] = useState<string>("All");
  const [pickerLessonNo, setPickerLessonNo] = useState<number | "all">("all");
  const [pickerSearch, setPickerSearch] = useState<string>("");
  // Active lesson from the student's saved textbook (null = custom wordset active)
  const [activeLessonNo, setActiveLessonNo] = useState<number | null>(null);

  const gradeWords = useMemo(
    () => vocabularyData.filter((w) => w.grade === grade),
    [grade]
  );
  const gradeCategories = useMemo(() => getCategoriesForGrade(grade), [grade]);
  const lessonDecks = useMemo(
    () => getTextbookLessonDecks(grade, selectedPublisher),
    [grade, selectedPublisher]
  );

  // Reset active lesson & picker filters when saved grade/textbook changes
  useEffect(() => {
    setActiveLessonNo(null);
    setPickerLessonNo("all");
    setPickerCategory("All");
  }, [grade, selectedPublisher]);

  const activeLessonDeck = useMemo(
    () =>
      activeLessonNo === null
        ? null
        : lessonDecks.find((d) => d.lesson === activeLessonNo) ?? null,
    [lessonDecks, activeLessonNo]
  );

  const activeCollection = useMemo(
    () =>
      collections.find((c) => c.id === activeCollectionId) ??
      collections[0],
    [collections, activeCollectionId]
  );

  const activeWords = useMemo(
    () =>
      activeCollection
        ? getCollectionWords(collections, activeCollection.id)
        : [],
    [collections, activeCollection]
  );

  const displayWords = activeLessonDeck ? activeLessonDeck.words : activeWords;
  const displayTitle = activeLessonDeck
    ? `${formatPublisherLabel(grade, selectedPublisher)} ${activeLessonDeck.chipLabel}`
    : activeCollection?.name ?? "기본 단어장";
  const displayEmoji = activeLessonDeck ? "📘" : activeCollection?.emoji ?? "⭐";

  // Filtered active-grade / saved-textbook words for the quick Word Picker
  const pickerWords = useMemo(() => {
    let list =
      lessonDecks.length > 0 && pickerLessonNo !== "all"
        ? lessonDecks.find((d) => d.lesson === pickerLessonNo)?.words ?? []
        : gradeWords;
    if (lessonDecks.length === 0 && pickerCategory !== "All") {
      list = list.filter((w) => (w.category || w.theme) === pickerCategory);
    }
    if (pickerSearch.trim()) {
      const q = pickerSearch.toLowerCase().trim();
      list = list.filter(
        (w) =>
          (w.english || w.word).toLowerCase().includes(q) ||
          (w.korean || w.meaning).toLowerCase().includes(q)
      );
    }
    return list;
  }, [lessonDecks, pickerLessonNo, gradeWords, pickerCategory, pickerSearch]);

  const activePickerLessonDeck = useMemo(
    () =>
      pickerLessonNo === "all"
        ? null
        : lessonDecks.find((d) => d.lesson === pickerLessonNo) ?? null,
    [lessonDecks, pickerLessonNo]
  );

  const handleSelectCollection = (id: string) => {
    setActiveLessonNo(null);
    setActiveCollectionId(id);
    setPracticeMode(false);
    setCardIndex(0);
    setIsRenaming(false);
    setShowDeleteConfirm(false);
  };

  const handleSelectLessonDeck = (lessonNo: number) => {
    setActiveLessonNo(lessonNo);
    setPracticeMode(false);
    setShowWordPicker(false);
    setIsRenaming(false);
    setShowDeleteConfirm(false);
    setCardIndex(0);
  };

  const handleSaveLessonAsCollection = () => {
    if (!activeLessonDeck) return;
    const pubLabel = formatPublisherLabel(grade, selectedPublisher);
    const created = onCreateCollection(
      `${pubLabel} ${activeLessonDeck.chipLabel}`,
      "📘",
      activeLessonDeck.words.map((w) => w.id)
    );
    setActiveLessonNo(null);
    setActiveCollectionId(created.id);
  };

  const handleAddAllFromPickerLesson = () => {
    if (!activePickerLessonDeck || !activeCollection) return;
    for (const w of activePickerLessonDeck.words) {
      if (!activeCollection.wordIds.includes(w.id)) {
        onToggleWordInCollection(activeCollection.id, w.id);
      }
    }
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = onCreateCollection(newName.trim(), newEmoji);
    setActiveCollectionId(created.id);
    setNewName("");
    setNewEmoji("📚");
    setIsCreating(false);
    setViewMode("cards");
    setShowWordPicker(true);
  };

  const handleStartRename = () => {
    if (!activeCollection) return;
    setRenameText(activeCollection.name);
    setRenameEmoji(activeCollection.emoji);
    setIsRenaming(true);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCollection || !renameText.trim()) return;
    onRenameCollection(activeCollection.id, renameText.trim(), renameEmoji);
    setIsRenaming(false);
  };

  const handleCreateWithWord = (name: string, emoji: string, wordId: string) => {
    onCreateCollection(name, emoji, [wordId]);
  };

  // Focused 1-by-1 Flashcard Practice Mode for the Active Collection or Lesson
  if (practiceMode && displayWords.length > 0) {
    const safeIndex = Math.min(cardIndex, displayWords.length - 1);
    const current = displayWords[safeIndex];
    return (
      <div className="animate-bounce-in space-y-3 sm:space-y-4 w-full">
        {/* Minimal Top Row Directly on Page Background: Back Arrow + Progress Bar */}
        <div className="flex items-center gap-3 sm:gap-4 w-full">
          <button
            type="button"
            onClick={() => setPracticeMode(false)}
            aria-label="단어장으로 돌아가기"
            title="단어장으로 돌아가기"
            className="w-10 h-10 -ml-1.5 rounded-full flex items-center justify-center text-amber-950/85 hover:text-amber-950 hover:bg-amber-200/45 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="flex-1 bg-amber-200/60 rounded-full h-3 overflow-hidden shadow-inner">
            <div
              className="bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${((safeIndex + 1) / displayWords.length) * 100}%` }}
            />
          </div>

          <span className="text-sm sm:text-base font-normal text-amber-950/75 tabular-nums shrink-0">
            {safeIndex + 1} / {displayWords.length}
          </span>
        </div>

        {/* Full-Width Practice Card */}
        <div className="w-full">
          <VocabCard
            word={current}
            isStarred={starredIds.has(current.id)}
            onToggleStar={(wordId) =>
              onToggleWordInCollection(activeCollection.id, wordId)
            }
            voiceGender={voiceGender}
            forceFlipped={globalFlipped}
            cardHeight="20rem"
            collections={collections}
            onToggleWordInCollection={onToggleWordInCollection}
            onCreateCollectionWithWord={handleCreateWithWord}
          />
        </div>

        {/* Compact Navigation Control Bar */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
            disabled={safeIndex === 0}
            className="w-12 h-12 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center hover:border-amber-400 disabled:opacity-40 transition-all text-slate-700 shadow-xs cursor-pointer"
            title="이전 단어"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            type="button"
            onClick={() => setGlobalFlipped((prev) => !prev)}
            className="h-12 px-6 rounded-2xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-normal text-base flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
            title="카드 뒤집기"
          >
            <RotateCw size={17} />
            <span>카드 뒤집기</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setCardIndex((i) => Math.min(displayWords.length - 1, i + 1))
            }
            disabled={safeIndex === displayWords.length - 1}
            className="w-12 h-12 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-500 hover:to-yellow-600 disabled:opacity-40 transition-all text-white shadow-md shadow-amber-300 flex items-center justify-center cursor-pointer"
            title="다음 단어"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Dot navigation */}
        <div className="flex gap-2 justify-center flex-wrap">
          {displayWords.map((_, i) => (
            <button
              key={i}
              onClick={() => setCardIndex(i)}
              className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${i === safeIndex
                ? "bg-amber-500 scale-125 shadow-xs"
                : "bg-slate-300 hover:bg-slate-400"
                }`}
            />
          ))}
        </div>
      </div>
    );
  }

  // Focused Self-Check Mode for the Active Collection or Lesson
  if (viewMode === "selfcheck") {
    return (
      <SelfCheckPanel
        words={displayWords}
        collectionName={displayTitle}
        collectionEmoji={displayEmoji}
        voiceGender={voiceGender}
        onExitToCards={() => setViewMode("cards")}
        onGoToVocabulary={() => setView("vocabulary")}
        onOpenWordPicker={() => {
          setActiveLessonNo(null);
          setShowWordPicker(true);
        }}
      />
    );
  }

  return (
    <div className="animate-bounce-in space-y-6">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. Collections Selector & Creator Panel */}
      {/* ───────────────────────────────────────────────────────────── */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200/90 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-normal text-amber-950 tracking-tight flex items-center gap-2">
              <span>📁</span>
              <span>나만의 단어장 (Word Collections)</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              나만의 단어장을 만들고 원하는 단어를 담아 연습해요!
            </p>
          </div>

          <button
            onClick={() => setIsCreating((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-500 hover:to-orange-500 text-white shadow-xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <FolderPlus size={16} />
            <span>+ 새 단어장 만들기</span>
          </button>
        </div>

        {/* Inline New Collection Form */}
        {isCreating && (
          <form
            onSubmit={handleCreateSubmit}
            className="bg-amber-50/70 border-2 border-amber-200 rounded-2xl p-4 space-y-3 animate-fadeIn"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-amber-950">
                ✨ 새 단어장 만들기
              </span>
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            {/* Emoji Picker */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-slate-600 mr-1">아이콘:</span>
              {COLLECTION_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setNewEmoji(em)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer border ${newEmoji === em
                    ? "bg-white border-amber-400 shadow-xs scale-110 ring-2 ring-amber-300"
                    : "bg-white/60 border-amber-200/60 hover:bg-white"
                    }`}
                >
                  {em}
                </button>
              ))}
            </div>

            {/* Name Input + Quick Presets */}
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="단어장 이름을 입력하세요 (예: 내가 좋아하는 동물, 1단원 복습)"
                maxLength={24}
                autoFocus
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-amber-300 text-sm font-bold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="submit"
                disabled={!newName.trim()}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-black text-xs sm:text-sm transition-all cursor-pointer shrink-0"
              >
                단어장 생성
              </button>
            </div>

            {/* Kid-friendly Quick Name Suggestions */}
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[11px] font-bold text-amber-900/70">추천 이름:</span>
              {QUICK_COLLECTION_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setNewName(preset.name);
                    setNewEmoji(preset.emoji);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100/80 border border-amber-200 text-xs font-bold text-amber-950 transition-colors cursor-pointer"
                >
                  {preset.emoji} {preset.name}
                </button>
              ))}
            </div>
          </form>
        )}

        {/* Rectangular Collection Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
          {collections.map((col) => {
            const isSelected = !activeLessonDeck && col.id === activeCollection?.id;
            return (
              <button
                key={col.id}
                onClick={() => handleSelectCollection(col.id)}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${isSelected
                  ? "bg-amber-50/90 border-amber-400 shadow-xs ring-2 ring-amber-200/70"
                  : "bg-slate-50/60 border-slate-200/80 hover:bg-amber-50/40 hover:border-amber-300"
                  }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${isSelected
                      ? "bg-amber-400 text-white shadow-2xs"
                      : "bg-white border border-slate-200"
                      }`}
                  >
                    {col.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-black text-slate-800 truncate">
                      {col.name}
                    </div>
                    <div className="text-[11px] font-bold text-slate-500">
                      {col.wordIds.length}단어 저장됨
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-1 rounded-lg text-xs font-black shrink-0 ${isSelected
                    ? "bg-amber-500 text-white"
                    : "bg-slate-200/80 text-slate-700"
                    }`}
                >
                  {col.wordIds.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Saved Textbook Lesson Quick-Practice Selector */}
        <div className="pt-4 border-t border-amber-100 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs sm:text-sm font-black text-sky-950 flex items-center gap-1.5">
                <span>📘</span>
                <span>내 교과서 단원 바로 연습</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 text-[11px] font-bold">
                {grade}학년 · {formatPublisherLabel(grade, selectedPublisher)}
              </span>
            </div>

            {onOpenTextbookPicker && (
              <button
                type="button"
                onClick={onOpenTextbookPicker}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-sky-50 border border-sky-200 text-xs font-bold text-sky-800 cursor-pointer transition-colors"
              >
                <span>{lessonDecks.length > 0 ? "교과서 변경" : "교과서 선택"}</span>
                <ChevronDown size={13} />
              </button>
            )}
          </div>

          {lessonDecks.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {lessonDecks.map((deck) => {
                const isSel = activeLessonNo === deck.lesson;
                return (
                  <button
                    key={deck.lesson}
                    type="button"
                    title={`${deck.chipLabel} · ${deck.title}`}
                    onClick={() => handleSelectLessonDeck(deck.lesson)}
                    className={`px-3 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${isSel
                      ? "bg-sky-600 text-white border-sky-700 shadow-xs"
                      : "bg-sky-50/50 text-sky-950 border-sky-200/80 hover:bg-sky-100/70"
                      }`}
                  >
                    <span>{deck.chipLabel}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md ${isSel
                        ? "bg-white/25 text-white"
                        : "bg-white text-sky-700"
                        }`}
                    >
                      {deck.words.length}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              상단에서 교과서를 선택하면 단원별 단어를 바로 꺼내 연습할 수 있어요.
            </p>
          )}
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. Active Collection OR Saved Textbook Lesson Workspace       */}
      {/* ───────────────────────────────────────────────────────────── */}
      {(activeLessonDeck || activeCollection) && (
        <div className="bg-white p-5 rounded-3xl border border-amber-200/90 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Active Title / Rename Form */}
            {activeLessonDeck ? (
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-2xl text-white shadow-sm shrink-0">
                  📘
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-black text-sky-950 tracking-tight">
                      {displayTitle}
                    </h2>
                    <span className="bg-sky-100 text-sky-900 text-xs font-black px-2.5 py-0.5 rounded-lg border border-sky-200">
                      {displayWords.length}단어
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 font-english">
                    {activeLessonDeck.title}
                  </p>
                </div>
              </div>
            ) : isRenaming ? (
              <form
                onSubmit={handleRenameSubmit}
                className="flex items-center gap-2 flex-wrap flex-1"
              >
                <div className="flex items-center gap-1">
                  {COLLECTION_EMOJIS.slice(0, 6).map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setRenameEmoji(em)}
                      className={`w-8 h-8 rounded-lg text-base flex items-center justify-center border cursor-pointer ${renameEmoji === em
                        ? "bg-amber-100 border-amber-400"
                        : "bg-slate-50 border-slate-200"
                        }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={renameText}
                  onChange={(e) => setRenameText(e.target.value)}
                  maxLength={24}
                  className="px-3 py-1.5 rounded-xl border border-amber-300 text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-black flex items-center gap-1 cursor-pointer"
                >
                  <Check size={14} /> 저장
                </button>
                <button
                  type="button"
                  onClick={() => setIsRenaming(false)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold cursor-pointer"
                >
                  취소
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-400 flex items-center justify-center text-2xl text-white shadow-sm shrink-0">
                  {activeCollection.emoji}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-xl sm:text-2xl font-black text-amber-950 tracking-tight">
                      {activeCollection.name}
                    </h2>
                    <span className="bg-amber-100 text-amber-900 text-xs font-black px-2.5 py-0.5 rounded-lg border border-amber-200">
                      {activeWords.length}단어
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mt-1">
                    {!activeCollection.isDefault && (
                      <button
                        onClick={handleStartRename}
                        className="text-xs font-bold text-slate-500 hover:text-amber-800 flex items-center gap-1 cursor-pointer"
                      >
                        <Pencil size={12} /> 이름·아이콘 변경
                      </button>
                    )}
                    {(activeCollection.id !== DEFAULT_COLLECTION_ID ||
                      activeWords.length > 0) && (
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(true)}
                          className="text-xs font-bold text-rose-500 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={12} />
                          <span>
                            {activeCollection.id === DEFAULT_COLLECTION_ID
                              ? "단어장 비우기"
                              : "단어장 삭제"}
                          </span>
                        </button>
                      )}
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons: Add/Remove (or Save Lesson) → Flip All → Flashcard Review → Self Check */}
            <div className="grid grid-cols-2 sm:grid-flow-col sm:auto-cols-fr gap-2 w-full lg:w-auto">
              {activeLessonDeck ? (
                <button
                  type="button"
                  onClick={handleSaveLessonAsCollection}
                  className="w-full h-11 flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-sm sm:text-base font-normal whitespace-nowrap transition-all border bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100 cursor-pointer"
                >
                  <FolderPlus size={16} className="shrink-0" />
                  <span>내 단어장으로 저장</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowWordPicker((prev) => !prev)}
                  className={`w-full h-11 flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-sm sm:text-base font-normal whitespace-nowrap transition-all border cursor-pointer ${showWordPicker
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                    : "bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-100"
                    }`}
                >
                  <Plus size={16} className="shrink-0" />
                  <span>{showWordPicker ? "선택창 닫기" : "단어 추가 / 빼기"}</span>
                </button>
              )}

              {displayWords.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setGlobalFlipped((prev) => !prev)}
                    className={`w-full h-11 flex items-center justify-center gap-1.5 px-3.5 rounded-xl text-sm sm:text-base font-normal whitespace-nowrap transition-all border cursor-pointer ${globalFlipped
                      ? "bg-amber-400 text-white border-amber-400"
                      : "bg-white text-amber-950 border-amber-300 hover:bg-amber-50"
                      }`}
                  >
                    <RotateCw
                      size={15}
                      className={`shrink-0 ${globalFlipped ? "rotate-180 transition-transform" : ""}`}
                    />
                    <span>{globalFlipped ? "앞면 보기" : "전체 뒤집기"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPracticeMode(true);
                      setCardIndex(0);
                    }}
                    className="w-full h-11 bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-normal px-3.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 text-sm sm:text-base whitespace-nowrap cursor-pointer"
                  >
                    <Play size={15} fill="white" className="shrink-0" />
                    <span>1장씩 집중 연습</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setViewMode("selfcheck");
                  setShowWordPicker(false);
                  setPracticeMode(false);
                }}
                className="w-full h-11 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-600 hover:to-indigo-600 text-white font-normal px-3.5 rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 text-sm sm:text-base whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 size={16} className="shrink-0" />
                <span>셀프 체크</span>
              </button>
            </div>
          </div>

          {/* ───────────────────────────────────────────────────────── */}
          {/* Quick Word Picker Drawer (Active Grade / Saved Textbook)  */}
          {/* ───────────────────────────────────────────────────────── */}
          {showWordPicker && !activeLessonDeck && (
            <div className="border-t border-amber-100 pt-4 space-y-3 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-black text-indigo-950 flex items-center gap-1.5 flex-wrap">
                  <span>✨</span>
                  <span>
                    {grade}학년 {formatPublisherLabel(grade, selectedPublisher)} 단어에서 &lsquo;{activeCollection.name}&rsquo;에 담을 단어를 클릭하세요!
                  </span>
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-64">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={pickerSearch}
                    onChange={(e) => setPickerSearch(e.target.value)}
                    placeholder="단어 또는 한국어 뜻 검색..."
                    className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white"
                  />
                  {pickerSearch && (
                    <button
                      onClick={() => setPickerSearch("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              {/* Lesson Chips (when textbook saved) OR Category Chips */}
              {lessonDecks.length > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setPickerLessonNo("all")}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${pickerLessonNo === "all"
                        ? "bg-sky-600 text-white border-sky-600 font-black"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                        }`}
                    >
                      전체 단원 ({gradeWords.length})
                    </button>
                    {lessonDecks.map((deck) => (
                      <button
                        key={deck.lesson}
                        type="button"
                        title={deck.title}
                        onClick={() => setPickerLessonNo(deck.lesson)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${pickerLessonNo === deck.lesson
                          ? "bg-sky-600 text-white border-sky-600 font-black"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50"
                          }`}
                      >
                        {deck.chipLabel} ({deck.words.length})
                      </button>
                    ))}
                  </div>

                  {activePickerLessonDeck && (
                    <button
                      type="button"
                      onClick={handleAddAllFromPickerLesson}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black cursor-pointer shrink-0"
                    >
                      <Plus size={13} />
                      <span>이 단원 단어 모두 담기</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setPickerCategory("All")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${pickerCategory === "All"
                      ? "bg-indigo-600 text-white border-indigo-600 font-black"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50"
                      }`}
                  >
                    🌈 전체 ({gradeWords.length})
                  </button>
                  {gradeCategories.map((catKey) => {
                    const cat = getCategoryDisplay(catKey);
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => setPickerCategory(catKey)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${pickerCategory === catKey
                          ? "bg-indigo-600 text-white border-indigo-600 font-black"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50"
                          }`}
                      >
                        {cat.emoji} {cat.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Word Chips Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-72 overflow-y-auto p-1">
                {pickerWords.map((w) => {
                  const isSelected = activeCollection.wordIds.includes(w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        onToggleWordInCollection(activeCollection.id, w.id)
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${isSelected
                        ? "bg-indigo-50 border-indigo-400 text-indigo-950 shadow-2xs"
                        : "bg-white border-slate-200/90 text-slate-700 hover:border-amber-300 hover:bg-amber-50/30"
                        }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-lg shrink-0">{w.emoji}</span>
                        <div className="min-w-0">
                          <div
                            className="text-xs sm:text-sm font-bold truncate font-english"
                            style={{ fontFamily: "'Fredoka', sans-serif" }}
                          >
                            {w.english}
                          </div>
                          <div
                            className="text-xs text-slate-600 font-semibold truncate font-korean"
                            style={{ fontFamily: "'Poor Story', sans-serif" }}
                          >
                            {w.korean}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 text-transparent border border-slate-300"
                          }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. Cards in Active Collection / Lesson (or Empty State)       */}
      {/* ───────────────────────────────────────────────────────────── */}
      {displayWords.length === 0 ? (
        <div className="bg-white rounded-3xl border border-amber-200/80 py-14 px-6 text-center max-w-xl mx-auto space-y-5 shadow-xs">
          <div className="w-20 h-20 rounded-2xl bg-amber-100/80 border border-amber-200 flex items-center justify-center text-4xl mx-auto">
            {displayEmoji}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl font-black text-slate-800">
              &lsquo;{displayTitle}&rsquo;에 아직 단어가 없어요!
            </h3>
            <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed">
              교과서 단어장에서 카드의 <strong>⭐ 별표</strong> 버튼을 눌러 단어를 먼저 담아 보세요!
              단어를 모으면 <strong>카드 보기</strong>와 <strong>셀프 체크</strong>로 부담 없이 복습할 수 있어요.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            {!activeLessonDeck && (
              <button
                onClick={() => setShowWordPicker(true)}
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-3 rounded-xl transition-all shadow-xs text-xs sm:text-sm cursor-pointer"
              >
                <Plus size={16} />
                <span>여기서 바로 단어 골라 담기</span>
              </button>
            )}

            <button
              onClick={() => setView("vocabulary")}
              className="inline-flex items-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold px-5 py-3 rounded-xl transition-all text-xs sm:text-sm cursor-pointer"
            >
              <BookOpen size={16} />
              <span>교과서 단어장으로 이동</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7">
          {displayWords.map((word) => (
            <VocabCard
              key={word.id}
              word={word}
              isStarred={
                activeLessonDeck
                  ? starredIds.has(word.id)
                  : activeCollection.wordIds.includes(word.id)
              }
              onToggleStar={(wordId) =>
                onToggleWordInCollection(activeCollection.id, wordId)
              }
              voiceGender={voiceGender}
              forceFlipped={globalFlipped}
              collections={collections}
              onToggleWordInCollection={onToggleWordInCollection}
              onCreateCollectionWithWord={handleCreateWithWord}
            />
          ))}
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 4. Korean Confirmation Pop-up Modal for Clear / Delete List   */}
      {/* ───────────────────────────────────────────────────────────── */}
      {showDeleteConfirm && activeCollection && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-xs p-4 animate-fadeIn"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-collection-modal-title"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-3xl border-2 border-rose-200 p-7 sm:p-8 shadow-xl space-y-6 animate-bounce-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 border-2 border-rose-200 flex items-center justify-center text-rose-500">
                <Trash2 size={30} />
              </div>

              <h3
                id="delete-collection-modal-title"
                className="text-2xl sm:text-3xl font-normal text-slate-800"
              >
                {activeCollection.id === DEFAULT_COLLECTION_ID
                  ? "정말 단어장을 비울까요?"
                  : "정말 단어장을 삭제할까요?"}
              </h3>

              <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed">
                {activeCollection.id === DEFAULT_COLLECTION_ID ? (
                  <>
                    <span className="text-slate-900">&lsquo;{activeCollection.name}&rsquo;</span>에 저장된{" "}
                    <span className="text-rose-600">{activeWords.length}개의 단어</span>가
                    모두 사라져요. 지운 단어는 다시 되돌릴 수 없어요!
                  </>
                ) : activeWords.length > 0 ? (
                  <>
                    <span className="text-slate-900">&lsquo;{activeCollection.name}&rsquo;</span> 단어장과 저장된{" "}
                    <span className="text-rose-600">{activeWords.length}개의 단어</span>가
                    모두 삭제돼요. 삭제한 단어장은 다시 되돌릴 수 없어요!
                  </>
                ) : (
                  <>
                    <span className="text-slate-900">&lsquo;{activeCollection.name}&rsquo;</span> 단어장이 목록에서
                    삭제돼요. 정말 삭제할까요?
                  </>
                )}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="py-3.5 px-4 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-normal text-base sm:text-lg transition-colors cursor-pointer"
              >
                아니요, 그대로 둘래요
              </button>

              <button
                type="button"
                onClick={() => {
                  const targetId = activeCollection.id;
                  setShowDeleteConfirm(false);
                  onDeleteCollection(targetId);
                  if (targetId !== DEFAULT_COLLECTION_ID) {
                    setActiveCollectionId(DEFAULT_COLLECTION_ID);
                  }
                }}
                className="py-3.5 px-4 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-normal text-base sm:text-lg shadow-sm transition-colors cursor-pointer"
              >
                {activeCollection.id === DEFAULT_COLLECTION_ID
                  ? "네, 비울게요"
                  : "네, 삭제할게요"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
