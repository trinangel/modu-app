import { WordCollection, GameWordSource, VocabWord } from "./types";
import { GRADE3_WORDS, SUPPORT_WORDS, vocabularyData } from "./data";

export const COLLECTIONS_STORAGE_KEY = "modu-word-collections";
export const LEGACY_STARRED_KEY = "modu-starred";
export const DEFAULT_COLLECTION_ID = "default-starred";

export const COLLECTION_EMOJIS = [
  "⭐",
  "🍎",
  "🐶",
  "🚀",
  "🌈",
  "🎯",
  "📚",
  "💡",
  "👑",
  "🎮",
];

export const QUICK_COLLECTION_PRESETS = [
  { name: "헷갈리는 단어", emoji: "💡" },
  { name: "동물 친구들", emoji: "🐶" },
  { name: "맛있는 음식", emoji: "🍎" },
  { name: "오늘의 복습", emoji: "🎯" },
];

// Fast lookup map for resolving word IDs (or lowercase English words) to VocabWord objects
const wordLookupMap = new Map<string, VocabWord>();
for (const w of vocabularyData) {
  wordLookupMap.set(w.id, w);
  wordLookupMap.set((w.word || w.english).toLowerCase(), w);
}
for (const w of SUPPORT_WORDS) {
  wordLookupMap.set(w.id, w);
  const key = (w.word || w.english).toLowerCase();
  if (!wordLookupMap.has(key)) wordLookupMap.set(key, w);
}

export function createDefaultCollection(initialWordIds: string[] = []): WordCollection {
  const now = Date.now();
  return {
    id: DEFAULT_COLLECTION_ID,
    name: "기본 단어장",
    emoji: "⭐",
    wordIds: Array.from(new Set(initialWordIds)),
    createdAt: now,
    updatedAt: now,
    isDefault: true,
  };
}

/**
 * Loads collections from localStorage, migrating any legacy `modu-starred` IDs
 * into the default collection on first run.
 */
export function loadCollectionsFromStorage(): WordCollection[] {
  if (typeof window === "undefined") {
    return [createDefaultCollection()];
  }

  try {
    const raw = localStorage.getItem(COLLECTIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure default collection always exists first
        const hasDefault = parsed.some((c: WordCollection) => c.id === DEFAULT_COLLECTION_ID);
        if (!hasDefault) {
          return [createDefaultCollection(), ...parsed];
        }
        return parsed;
      }
    }

    // Migrate legacy starred words if present
    const legacyStarredRaw = localStorage.getItem(LEGACY_STARRED_KEY);
    const legacyIds: string[] = legacyStarredRaw ? JSON.parse(legacyStarredRaw) : [];
    const initial = [createDefaultCollection(Array.isArray(legacyIds) ? legacyIds : [])];
    localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  } catch {
    return [createDefaultCollection()];
  }
}

/**
 * Persists collections to localStorage and keeps `modu-starred` synced
 * with the union of all collected word IDs for backward compatibility.
 */
export function saveCollectionsToStorage(collections: WordCollection[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(collections));
    const allIds = getAllCollectedWordIds(collections);
    localStorage.setItem(LEGACY_STARRED_KEY, JSON.stringify(Array.from(allIds)));
  } catch { }
}

/** Returns a Set of all word IDs saved in at least one collection. */
export function getAllCollectedWordIds(collections: WordCollection[]): Set<string> {
  const set = new Set<string>();
  for (const col of collections) {
    for (const id of col.wordIds) {
      set.add(id);
    }
  }
  return set;
}

/** Returns all collections that currently contain a given wordId. */
export function getCollectionsContainingWord(
  collections: WordCollection[],
  wordId: string
): WordCollection[] {
  return collections.filter((c) => c.wordIds.includes(wordId));
}

