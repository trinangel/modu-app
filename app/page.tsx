"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
  BookOpen,
  MessageCircle,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Zap,
  CheckCircle2,
  Star,
  Gamepad2,
} from "lucide-react";
import { Grade, PublisherId, ViewId, WordCollection } from "@/lib/types";
import {
  formatPublisherLabel,
  loadTextbookSelection,
  saveTextbookSelection,
} from "@/lib/textbookSelection";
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
import TextbookOnboardingModal from "@/components/TextbookOnboardingModal";
import AccountMenu from "@/components/AccountMenu";
import { Volume2 as SoundOnIcon, VolumeX as SoundOffIcon } from "lucide-react";
import { playChime, installChimeUnlock } from "@/lib/soundChimes";
import EmojiAuthModal from "@/components/EmojiAuthModal";
import AccountSettingsModal from "@/components/AccountSettingsModal";
import ReviewWordsModal from "@/components/ReviewWordsModal";
import GameRecordsModal from "@/components/GameRecordsModal";
import {
  clearScoreboardForMode,
  loadScoreboard,
  saveScoreboard,
  type ScoreRecord,
} from "@/lib/scoreboard";
import {
  REVIEW_WORDS_EVENT,
  clearReviewWordIds,
  loadReviewWordIds,
  mergeReviewWordIds,
  removeReviewWordId,
  saveReviewWordIds,
} from "@/lib/reviewWords";
import {
  SOUND_SETTING_EVENT,
  loadSoundEnabled,
  saveSoundEnabled,
} from "@/lib/soundSettings";
import {
  mergeScoreboardRecords,
  mergeWordCollections,
  type StudentProfilePublic,
} from "@/lib/studentAuth";
import { getGradeUiCopy } from "@/utils/gradeLanguage";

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
  const [selectedPublisher, setSelectedPublisher] = useState<PublisherId | "all">("all");
  const [isTextbookPickerOpen, setIsTextbookPickerOpen] = useState<boolean>(false);
  const [isFirstVisitPicker, setIsFirstVisitPicker] = useState<boolean>(false);
  const [view, setView] = useState<ViewId>("dashboard");

  // Sync top-level active tab with URL query param (?tab=...) so browser refresh stays on page
  const navigateView = useCallback((nextView: ViewId) => {
    setView(nextView);
    if (typeof window === "undefined") return;
    const slugMap: Record<ViewId, string | null> = {
      dashboard: null,
      phonics: "phonics",
      vocabulary: "vocab",
      sentences: "sentences",
      game: "games",
      myset: "my-words",
    };
    const url = new URL(window.location.href);
    // Clear sub-tab query params when switching top-level tabs
    url.searchParams.delete("sub");
    url.searchParams.delete("mode");
    url.searchParams.delete("az");
    url.searchParams.delete("lab");
    url.searchParams.delete("view");
    const slug = slugMap[nextView];
    if (slug) {
      url.searchParams.set("tab", slug);
    } else {
      url.searchParams.delete("tab");
    }
    const nextHref = `${url.pathname}${url.search}${url.hash}`;
    const currentHref = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextHref !== currentHref) {
      window.history.pushState(null, "", nextHref);
    }
  }, []);

  useEffect(() => {
    const parseTab = (raw: string | null): ViewId => {
      switch (raw) {
        case "phonics":
          return "phonics";
        case "vocab":
        case "vocabulary":
          return "vocabulary";
        case "sentences":
          return "sentences";
        case "games":
        case "game":
          return "game";
        case "my-words":
        case "myset":
          return "myset";
        case "home":
        case "dashboard":
        default:
          return "dashboard";
      }
    };
    const syncFromLocation = () => {
      const params = new URLSearchParams(window.location.search);
      setView(parseTab(params.get("tab")));
    };
    syncFromLocation();
    window.addEventListener("popstate", syncFromLocation);
    return () => window.removeEventListener("popstate", syncFromLocation);
  }, []);
  const [collections, setCollections] = useState<WordCollection[]>(() => [
    createDefaultCollection(),
  ]);
  const [activeCollectionId, setActiveCollectionId] =
    useState<string>(DEFAULT_COLLECTION_ID);
  const [collectionsHydrated, setCollectionsHydrated] =
    useState<boolean>(false);
  const [studentProfile, setStudentProfile] =
    useState<StudentProfilePublic | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "register">(
    "login"
  );
  const [settingsModalOpen, setSettingsModalOpen] = useState<boolean>(false);
  const [reviewModalOpen, setReviewModalOpen] = useState<boolean>(false);
  const [gameRecordsModalOpen, setGameRecordsModalOpen] = useState<boolean>(false);
  const [reviewWordIds, setReviewWordIds] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [scoreboardCache, setScoreboardCache] = useState<ScoreRecord[]>([]);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const skipNextSyncRef = useRef<boolean>(false);

  const applyAuthenticatedProfile = useCallback(
    (profile: StudentProfilePublic, mode: "session" | "login" | "register") => {
      skipNextSyncRef.current = true;
      setStudentProfile(profile);

      // Apply grade + publisher from profile
      const normalizedPub = saveTextbookSelection(
        profile.grade,
        profile.publisher
      );
      setGrade(profile.grade);
      setSelectedPublisher(normalizedPub);
      setIsFirstVisitPicker(false);
      setIsTextbookPickerOpen(false);

      // Merge collections locally & persist to localStorage
      setCollections((prevLocal) => {
        const merged =
          mode === "login"
            ? mergeWordCollections(prevLocal, profile.saved_words.collections)
            : mode === "session"
            ? mergeWordCollections(prevLocal, profile.saved_words.collections)
            : profile.saved_words.collections;
        saveCollectionsToStorage(merged);
        return merged;
      });

      // Merge scoreboard records into localStorage
      const localScores = loadScoreboard();
      const remoteScores = Array.isArray(profile.progress?.scoreboard)
        ? profile.progress.scoreboard
        : [];
      const mergedScores = mergeScoreboardRecords(localScores, remoteScores);
      setScoreboardCache(mergedScores);
      try {
        // Write directly without re-triggering sync event loop
        window.localStorage.setItem(
          "modu-scoreboard-v1",
          JSON.stringify(mergedScores.slice(0, 60))
        );
      } catch {
        // Ignore storage errors
      }

      // Merge review words list & apply synced sound setting
      const localReviews = loadReviewWordIds();
      const remoteReviews = Array.isArray(profile.progress?.reviewWordIds)
        ? profile.progress.reviewWordIds
        : [];
      const mergedReviews = mergeReviewWordIds(localReviews, remoteReviews);
      setReviewWordIds(mergedReviews);
      saveReviewWordIds(mergedReviews, false);

      if (typeof profile.progress?.soundEnabled === "boolean") {
        setSoundEnabled(profile.progress.soundEnabled);
        saveSoundEnabled(profile.progress.soundEnabled, false);
      }
    },
    []
  );

  // Load collections, scoreboard, saved Grade + Textbook selection, and optional session on mount
  useEffect(() => {
    let loadedCols: WordCollection[] = [createDefaultCollection()];
    try {
      loadedCols = loadCollectionsFromStorage();
      setCollections(loadedCols);
      setCollectionsHydrated(true);
    } catch {
      setCollectionsHydrated(true);
    }
    setScoreboardCache(loadScoreboard());
    setReviewWordIds(loadReviewWordIds());
    setSoundEnabled(loadSoundEnabled());

    const removeChimeUnlock = installChimeUnlock();
    const onTactilePress = (ev: Event) => {
      const el = (ev.target as HTMLElement | null)?.closest?.(".modu-tactile-btn");
      if (el && !(el as HTMLButtonElement).disabled) playChime("pop");
    };
    document.addEventListener("click", onTactilePress);

    const savedSelection = loadTextbookSelection();
    if (savedSelection) {
      setGrade(Number(savedSelection.grade) as Grade);
      setSelectedPublisher(savedSelection.publisher);
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/profile", { cache: "no-store" });
        const data = (await res.json().catch(() => null)) as {
          authenticated?: boolean;
          profile?: StudentProfilePublic | null;
        } | null;
        if (cancelled) return;
        if (data?.authenticated && data.profile) {
          applyAuthenticatedProfile(data.profile, "session");
          return;
        }
      } catch {
        // Network offline or env missing: keep seamless guest mode
      }
      if (!cancelled && !savedSelection) {
        setIsFirstVisitPicker(true);
        setIsTextbookPickerOpen(true);
      }
    })();

    return () => {
      cancelled = true;
      removeChimeUnlock();
      document.removeEventListener("click", onTactilePress);
    };
  }, [applyAuthenticatedProfile]);

  // Listen for game scoreboard updates so signed-in students auto-sync progress
  useEffect(() => {
    const handleScoreUpdate = () => {
      const latest = loadScoreboard();
      setScoreboardCache(latest);
      if (!studentProfile) return;
      void fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: { scoreboard: latest } }),
      }).catch(() => {
        // Best-effort background sync
      });
    };
    window.addEventListener("modu-scoreboard-updated", handleScoreUpdate);
    return () =>
      window.removeEventListener("modu-scoreboard-updated", handleScoreUpdate);
  }, [studentProfile]);

  // Listen for review words & sound setting updates across views and sync when signed in
  useEffect(() => {
    const handleReviewUpdate = () => {
      const latest = loadReviewWordIds();
      setReviewWordIds(latest);
      if (!studentProfile) return;
      void fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: { reviewWordIds: latest } }),
      }).catch(() => {
        // Best-effort background sync
      });
    };
    const handleSoundUpdate = () => {
      const latest = loadSoundEnabled();
      setSoundEnabled(latest);
      if (!studentProfile) return;
      void fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: { soundEnabled: latest } }),
      }).catch(() => {
        // Best-effort background sync
      });
    };
    window.addEventListener(REVIEW_WORDS_EVENT, handleReviewUpdate);
    window.addEventListener(SOUND_SETTING_EVENT, handleSoundUpdate);
    return () => {
      window.removeEventListener(REVIEW_WORDS_EVENT, handleReviewUpdate);
      window.removeEventListener(SOUND_SETTING_EVENT, handleSoundUpdate);
    };
  }, [studentProfile]);

  // Debounced auto-sync of grade, publisher, and saved word collections when signed in
  useEffect(() => {
    if (!collectionsHydrated || !studentProfile) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      void fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          publisher: selectedPublisher,
          saved_words: { collections },
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { profile?: StudentProfilePublic } | null) => {
          if (data?.profile) {
            skipNextSyncRef.current = true;
            setStudentProfile(data.profile);
          }
        })
        .catch(() => {
          // Best-effort background sync
        });
    }, 600);
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [grade, selectedPublisher, collections, collectionsHydrated, studentProfile]);

  const handleOpenLogin = () => {
    setAuthModalTab("login");
    setAuthModalOpen(true);
  };

  const handleOpenRegister = () => {
    setAuthModalTab("register");
    setAuthModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors and clear local session state
    }
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    setStudentProfile(null);
    // Keep guest localStorage intact for zero-barrier transition
    saveScoreboard(loadScoreboard());
  };

  const handleTextbookSelect = (nextGrade: Grade, nextPub: PublisherId | "all") => {
    const normalized = saveTextbookSelection(nextGrade, nextPub);
    setGrade(nextGrade);
    setSelectedPublisher(normalized);
    setIsTextbookPickerOpen(false);
    setIsFirstVisitPicker(false);
  };

  const handlePublisherOnlyChange = (nextPub: PublisherId | "all") => {
    const normalized = saveTextbookSelection(grade, nextPub);
    setSelectedPublisher(normalized);
  };

  const openTextbookPicker = () => {
    setIsFirstVisitPicker(false);
    setIsTextbookPickerOpen(true);
  };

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
      icon: <Sparkles size={28} className="text-amber-600" />,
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
      icon: <BookOpen size={28} className="text-indigo-600" />,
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
      icon: <MessageCircle size={28} className="text-rose-600" />,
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
      icon: <Gamepad2 size={28} className="text-emerald-600" />,
      tag: ui.modules.game.tag,
      cta: ui.modules.game.cta,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-amber-50/90 via-orange-50/50 to-sky-50/60 text-slate-800 antialiased selection:bg-amber-200 selection:text-amber-950">
      {/* ───────────────────────────────────────────────────────────── */}
      {/* Top Navigation Header                                         */}
      {/* ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 shrink-0 w-full bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs transition-all">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6">
          {/* Top Bar: Chunky Non-Overlapping Single Flex Row (Logo + Nav Tabs + Right Controls) */}
          <div className="flex items-center justify-between min-h-16 py-3 gap-2 lg:gap-3">
            {/* Brand Logo ("M" in Londrina Solid, "MODU" in Londrina Sketch) */}
            <button
              onClick={() => navigateView("dashboard")}
              className="flex items-center gap-2 sm:gap-2.5 text-left group transition-transform hover:scale-[1.01] shrink-0 cursor-pointer"
            >
              <div
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-400 to-amber-600 flex items-center justify-center shadow-md shadow-amber-500/25 text-white text-3xl leading-none group-hover:rotate-2 transition-transform font-ui"
                style={{ fontFamily: "'Londrina Solid', sans-serif" }}
              >
                M
              </div>
              <span
                className="text-3xl sm:text-[2rem] xl:text-4xl font-normal text-amber-950 tracking-wider leading-none font-logo"
                style={{ fontFamily: "'Londrina Sketch', cursive" }}
              >
                MODU
              </span>
            </button>

            {/* Center Navigation Tabs (Equal-width 5-column grid matching the widest tab) */}
            <nav className={`hidden md:flex items-center justify-center flex-1 min-w-0 ${view !== "dashboard" && view !== "myset" ? "modu-study-dim" : ""}`}>
              <div className="inline-grid grid-cols-5 gap-1.5 lg:gap-2 max-w-full">
                <button
                  onClick={() => navigateView("dashboard")}
                  className={`modu-tactile-btn w-full py-2.5 px-2.5 lg:px-3 xl:px-3.5 rounded-xl text-sm lg:text-[15px] xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${view === "dashboard"
                    ? "bg-amber-400 text-amber-950 border-amber-500 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-amber-950 hover:bg-amber-100/70 hover:border-amber-300"
                    }`}
                >
                  <span>{ui.nav.home}</span>
                </button>
                <button
                  onClick={() => navigateView("phonics")}
                  className={`modu-tactile-btn w-full py-2.5 px-2.5 lg:px-3 xl:px-3.5 rounded-xl text-sm lg:text-[15px] xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${view === "phonics"
                    ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-amber-900 hover:bg-amber-100/70 hover:border-amber-300"
                    }`}
                >
                  <span>{ui.nav.phonics}</span>
                </button>
                <button
                  onClick={() => navigateView("vocabulary")}
                  className={`modu-tactile-btn w-full py-2.5 px-2.5 lg:px-3 xl:px-3.5 rounded-xl text-sm lg:text-[15px] xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${view === "vocabulary"
                    ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-indigo-800 hover:bg-amber-100/70 hover:border-amber-300"
                    }`}
                >
                  <span>{ui.nav.vocabulary}</span>
                </button>
                <button
                  onClick={() => navigateView("sentences")}
                  className={`modu-tactile-btn w-full py-2.5 px-2.5 lg:px-3 xl:px-3.5 rounded-xl text-sm lg:text-[15px] xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${view === "sentences"
                    ? "bg-rose-500 text-white border-rose-600 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-rose-800 hover:bg-amber-100/70 hover:border-amber-300"
                    }`}
                >
                  <span>{ui.nav.sentences}</span>
                </button>
                <button
                  onClick={() => navigateView("game")}
                  className={`modu-tactile-btn w-full py-2.5 px-2.5 lg:px-3 xl:px-3.5 rounded-xl text-sm lg:text-[15px] xl:text-base flex items-center justify-center whitespace-nowrap cursor-pointer border-2 ${view === "game"
                    ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                    : "bg-amber-50/70 border-amber-200/80 text-slate-700 hover:text-emerald-800 hover:bg-amber-100/70 hover:border-amber-300"
                    }`}
                >
                  <span>{ui.nav.game}</span>
                </button>
              </div>
            </nav>

            {/* Right Action Cluster: Persistent Textbook Switcher + My Wordbook + Account Menu */}
            <div className={`flex items-center gap-1.5 lg:gap-2 shrink-0 ${view !== "dashboard" && view !== "myset" ? "modu-study-dim" : ""}`}>
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  saveSoundEnabled(next);
                  if (next) playChime("ding");
                }}
                aria-pressed={soundEnabled}
                title={soundEnabled ? "소리 끄기" : "소리 켜기"}
                className="modu-tactile-btn h-10 w-10 rounded-xl border-2 bg-amber-50 border-amber-200/90 text-amber-950 hover:bg-amber-100 flex items-center justify-center shrink-0 cursor-pointer"
              >
                {soundEnabled ? <SoundOnIcon size={17} /> : <SoundOffIcon size={17} />}
              </button>
              <button
                type="button"
                onClick={openTextbookPicker}
                title="학년 및 교과서 변경하기"
                className={`modu-tactile-btn py-2 px-3 xl:px-3.5 rounded-xl text-sm font-bold shadow-xs whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 border-2 transition-colors ${meta.bannerVoicePill}`}
              >
                <BookOpen size={15} className="shrink-0" />
                <span className="max-w-[92px] sm:max-w-[132px] truncate">
                  {grade}학년 · {formatPublisherLabel(grade, selectedPublisher)}
                </span>
                <ChevronDown size={13} className="shrink-0 opacity-75" />
              </button>

              {/* My Practice Set Button — Touch-Friendly Padding */}
              <button
                onClick={() => navigateView("myset")}
                className={`modu-tactile-btn w-auto py-2 px-3 xl:px-3.5 rounded-xl text-sm shadow-xs whitespace-nowrap shrink-0 cursor-pointer flex items-center justify-center gap-1.5 border-2 ${view === "myset"
                  ? "bg-gradient-to-r from-amber-400 to-amber-500 text-white border-amber-500 shadow-sm"
                  : "bg-amber-50 text-amber-950 hover:bg-amber-100 border-amber-200/90"
                  }`}
              >
                <span className="hidden sm:inline">{ui.nav.myWordbook}</span>
                <span
                  className={`min-w-[24px] h-6 px-1.5 rounded-lg text-xs lg:text-sm flex items-center justify-center ${view === "myset"
                    ? "bg-white text-amber-600"
                    : "bg-amber-400 text-white"
                    }`}
                >
                  {starredIds.size}
                </span>
              </button>

              <AccountMenu
                profile={studentProfile}
                reviewWordCount={reviewWordIds.length}
                onOpenLogin={handleOpenLogin}
                onOpenRegister={handleOpenRegister}
                onOpenMyWordbook={() => navigateView("myset")}
                onOpenReviewWords={() => {
                  setReviewWordIds(loadReviewWordIds());
                  setReviewModalOpen(true);
                }}
                onOpenGameRecords={() => {
                  setScoreboardCache(loadScoreboard());
                  setGameRecordsModalOpen(true);
                }}
                onOpenSettings={() => setSettingsModalOpen(true)}
                onLogout={handleLogout}
              />
            </div>
          </div>

          {/* Mobile Navigation Row (visible on screens below md, 5 equal h-11 cells, No Emojis, Larger Text) */}
          <div className="grid md:hidden grid-cols-5 gap-1.5 pb-2.5 pt-2 border-t border-amber-100/70">
            <button
              onClick={() => navigateView("dashboard")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${view === "dashboard"
                ? "bg-amber-400 text-amber-950 shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-amber-950"
                }`}
            >
              <span className="truncate">{ui.nav.home}</span>
            </button>
            <button
              onClick={() => navigateView("phonics")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${view === "phonics"
                ? "bg-amber-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-amber-900"
                }`}
            >
              <span className="truncate">{ui.nav.phonics}</span>
            </button>
            <button
              onClick={() => navigateView("vocabulary")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${view === "vocabulary"
                ? "bg-indigo-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-indigo-800"
                }`}
            >
              <span className="truncate">{ui.nav.vocabulary}</span>
            </button>
            <button
              onClick={() => navigateView("sentences")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${view === "sentences"
                ? "bg-rose-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-rose-800"
                }`}
            >
              <span className="truncate">{ui.nav.sentences}</span>
            </button>
            <button
              onClick={() => navigateView("game")}
              className={`modu-tactile-btn h-11 px-2 rounded-xl text-base flex items-center justify-center whitespace-nowrap ${view === "game"
                ? "bg-emerald-500 text-white shadow-xs"
                : "bg-amber-50/70 text-slate-600 hover:text-emerald-800"
                }`}
            >
              <span className="truncate">{ui.nav.game}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* Full-Width Flush Hero Banner Matching Active Grade Pastel     */}
      {/* ───────────────────────────────────────────────────────────── */}
      {view === "dashboard" && (
        <section
          className={`w-full shrink-0 relative overflow-hidden shadow-xs transition-colors duration-300 font-ui ${meta.bannerBg}`}
        >
          <div
            className={`absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl -translate-y-24 translate-x-24 pointer-events-none ${meta.bannerGlowA}`}
          />
          <div
            className={`absolute bottom-0 left-1/3 w-72 h-72 rounded-full blur-3xl translate-y-20 pointer-events-none ${meta.bannerGlowB}`}
          />

          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 py-6 sm:py-7 relative z-10 flex items-center gap-5 sm:gap-6">
            <div
              className={`w-16 h-16 sm:w-[4.5rem] sm:h-[4.5rem] rounded-3xl backdrop-blur-md border-2 flex items-center justify-center text-4xl sm:text-[2.75rem] shadow-xs shrink-0 transition-colors ${meta.bannerIconBox}`}
            >
              {meta.emoji}
            </div>

            <div className="space-y-1.5 min-w-0">
              {/* English Sub-tagline Pill */}
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 border px-3.5 py-0.5 rounded-xl text-sm sm:text-base tracking-wide shadow-2xs transition-colors ${meta.bannerTagPill}`}
                  style={{ fontFamily: "'Londrina Solid', 'Jua', sans-serif" }}
                >
                  ✨ {ui.hero.subTagline}
                </span>
              </div>

              {/* Main Title / Hook */}
              <h1
                className={`text-2xl sm:text-3xl lg:text-[2.45rem] font-normal tracking-tight leading-tight transition-colors ${meta.bannerTitleText}`}
                style={{ fontFamily: "'Jua', 'Londrina Solid', sans-serif" }}
              >
                {ui.hero.mainTitle}
              </h1>

              {/* Grade-Scaled Friendly Subtitle */}
              <p
                className={`text-base sm:text-lg lg:text-xl leading-snug transition-colors ${meta.bannerSubText}`}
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
      <main
        className={`w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-10 ${view === "dashboard"
          ? "flex-1 flex flex-col justify-center py-7 sm:py-10"
          : view === "myset"
            ? "py-4 sm:py-5"
            : "py-5 sm:py-7"
          }`}
      >
        {view === "dashboard" && (
          <div className="animate-bounce-in">
            {/* ───────────────────────────────────────────────────────── */}
            {/* Core Learning Module Cards (Compact, Stubby Proportions)  */}
            {/* ───────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
              {modules.map((mod) => (
                <div
                  key={mod.id}
                  onClick={() => navigateView(mod.id)}
                  className="modu-card-lift bg-white rounded-3xl border-2 border-amber-100/90 hover:border-amber-300 min-h-[300px] sm:min-h-[330px] lg:min-h-[360px] p-6 lg:p-7 shadow-xs cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <div
                      className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-transform duration-200 group-hover:scale-108 shrink-0 ${mod.badgeBg}`}
                    >
                      {mod.icon}
                    </div>
                    <span
                      className={`text-xs sm:text-sm px-3.5 py-1.5 rounded-xl border whitespace-nowrap ${mod.pillBadge}`}
                    >
                      {mod.tag}
                    </span>
                  </div>

                  <div className="space-y-3 my-auto py-2">
                    <div>
                      <h3 className="text-2xl sm:text-[1.6rem] font-normal text-slate-800 tracking-tight group-hover:text-amber-600 transition-colors leading-snug break-keep">
                        {mod.title}
                      </h3>
                      <p className="text-sm sm:text-base text-amber-900/80 mt-1 break-keep">
                        {mod.korean}
                      </p>
                    </div>
                    <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed break-keep">
                      {mod.descKo}
                    </p>
                  </div>

                  <div className="pt-6">
                    <button
                      className={`modu-tactile-btn w-full h-12 sm:h-[52px] px-5 rounded-xl text-base sm:text-lg flex items-center justify-center gap-2 shadow-xs cursor-pointer ${mod.btnBg}`}
                    >
                      <span>{mod.cta}</span>
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other Full Views */}
        {view === "vocabulary" && (
          <VocabularyModule
            grade={grade}
            starredIds={starredIds}
            toggleStar={toggleStar}
            setView={navigateView}
            collections={collections}
            onToggleWordInCollection={handleToggleWordInCollection}
            onCreateCollectionWithWord={handleCreateCollectionWithWord}
            selectedPublisher={selectedPublisher}
            onOpenTextbookPicker={openTextbookPicker}
            onSelectPublisher={handlePublisherOnlyChange}
            studentNickname={studentProfile?.nickname ?? null}
          />
        )}

        {view === "myset" && (
          <MySetView
            grade={grade}
            selectedPublisher={selectedPublisher}
            onOpenTextbookPicker={openTextbookPicker}
            starredIds={starredIds}
            toggleStar={toggleStar}
            setView={navigateView}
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
          <PhonicsModule
            grade={grade}
            setView={navigateView}
            selectedPublisher={selectedPublisher}
            onOpenTextbookPicker={openTextbookPicker}
            studentNickname={studentProfile?.nickname ?? null}
          />
        )}

        {view === "sentences" && (
          <SentencesModule
            grade={grade}
            setView={navigateView}
            selectedPublisher={selectedPublisher}
            onOpenTextbookPicker={openTextbookPicker}
            onSelectPublisher={handlePublisherOnlyChange}
            studentNickname={studentProfile?.nickname ?? null}
          />
        )}

        {view === "game" && (
          <MatchingGameModule
            grade={grade}
            selectedPublisher={selectedPublisher}
            onOpenTextbookPicker={openTextbookPicker}
            setView={navigateView}
            collections={collections}
            initialCollectionId={activeCollectionId}
            studentNickname={studentProfile?.nickname ?? null}
          />
        )}
      </main>

      <TextbookOnboardingModal
        isOpen={isTextbookPickerOpen}
        isFirstVisit={isFirstVisitPicker}
        initialGrade={grade}
        initialPublisher={selectedPublisher}
        onSelect={handleTextbookSelect}
        onClose={() => setIsTextbookPickerOpen(false)}
      />

      <EmojiAuthModal
        isOpen={authModalOpen}
        initialTab={authModalTab}
        currentGrade={grade}
        currentPublisher={selectedPublisher}
        localCollections={collections}
        localScoreboard={scoreboardCache}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(profile, mode) =>
          applyAuthenticatedProfile(profile, mode)
        }
      />

      <AccountSettingsModal
        isOpen={settingsModalOpen}
        profile={studentProfile}
        soundEnabled={soundEnabled}
        onSoundEnabledChange={(next) => {
          setSoundEnabled(next);
          saveSoundEnabled(next);
        }}
        onClose={() => setSettingsModalOpen(false)}
        onUpdated={(profile) => {
          skipNextSyncRef.current = true;
          setStudentProfile(profile);
          const normalizedPub = saveTextbookSelection(
            profile.grade,
            profile.publisher
          );
          setGrade(profile.grade);
          setSelectedPublisher(normalizedPub);
        }}
      />

      <ReviewWordsModal
        isOpen={reviewModalOpen}
        wordIds={reviewWordIds}
        onClose={() => setReviewModalOpen(false)}
        onRemoveWord={(wordId) => {
          setReviewWordIds(removeReviewWordId(wordId));
        }}
        onClearAll={() => {
          setReviewWordIds(clearReviewWordIds());
        }}
        onGoToMyWordbook={() => navigateView("myset")}
      />

      <GameRecordsModal
        isOpen={gameRecordsModalOpen}
        grade={grade}
        records={scoreboardCache}
        onClearAll={() => {
          setScoreboardCache(clearScoreboardForMode());
        }}
        onClose={() => setGameRecordsModalOpen(false)}
      />
    </div>
  );
}
