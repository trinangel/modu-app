/**
 * MODU — Classroom-safe student account types, allowlists, and merge helpers.
 * Client- and server-safe (no Node-only imports).
 */
import type { Grade, PublisherId, WordCollection } from "@/lib/types";
import type { ScoreRecord } from "@/lib/scoreboard";
import { DEFAULT_COLLECTION_ID, createDefaultCollection } from "@/lib/collections";

// ── Strictly 12-Icon Classroom-Safe Emoji Allowlist ──────────────────────────
export const PASSCODE_LENGTH = 4;

export interface PasscodeEmojiItem {
  id: PasscodeEmojiId;
  emoji: string;
  labelKo: string;
}

export type PasscodeEmojiId =
  | "dog"
  | "cat"
  | "rabbit"
  | "bear"
  | "panda"
  | "fox"
  | "frog"
  | "lion"
  | "star"
  | "music"
  | "book"
  | "palette";

export const PASSCODE_EMOJIS: PasscodeEmojiItem[] = [
  { id: "dog", emoji: "🐶", labelKo: "강아지" },
  { id: "cat", emoji: "🐱", labelKo: "고양이" },
  { id: "rabbit", emoji: "🐰", labelKo: "토끼" },
  { id: "bear", emoji: "🐻", labelKo: "곰" },
  { id: "panda", emoji: "🐼", labelKo: "판다" },
  { id: "fox", emoji: "🦊", labelKo: "여우" },
  { id: "frog", emoji: "🐸", labelKo: "개구리" },
  { id: "lion", emoji: "🦁", labelKo: "사자" },
  { id: "star", emoji: "⭐", labelKo: "별" },
  { id: "music", emoji: "🎵", labelKo: "음악" },
  { id: "book", emoji: "📚", labelKo: "책" },
  { id: "palette", emoji: "🎨", labelKo: "팔레트" },
];

export const PASSCODE_EMOJI_MAP: Record<PasscodeEmojiId, PasscodeEmojiItem> =
  Object.fromEntries(PASSCODE_EMOJIS.map((item) => [item.id, item])) as Record<
    PasscodeEmojiId,
    PasscodeEmojiItem
  >;

const VALID_EMOJI_IDS = new Set<string>(PASSCODE_EMOJIS.map((item) => item.id));

/**
 * Validates that `raw` contains EXACTLY 4 allowlisted emoji string IDs.
 * Returns the canonical dash-joined string (e.g. `"dog-star-book-cat"`) or `null`.
 */
export function validatePasscodeIds(raw: unknown): string | null {
  if (!Array.isArray(raw) || raw.length !== PASSCODE_LENGTH) return null;
  const ids: string[] = [];
  for (const item of raw) {
    if (typeof item !== "string") return null;
    const id = item.trim().toLowerCase();
    if (!VALID_EMOJI_IDS.has(id)) return null;
    ids.push(id);
  }
  return ids.join("-");
}

// ── Generated Nicknames Only (Grade 3–4 Friendly Adjective + Animal + Safe 2-Digit Number) ──
export interface NicknameWordItem {
  en: string;
  ko: string;
}

export const NICKNAME_ADJECTIVE_ITEMS: readonly NicknameWordItem[] = [
  { en: "Happy", ko: "행복한" },
  { en: "Sunny", ko: "맑은" },
  { en: "Cute", ko: "귀여운" },
  { en: "Cool", ko: "멋진" },
  { en: "Fast", ko: "빠른" },
  { en: "Big", ko: "큰" },
  { en: "Little", ko: "작은" },
  { en: "Red", ko: "빨간" },
  { en: "Blue", ko: "파란" },
  { en: "Pink", ko: "분홍" },
  { en: "Green", ko: "초록" },
  { en: "Sweet", ko: "달콤한" },
] as const;

export const NICKNAME_ANIMAL_ITEMS: readonly NicknameWordItem[] = [
  { en: "Cat", ko: "고양이" },
  { en: "Dog", ko: "강아지" },
  { en: "Bear", ko: "곰" },
  { en: "Panda", ko: "판다" },
  { en: "Fox", ko: "여우" },
  { en: "Frog", ko: "개구리" },
  { en: "Lion", ko: "사자" },
  { en: "Duck", ko: "오리" },
  { en: "Rabbit", ko: "토끼" },
  { en: "Tiger", ko: "호랑이" },
] as const;

export const NICKNAME_ADJECTIVES = NICKNAME_ADJECTIVE_ITEMS.map((item) => item.en);
export const NICKNAME_ANIMALS = NICKNAME_ANIMAL_ITEMS.map((item) => item.en);

