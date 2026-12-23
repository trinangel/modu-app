export const REVIEW_WORDS_STORAGE_KEY = "modu-review-words-v1";
export const REVIEW_WORDS_EVENT = "modu-review-words-updated";
const MAX_REVIEW_WORDS = 200;

export function loadReviewWordIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(REVIEW_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(parsed.filter((x): x is string => typeof x === "string" && x.trim().length > 0))
    ).slice(0, MAX_REVIEW_WORDS);
  } catch {
    return [];
  }
}

export function saveReviewWordIds(ids: string[], emit = true): void {
  if (typeof window === "undefined") return;
  try {
    const cleaned = Array.from(
      new Set(ids.filter((x): x is string => typeof x === "string" && x.trim().length > 0))
    ).slice(0, MAX_REVIEW_WORDS);
    window.localStorage.setItem(REVIEW_WORDS_STORAGE_KEY, JSON.stringify(cleaned));
    if (emit) {
      window.dispatchEvent(new Event(REVIEW_WORDS_EVENT));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function addReviewWordId(wordId: string): string[] {
  const id = wordId.trim();
  if (!id) return loadReviewWordIds();
  const existing = loadReviewWordIds();
  const next = [id, ...existing.filter((x) => x !== id)].slice(0, MAX_REVIEW_WORDS);
  saveReviewWordIds(next, true);
  return next;
}

export function removeReviewWordId(wordId: string): string[] {
  const id = wordId.trim();
  const existing = loadReviewWordIds();
  if (!existing.includes(id)) return existing;
  const next = existing.filter((x) => x !== id);
  saveReviewWordIds(next, true);
  return next;
}

export function clearReviewWordIds(): string[] {
  saveReviewWordIds([], true);
  return [];
}

export function mergeReviewWordIds(
  localIds: string[],
  remoteIds: string[]
): string[] {
  const safeLocal = Array.isArray(localIds) ? localIds : [];
  const safeRemote = Array.isArray(remoteIds) ? remoteIds : [];
  return Array.from(
    new Set(
      [...safeLocal, ...safeRemote].filter(
        (x): x is string => typeof x === "string" && x.trim().length > 0
      )
    )
  ).slice(0, MAX_REVIEW_WORDS);
}
