import { Grade } from "./types";

export type ScoreGameMode = "snake" | "quiz" | "maze" | "pairs" | "soundpop";

export interface ScoreRecord {
  id: string;
  gameMode: ScoreGameMode;
  score: number;
  bestStreak: number;
  wordsCount: number;
  grade: Grade;
  dateIso: string;
}

const STORAGE_KEY = "modu-scoreboard-v1";
const MAX_STORED_RECORDS = 60;

export function loadScoreboard(): ScoreRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function saveScoreboard(records: ScoreRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_STORED_RECORDS))
    );
    window.dispatchEvent(new Event("modu-scoreboard-updated"));
  } catch {}
}

export function getBestScoreForMode(
  records: ScoreRecord[],
  mode: ScoreGameMode
): number {
  let max = 0;
  for (const r of records) {
    if (r.gameMode === mode && r.score > max) {
      max = r.score;
    }
  }
  return max;
}

export function getTopScoresForMode(
  records: ScoreRecord[],
  mode: ScoreGameMode,
  limit = 5
): ScoreRecord[] {
  return records
    .filter((r) => r.gameMode === mode)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.bestStreak !== a.bestStreak) return b.bestStreak - a.bestStreak;
      return b.dateIso.localeCompare(a.dateIso);
    })
    .slice(0, limit);
}

export function recordGameScore(
  entry: Omit<ScoreRecord, "id" | "dateIso">
): {
  records: ScoreRecord[];
  newRecord: ScoreRecord;
  isNewHighScore: boolean;
  bestForMode: number;
} {
  const existing = loadScoreboard();
  const prevBest = getBestScoreForMode(existing, entry.gameMode);
  const newRecord: ScoreRecord = {
    ...entry,
    id: `score-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateIso: new Date().toISOString(),
  };

  // Only persist non-zero scores so empty starts don't clutter the leaderboard
  const next =
    entry.score > 0 || entry.wordsCount > 0
      ? [newRecord, ...existing].slice(0, MAX_STORED_RECORDS)
      : existing;

  if (entry.score > 0 || entry.wordsCount > 0) {
    saveScoreboard(next);
  }

  const bestForMode = Math.max(prevBest, entry.score);
  const isNewHighScore = entry.score > 0 && entry.score > prevBest;

  return {
    records: next,
    newRecord,
    isNewHighScore,
    bestForMode,
  };
}

export function clearScoreboardForMode(mode?: ScoreGameMode): ScoreRecord[] {
  const existing = loadScoreboard();
  const next = mode ? existing.filter((r) => r.gameMode !== mode) : [];
  saveScoreboard(next);
  return next;
}

export function formatScoreDate(dateIso: string): string {
  try {
    const d = new Date(dateIso);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = String(d.getHours()).padStart(2, "0");
    const mins = String(d.getMinutes()).padStart(2, "0");
    return `${month}/${day} ${hours}:${mins}`;
  } catch {
    return "";
  }
}