const ADJECTIVE_KO_MAP = new Map<string, string>(
  NICKNAME_ADJECTIVE_ITEMS.map((item) => [item.en.toLowerCase(), item.ko])
);
const ANIMAL_KO_MAP = new Map<string, string>(
  NICKNAME_ANIMAL_ITEMS.map((item) => [item.en.toLowerCase(), item.ko])
);

export const BLOCKED_NUMBERS = new Set<number>([13, 66, 69, 74]);

function buildSafeNicknameNumbers(): string[] {
  const nums: string[] = ["01", "02", "03", "05", "06", "07", "08", "09"];
  for (let n = 10; n <= 99; n++) {
    if (n % 10 === 8) continue; // block 18, 28, 38, 48, 58, 68, 78, 88, 98
    if (String(n).includes("4")) continue; // Korean tetraphobia (사)
    if (BLOCKED_NUMBERS.has(n)) continue; // block 13, 66, 69, 74
    nums.push(String(n));
  }
  return nums;
}

export const SAFE_NICKNAME_NUMBERS: string[] = buildSafeNicknameNumbers();
const SAFE_NUMBER_SET = new Set<string>(SAFE_NICKNAME_NUMBERS);

const ADJECTIVE_BY_LOWER = new Map<string, string>(
  NICKNAME_ADJECTIVES.map((adj) => [adj.toLowerCase(), adj])
);
const ANIMAL_BY_LOWER = new Map<string, string>(
  NICKNAME_ANIMALS.map((animal) => [animal.toLowerCase(), animal])
);

const NICKNAME_PATTERN = new RegExp(
  `^(${NICKNAME_ADJECTIVES.join("|")})(${NICKNAME_ANIMALS.join("|")})(\\d{2})$`,
  "i"
);

export function isSafeNicknameNumber(numStr: string): boolean {
  return SAFE_NUMBER_SET.has(numStr.trim());
}

export interface ParsedNickname {
  adjective: string;
  animal: string;
  number: string;
  canonical: string;
  lower: string;
}

export function parseGeneratedNickname(raw: string): ParsedNickname | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim();
  const match = NICKNAME_PATTERN.exec(cleaned);
  if (!match) return null;
  const adj = ADJECTIVE_BY_LOWER.get(match[1].toLowerCase());
  const animal = ANIMAL_BY_LOWER.get(match[2].toLowerCase());
  const num = match[3];
  if (!adj || !animal || !isSafeNicknameNumber(num)) return null;
  const canonical = `${adj}${animal}${num}`;
  return {
    adjective: adj,
    animal,
    number: num,
    canonical,
    lower: canonical.toLowerCase(),
  };
}

export function validateGeneratedNickname(
  raw: unknown
): { canonical: string; lower: string } | null {
  if (typeof raw !== "string") return null;
  const parsed = parseGeneratedNickname(raw);
  if (!parsed) return null;
  return { canonical: parsed.canonical, lower: parsed.lower };
}

export function formatDisplayNickname(nicknameLower: string): string {
  return parseGeneratedNickname(nicknameLower)?.canonical ?? nicknameLower;
}

export function formatNicknameKorean(raw: string): string | null {
  const parsed = parseGeneratedNickname(raw);
  if (!parsed) return null;
  const adjKo = ADJECTIVE_KO_MAP.get(parsed.adjective.toLowerCase());
  const animalKo = ANIMAL_KO_MAP.get(parsed.animal.toLowerCase());
  if (!adjKo || !animalKo) return null;
  return `${adjKo} ${animalKo} ${parsed.number}`;
}

export function generateSafeNickname(): string {
  const adj =
    NICKNAME_ADJECTIVES[Math.floor(Math.random() * NICKNAME_ADJECTIVES.length)];
  const animal =
    NICKNAME_ANIMALS[Math.floor(Math.random() * NICKNAME_ANIMALS.length)];
  const num =
    SAFE_NICKNAME_NUMBERS[
      Math.floor(Math.random() * SAFE_NICKNAME_NUMBERS.length)
    ];
  return `${adj}${animal}${num}`;
}

export const LAST_NICKNAME_STORAGE_KEY = "modu-last-nickname";

export const VALID_PUBLISHER_IDS = new Set<string>([
  "all",
  "donga",
  "mirae",
  "cheonjae-ham",
  "cheonjae-lee",
  "cheonjae-kim",
  "iscream",
  "visang",
  "ybm-kim",
  "ybm-choi",
]);

export function sanitizeGrade(raw: unknown): Grade {
  const n = Number(raw);
  if (n === 3 || n === 4 || n === 5 || n === 6) return n;
  return 3;
}