/** Creates a new custom collection and returns updated list + created item. */
export function addCustomCollection(
  collections: WordCollection[],
  name: string,
  emoji: string = "📚",
  initialWordIds: string[] = []
): { collections: WordCollection[]; created: WordCollection } {
  const trimmed = name.trim() || "새 단어장";
  const now = Date.now();
  const created: WordCollection = {
    id: `col-${now}-${Math.random().toString(36).slice(2, 7)}`,
    name: trimmed,
    emoji: emoji || "📚",
    wordIds: Array.from(new Set(initialWordIds)),
    createdAt: now,
    updatedAt: now,
    isDefault: false,
  };
  return {
    collections: [...collections, created],
    created,
  };
}

/** Renames or updates the emoji of a collection. */
export function updateCollectionMeta(
  collections: WordCollection[],
  collectionId: string,
  name: string,
  emoji?: string
): WordCollection[] {
  const trimmed = name.trim();
  if (!trimmed) return collections;
  return collections.map((col) =>
    col.id === collectionId
      ? {
        ...col,
        name: trimmed,
        emoji: emoji ?? col.emoji,
        updatedAt: Date.now(),
      }
      : col
  );
}

/** Deletes a custom collection (the default collection cannot be deleted, only cleared). */
export function removeCollection(
  collections: WordCollection[],
  collectionId: string
): WordCollection[] {
  if (collectionId === DEFAULT_COLLECTION_ID) {
    return collections.map((col) =>
      col.id === DEFAULT_COLLECTION_ID
        ? { ...col, wordIds: [], updatedAt: Date.now() }
        : col
    );
  }
  const filtered = collections.filter((col) => col.id !== collectionId);
  return filtered.length > 0 ? filtered : [createDefaultCollection()];
}

/** Toggles a word inside a specific collection. */
export function toggleWordInCollection(
  collections: WordCollection[],
  collectionId: string,
  wordId: string
): WordCollection[] {
  return collections.map((col) => {
    if (col.id !== collectionId) return col;
    const exists = col.wordIds.includes(wordId);
    const nextIds = exists
      ? col.wordIds.filter((id) => id !== wordId)
      : [...col.wordIds, wordId];
    return {
      ...col,
      wordIds: nextIds,
      updatedAt: Date.now(),
    };
  });
}

/** Resolves a collection's `wordIds` into full `VocabWord` objects. */
export function getCollectionWords(
  collections: WordCollection[],
  collectionId: string
): VocabWord[] {
  const col = collections.find((c) => c.id === collectionId);
  if (!col) return [];
  const resolved: VocabWord[] = [];
  for (const id of col.wordIds) {
    const word = wordLookupMap.get(id) ?? wordLookupMap.get(id.toLowerCase());
    if (word) resolved.push(word);
  }
  return resolved;
}

/**
 * Game-ready word source resolver:
 * Allows any future game mode to pass a `GameWordSource` (a specific user collection,
 * all collected words, or a Grade/Category slice such as `grade3Vocab`) and get
 * a clean deduplicated list of `VocabWord` items.
 */
export function getWordsForGameSource(
  source: GameWordSource,
  collections: WordCollection[]
): VocabWord[] {
  if (source.type === "collection") {
    return getCollectionWords(collections, source.collectionId);
  }

  if (source.type === "all-collections") {
    const ids = getAllCollectedWordIds(collections);
    return [...vocabularyData, ...SUPPORT_WORDS].filter((w) => ids.has(w.id));
  }

  if (source.type === "lesson") {
    return vocabularyData.filter(
      (w) =>
        w.grade === source.grade &&
        w.textbookTags?.some(
          (t) =>
            t.publisherId === source.publisherId &&
            (source.lesson === "all" || t.lesson === source.lesson)
        )
    );
  }

  if (source.type === "category") {
    const basePool =
      source.grade === 3
        ? GRADE3_WORDS
        : source.grade === "all"
          ? vocabularyData
          : vocabularyData.filter((w) => w.grade === source.grade);

    if (!source.category || source.category === "All") {
      return basePool;
    }
    return basePool.filter((w) => (w.category || w.theme) === source.category);
  }

  return GRADE3_WORDS;
}

