export type Grade = 3 | 4 | 5 | 6;
export type ModuleId = "phonics" | "vocabulary" | "sentences";
export type ViewId = "dashboard" | "vocabulary" | "myset" | "phonics" | "sentences" | "game";
export type VoiceGender = "female" | "male";

// ── Shared vocabulary word shape (used by vocab-database.ts & data.ts)
export interface VocabWord {
  id: string;
  word: string;
  english: string;
  meaning: string;
  korean: string;
  phonics: string;
  grade: Grade;
  category: string;
  theme: string;
  iconKey: string;
  emoji: string;
  exampleSentence: string;
  exampleKorean: string;
}

// ── Custom Word Collections (단어장 / 나만의 단어장)
export interface WordCollection {
  id: string;
  name: string;
  emoji: string;
  wordIds: string[];
  createdAt: number;
  updatedAt: number;
  isDefault?: boolean;
}

// ── Game-ready Word Source descriptor (for future game modes)
export type GameWordSource =
  | { type: "collection"; collectionId: string }
  | { type: "category"; grade: Grade | "all"; category?: string }
  | { type: "all-collections" };