export function sanitizePublisher(raw: unknown): PublisherId | "all" {
  if (typeof raw === "string" && VALID_PUBLISHER_IDS.has(raw)) {
    return raw as PublisherId | "all";
  }
  return "all";
}

// ── Profile Shapes & Merge Helpers ───────────────────────────────────────────
export interface StudentSavedWords {
  collections: WordCollection[];
}

export interface StudentProgress {
  scoreboard?: ScoreRecord[];
  reviewWordIds?: string[];
  soundEnabled?: boolean;
  lastSyncedAt?: string;
}

export interface StudentProfilePublic {
  id: string;
  nickname: string;
  displayNickname: string;
  grade: Grade;
  publisher: PublisherId | "all";
  saved_words: StudentSavedWords;
  progress: StudentProgress;
  created_at?: string;
  updated_at?: string;
}

export function mergeWordCollections(
  localCols: WordCollection[],
  remoteCols: WordCollection[]
): WordCollection[] {
  const safeLocal = Array.isArray(localCols) ? localCols : [];
  const safeRemote = Array.isArray(remoteCols) ? remoteCols : [];
  const byId = new Map<string, WordCollection>();
  const customIdByName = new Map<string, string>();

  const register = (col: WordCollection) => {
    if (!col || typeof col.id !== "string") return;
    const isDefault = col.id === DEFAULT_COLLECTION_ID || Boolean(col.isDefault);
    const idKey = isDefault ? DEFAULT_COLLECTION_ID : col.id;
    const incomingIds = Array.isArray(col.wordIds)
      ? col.wordIds.filter((x) => typeof x === "string")
      : [];

    if (!isDefault && byId.has(idKey) === false) {
      const nameKey = (col.name || "").trim().toLowerCase();
      const matchedId = nameKey ? customIdByName.get(nameKey) : undefined;
      if (matchedId && byId.has(matchedId)) {
        const prev = byId.get(matchedId)!;
        byId.set(matchedId, {
          ...prev,
          wordIds: Array.from(new Set([...prev.wordIds, ...incomingIds])),
          updatedAt: Math.max(prev.updatedAt || 0, col.updatedAt || 0),
        });
        return;
      }
    }

    const existing = byId.get(idKey);
    if (existing) {
      byId.set(idKey, {
        ...existing,
        name: existing.isDefault ? existing.name : col.name || existing.name,
        emoji: existing.isDefault ? existing.emoji : col.emoji || existing.emoji,
        wordIds: Array.from(new Set([...existing.wordIds, ...incomingIds])),
        createdAt: Math.min(existing.createdAt || Date.now(), col.createdAt || Date.now()),
        updatedAt: Math.max(existing.updatedAt || 0, col.updatedAt || 0),
        isDefault: existing.isDefault || isDefault,
      });
    } else {
      const nextCol: WordCollection = {
        id: idKey,
        name: isDefault ? "기본 단어장" : col.name || "단어장",
        emoji: isDefault ? "⭐" : col.emoji || "⭐",
        wordIds: Array.from(new Set(incomingIds)),
        createdAt: typeof col.createdAt === "number" ? col.createdAt : Date.now(),
        updatedAt: typeof col.updatedAt === "number" ? col.updatedAt : Date.now(),
        ...(isDefault ? { isDefault: true } : {}),
      };
      byId.set(idKey, nextCol);
      if (!isDefault && nextCol.name.trim()) {
        customIdByName.set(nextCol.name.trim().toLowerCase(), idKey);
      }
    }
  };

  for (const col of safeRemote) register(col);
  for (const col of safeLocal) register(col);

  if (!byId.has(DEFAULT_COLLECTION_ID)) {
    byId.set(DEFAULT_COLLECTION_ID, createDefaultCollection());
  }

  const defaultCol = byId.get(DEFAULT_COLLECTION_ID)!;
  const others = [...byId.values()].filter((c) => c.id !== DEFAULT_COLLECTION_ID);
  return [defaultCol, ...others];
}

export function mergeScoreboardRecords(
  localScores: ScoreRecord[],
  remoteScores: ScoreRecord[]
): ScoreRecord[] {
  const byId = new Map<string, ScoreRecord>();
  for (const r of [...(remoteScores ?? []), ...(localScores ?? [])]) {
    if (!r || typeof r.id !== "string") continue;
    if (!byId.has(r.id)) byId.set(r.id, r);
  }
  return [...byId.values()]
    .sort((a, b) => (b.dateIso || "").localeCompare(a.dateIso || ""))
    .slice(0, 60);
}
