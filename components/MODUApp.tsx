"use client";

import { useState, useEffect, useMemo } from "react";
import Header from "./Header";
import Dashboard from "./Dashboard";
import VocabularyModule from "./VocabularyModule";
import MySetView from "./MySetView";
import PhonicsModule from "./PhonicsModule";
import SentencesModule from "./SentencesModule";
import MatchingGameModule from "./MatchingGameModule";
import { Grade, ViewId, WordCollection } from "@/lib/types";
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

export default function MODUApp() {
  const [grade, setGrade] = useState<Grade>(3);
  const [view, setView] = useState<ViewId>("dashboard");
  const [collections, setCollections] = useState<WordCollection[]>(() => [
    createDefaultCollection(),
  ]);
  const [activeCollectionId, setActiveCollectionId] =
    useState<string>(DEFAULT_COLLECTION_ID);
  const [collectionsHydrated, setCollectionsHydrated] =
    useState<boolean>(false);

  // Load saved collections from localStorage on mount
  useEffect(() => {
    try {
      const loaded = loadCollectionsFromStorage();
      setCollections(loaded);
      setCollectionsHydrated(true);
    } catch {
      setCollectionsHydrated(true);
    }
  }, []);

  // Persist collections to localStorage
  useEffect(() => {
    if (!collectionsHydrated) return;
    saveCollectionsToStorage(collections);
  }, [collections, collectionsHydrated]);

  const starredIds = useMemo(
    () => getAllCollectedWordIds(collections),
    [collections]
  );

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

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/90 via-orange-50/50 to-sky-50/60 text-slate-800 antialiased selection:bg-amber-200 selection:text-amber-950">
      <Header
        grade={grade}
        setGrade={setGrade}
        view={view}
        setView={setView}
        starCount={starredIds.size}
      />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {view === "dashboard" && (
          <Dashboard
            grade={grade}
            setView={setView}
            starredIds={starredIds}
            toggleStar={toggleStar}
          />
        )}
        {view === "vocabulary" && (
          <VocabularyModule
            grade={grade}
            starredIds={starredIds}
            toggleStar={toggleStar}
            setView={setView}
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
          <PhonicsModule grade={grade} setView={setView} />
        )}
        {view === "sentences" && (
          <SentencesModule grade={grade} setView={setView} />
        )}
        {view === "game" && (
          <MatchingGameModule
            grade={grade}
            setView={setView}
            collections={collections}
            initialCollectionId={activeCollectionId}
          />
        )}
      </main>
    </div>
  );
}
