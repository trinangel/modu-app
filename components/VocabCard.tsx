"use client";

import { useState, useEffect, useCallback } from "react";
import { useListenFirst } from "@/lib/listenFirst";
import { playChime } from "@/lib/soundChimes";
import { Star, Volume2, RotateCw, Check, Plus, X } from "lucide-react";
import { VocabWord } from "@/lib/data";
import { VoiceGender, WordCollection } from "@/lib/types";
import { speakText } from "@/lib/tts";
import { EmojiOrFlag } from "@/components/FlagIcon";

interface Props {
  word: VocabWord;
  isStarred: boolean;
  onToggleStar: (id: string) => void;
  voiceGender?: VoiceGender;
  forceFlipped?: boolean;
  cardHeight?: string;
  // Optional Word Collections integration
  collections?: WordCollection[];
  onToggleWordInCollection?: (collectionId: string, wordId: string) => void;
  onCreateCollectionWithWord?: (name: string, emoji: string, wordId: string) => void;
  // Optional micro-session callbacks (AnimalBuddy listening/happy sync)
  onAudioStateChange?: (playing: boolean) => void;
  onFlipChange?: (flipped: boolean) => void;
  // Larger inner illustration & English word typography for focus (`세트 학습`) view
  focusDisplay?: boolean;
}

export default function VocabCard({
  word,
  isStarred,
  onToggleStar,
  voiceGender = "female",
  forceFlipped = false,
  cardHeight = "22rem",
  collections,
  onToggleWordInCollection,
  onCreateCollectionWithWord,
  onAudioStateChange,
  onFlipChange,
  focusDisplay = false,
}: Props) {
  const [isFlipped, setIsFlipped] = useState<boolean>(forceFlipped);
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [speakingExample, setSpeakingExample] = useState<boolean>(false);
  const [starAnimating, setStarAnimating] = useState<boolean>(false);
  const [showExample, setShowExample] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);
  const [showCollectionPicker, setShowCollectionPicker] = useState<boolean>(false);
  const [newColName, setNewColName] = useState<string>("");
  const [listenFirst] = useListenFirst();
  const [textRevealed, setTextRevealed] = useState<boolean>(false);
  const isTextMasked = listenFirst && !textRevealed;
  useEffect(() => {
    setTextRevealed(false);
  }, [listenFirst, word.id]);

  // Sync when parent deck triggers global flip
  useEffect(() => {
    setIsFlipped(forceFlipped);
  }, [forceFlipped]);

  // Reset imgError & picker state if word changes (e.g. Next / Prev navigation)
  useEffect(() => {
    setImgError(false);
    setShowCollectionPicker(false);
  }, [word.id, word.iconKey]);

  // Notify parent when card word/example audio starts or stops
  useEffect(() => {
    if (!onAudioStateChange) return;
    onAudioStateChange(speaking || speakingExample);
  }, [speaking, speakingExample, onAudioStateChange]);

  useEffect(() => {
    if (!onAudioStateChange) return;
    return () => onAudioStateChange(false);
  }, [onAudioStateChange]);

  const targetWord = word.word || word.english;
  const targetMeaning = word.meaning || word.korean;
  const targetCategory = word.category || word.theme;

  const rawIcon = word.iconKey?.trim() || "";
  const iconSrc = rawIcon
    ? rawIcon.startsWith("/")
      ? rawIcon
      : `/icons/${rawIcon.endsWith(".svg") ? rawIcon : `${rawIcon}.svg`}`
    : null;

  const matchingCollections = collections
    ? collections.filter((c) => c.wordIds.includes(word.id))
    : [];

  const isSupportWord = word.sourceType === "support";

  const frontWordSizeClass = focusDisplay
    ? targetWord.length > 13
      ? "text-3xl sm:text-4xl leading-tight break-words"
      : targetWord.length > 9
      ? "text-4xl sm:text-5xl leading-tight break-words"
      : "text-5xl leading-none"
    : targetWord.length > 13
    ? "text-xl sm:text-2xl leading-tight break-words"
    : targetWord.length > 9
    ? "text-2xl sm:text-3xl leading-tight break-words"
    : "text-3xl sm:text-4xl";

  const backMeaningSizeClass =
    targetMeaning.length > 10
      ? showExample
        ? "text-xl sm:text-2xl"
        : "text-2xl sm:text-3xl"
      : showExample
      ? "text-3xl sm:text-4xl"
      : "text-4xl sm:text-5xl";

  const speak = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setSpeaking(true);
      setSpeakingExample(false);
      speakText(targetWord, {
        gender: voiceGender,
        rate: 0.85,
        onEnd: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    },
    [targetWord, voiceGender]
  );

  const speakExample = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!word.exampleSentence?.trim()) return;
      setSpeakingExample(true);
      setSpeaking(false);
      speakText(word.exampleSentence, {
        gender: voiceGender,
        rate: 0.85,
        isExample: true,
        wordSlug: targetWord,
        onEnd: () => setSpeakingExample(false),
        onError: () => setSpeakingExample(false),
      });
    },
    [word.exampleSentence, targetWord, voiceGender]
  );

  const handleStar = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setStarAnimating(true);
      setTimeout(() => setStarAnimating(false), 350);

      // If Word Collections are available, clicking the Star opens the collection chooser / creator
      if (collections && onToggleWordInCollection) {
        setIsFlipped(false);
        setShowCollectionPicker(true);
        return;
      }

      onToggleStar(word.id);
    },
    [word.id, onToggleStar, collections, onToggleWordInCollection]
  );

  const handleCreateQuickCollection = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const trimmed = newColName.trim();
    if (!trimmed || !onCreateCollectionWithWord) return;
    onCreateCollectionWithWord(trimmed, "📚", word.id);
    setNewColName("");
  };

  return (
    <div
      className={`flip-card h-88 cursor-pointer select-none group ${
        isFlipped ? "flipped" : ""
      }`}
      style={{ height: cardHeight, width: "100%", position: "relative" }}
      onClick={() => {
        if (!showCollectionPicker) {
          playChime("pop");
          const next = !isFlipped;
          setIsFlipped(next);
          onFlipChange?.(next);
        }
      }}
      title="카드를 클릭하여 3D로 뒤집기"
    >
      <div className="flip-card-inner">
        {/* Front Face: English Target Word + Emoji/SVG Badge + TTS Audio */}
        <div className={`flip-card-front bg-white border-2 ${speaking ? "border-blue-300 ring-4 ring-blue-100 motion-safe:animate-pulse" : "border-amber-100/90"} hover:border-amber-300/90 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all rounded-3xl ${focusDisplay ? "px-5 py-3.5" : "p-6"} flex flex-col justify-between relative overflow-hidden`}>
          {/* Top row: Support / Collection indicator badge (left) + flip indicator (right) */}
          <div className="flex items-center justify-between w-full gap-2">
            {isSupportWord ? (
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-xl shrink-0">
                <span>문장 필수</span>
              </span>
            ) : matchingCollections.length > 0 ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (collections && onToggleWordInCollection) {
                    setShowCollectionPicker(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-900 bg-amber-100/80 hover:bg-amber-200/80 px-3 py-1.5 rounded-xl border border-amber-200/90 transition-colors truncate max-w-[165px] cursor-pointer"
                title="저장된 단어장 보기 / 변경"
              >
                <span>{matchingCollections[0].emoji}</span>
                <span className="truncate">
                  {matchingCollections.length === 1
                    ? matchingCollections[0].name
                    : `${matchingCollections[0].name} 외 ${matchingCollections.length - 1}`}
                </span>
              </button>
            ) : (
              <span />
            )}

            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-bold text-amber-950/75 hover:text-amber-950 bg-amber-50/80 hover:bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200/70 transition-colors cursor-pointer">
              <RotateCw size={13} />
              <span>뒤집기</span>
            </span>
          </div>

          {/* Center: Image/Emoji Badge + Larger English Word */}
          <div className={`flex flex-col items-center text-center my-auto ${focusDisplay ? "space-y-2" : "space-y-3.5"}`}>
            <div
              className={`rounded-2xl bg-gradient-to-tr from-amber-50 via-orange-50/60 to-sky-50/40 border border-amber-100 flex items-center justify-center ${focusDisplay ? "w-44 h-44 p-2" : "w-24 h-24 p-3"} drop-shadow-xs group-hover:scale-110 transition-transform overflow-hidden`}
              style={
                focusDisplay
                  ? undefined
                  : { width: "6rem", height: "6rem", minWidth: "6rem", minHeight: "6rem", maxWidth: "6rem", maxHeight: "6rem" }
              }
            >
              {iconSrc && !imgError ? (
                <img
                  src={iconSrc}
                  alt={targetWord}
                  className="w-full h-full object-contain pointer-events-none select-none"
                  style={
                    focusDisplay
                      ? undefined
                      : { width: "100%", height: "100%", maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }
                  }
                  onError={() => setImgError(true)}
                  loading="lazy"
                />
              ) : (
                <EmojiOrFlag
                  value={word.emoji}
                  className={`${focusDisplay ? "text-8xl" : "text-6xl"} select-none leading-none`}
                  flagClassName={`${focusDisplay ? "w-28 h-20" : "w-16 h-11"} rounded-md shadow-xs ring-1 ring-black/10`}
                />
              )}
            </div>

            <div className="relative">
              <div
                className={`${frontWordSizeClass} ${focusDisplay ? "font-extrabold" : "font-bold"} text-slate-800 tracking-wide font-english px-1 transition-[filter] ${
                  isTextMasked ? "blur-md select-none" : ""
                }`}
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                {targetWord}
              </div>
              {isTextMasked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTextRevealed(true);
                  }}
                  className="absolute inset-0 flex items-center justify-center text-sm font-bold text-slate-700 cursor-pointer"
                >
                  듣고 맞춰보세요
                </button>
              )}
            </div>

            {word.supportHint && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-teal-50 border border-teal-200/90 text-xs font-bold text-teal-800 font-english">
                {word.supportHint}
              </span>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="flex items-center justify-between w-full pt-2.5 border-t border-amber-100/70">
            <span className="text-sm sm:text-base font-bold text-amber-900/75 truncate max-w-[175px] font-ui">
              {targetCategory || `${word.grade}학년 어휘`}
            </span>

            <div className="flex items-center gap-2">
              {/* TTS Audio Speaker Button */}
              <button
                type="button"
                onClick={speak}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  speaking
                    ? "bg-blue-600 text-white shadow-md ring-4 ring-blue-200 scale-105"
                    : "bg-blue-50 text-blue-600 hover:bg-blue-500 hover:text-white border border-blue-200"
                }`}
                title="원어민 발음 듣기"
              >
                <Volume2 size={20} className={speaking ? "motion-safe:animate-bounce" : ""} />
              </button>

              {/* Star Button — opens Collection Chooser / New Collection Creator */}
              <button
                type="button"
                onClick={handleStar}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  isStarred
                    ? "bg-amber-400 text-white shadow-sm ring-2 ring-amber-300"
                    : "bg-amber-50 text-amber-500 hover:bg-amber-400 hover:text-white border border-amber-200"
                } ${starAnimating ? "animate-star-pulse" : ""}`}
                title="별표를 눌러 단어장에 추가하거나 새 단어장 만들기"
              >
                <Star size={20} fill={isStarred ? "white" : "none"} />
              </button>
            </div>
          </div>

          {/* In-Card Collection Picker Overlay (Opened by clicking the Star) */}
          {showCollectionPicker && collections && onToggleWordInCollection && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-0 z-30 bg-white/98 backdrop-blur-md p-4 flex flex-col justify-between rounded-3xl animate-fadeIn"
            >
              <div className="flex items-center justify-between border-b border-amber-100 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">⭐</span>
                  <span className="text-xs font-black text-amber-950">
                    &lsquo;{targetWord}&rsquo; 단어장 선택
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCollectionPicker(false)}
                  className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
                  title="닫기"
                >
                  <X size={13} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-2 space-y-1.5 my-1 pr-0.5">
                {collections.map((col) => {
                  const inCol = col.wordIds.includes(word.id);
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => onToggleWordInCollection(col.id, word.id)}
                      className={`w-full px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between border transition-all cursor-pointer ${
                        inCol
                          ? "bg-amber-50 border-amber-300 text-amber-950 font-black"
                          : "bg-slate-50/80 border-slate-200/80 text-slate-700 hover:bg-amber-50/40"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span>{col.emoji}</span>
                        <span className="truncate">{col.name}</span>
                        <span className="text-[10px] text-slate-400 font-semibold">
                          ({col.wordIds.length})
                        </span>
                      </span>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center ${
                          inCol
                            ? "bg-amber-500 text-white"
                            : "bg-white border border-slate-300 text-transparent"
                        }`}
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                    </button>
                  );
                })}
              </div>

              {onCreateCollectionWithWord && (
                <form
                  onSubmit={handleCreateQuickCollection}
                  className="flex items-center gap-1.5 pt-2 border-t border-amber-100"
                >
                  <input
                    type="text"
                    value={newColName}
                    onChange={(e) => setNewColName(e.target.value)}
                    placeholder="새 단어장 이름..."
                    maxLength={20}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-amber-50/60 border border-amber-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="submit"
                    disabled={!newColName.trim()}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus size={12} />
                    <span>추가</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Back Face: Korean Definition (뜻) + Example Sentence Toggle + Korean Translation */}
        <div className="flip-card-back bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 text-white shadow-xl rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden">
          {/* Top row: flip indicator only */}
          <div className="flex items-center justify-end w-full text-xs text-white/80">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm font-bold bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0">
              <RotateCw size={13} />
              <span>뒤집기</span>
            </span>
          </div>

          {/* Center: word + meaning (no picture on the back) + optional example */}
          <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center w-full gap-3 py-1">
            <div className="space-y-1">
              <div
                className="text-lg sm:text-xl text-yellow-100 font-semibold tracking-wide font-english"
                style={{ fontFamily: "'Fredoka', sans-serif" }}
              >
                {targetWord}
              </div>
              <div
                className={`font-bold text-yellow-300 tracking-tight leading-snug break-keep font-korean ${backMeaningSizeClass}`}
                style={{ fontFamily: "'Poor Story', sans-serif" }}
              >
                {targetMeaning}
              </div>
            </div>

            {word.exampleSentence && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowExample((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-normal bg-white/22 hover:bg-white/32 text-white border border-white/30 backdrop-blur-xs transition-colors cursor-pointer shadow-xs whitespace-nowrap font-ui"
                title={showExample ? "예문 숨기기" : "예문 보기"}
              >
                <span>{showExample ? "📖 예문 숨기기" : "📖 예문 보기"}</span>
              </button>
            )}

            {showExample && word.exampleSentence && (
              <div className="w-full bg-slate-950/25 backdrop-blur-sm rounded-2xl px-4 py-3 text-left border border-white/25 flex items-center justify-between gap-2.5 animate-fadeIn">
                <div className="min-w-0 space-y-1">
                  <p
                    className="text-white text-sm sm:text-[15px] font-semibold leading-snug font-english break-words"
                    style={{ fontFamily: "'Fredoka', sans-serif" }}
                  >
                    &ldquo;{word.exampleSentence}&rdquo;
                  </p>
                  <p
                    className="text-indigo-50 text-xs sm:text-sm leading-relaxed break-keep font-korean"
                    style={{ fontFamily: "'Poor Story', sans-serif" }}
                  >
                    {word.exampleKorean}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={speakExample}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                    speakingExample
                      ? "bg-white text-blue-600 shadow-md ring-2 ring-white/40 scale-105"
                      : "bg-white/25 text-white hover:bg-white hover:text-indigo-700"
                  }`}
                  title="예문 듣기"
                  aria-label="예문 듣기"
                >
                  <Volume2
                    size={17}
                    className={speakingExample ? "motion-safe:animate-bounce" : ""}
                  />
                </button>
              </div>
            )}
          </div>

          {/* Bottom Action Bar */}
          <div className="flex items-center justify-between w-full pt-2.5 border-t border-white/25">
            <span className="text-sm sm:text-[15px] text-white/95 font-normal truncate max-w-[180px] font-ui">
              {targetCategory}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={speak}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  speaking
                    ? "bg-white text-blue-600 shadow-md ring-4 ring-white/40 scale-105"
                    : "bg-white/20 text-white hover:bg-white hover:text-indigo-700"
                }`}
                title="발음 다시 듣기"
              >
                <Volume2 size={20} className={speaking ? "motion-safe:animate-bounce" : ""} />
              </button>

              <button
                type="button"
                onClick={handleStar}
                className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  isStarred
                    ? "bg-amber-400 text-white ring-2 ring-white/40"
                    : "bg-white/20 text-white hover:bg-amber-400"
                } ${starAnimating ? "animate-star-pulse" : ""}`}
                title="별표를 눌러 단어장에 추가하거나 새 단어장 만들기"
              >
                <Star size={20} fill={isStarred ? "white" : "none"} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
