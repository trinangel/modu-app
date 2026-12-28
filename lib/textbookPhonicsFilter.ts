/**
 * Filters, supplements, and highlights words for each Textbook Phonics lesson card
 * across Grades 3–6 so every card shows ONLY words that genuinely demonstrate its
 * target phonics pattern, with the target letters highlighted.
 */

export interface HighlightedPhonicsWordItem {
  word: string;
  isSupplement: boolean;
  highlights: [number, number][];
}

// Curated fallback/supplement words (preferring MODU vocabulary words with existing audio)
const SUPPLEMENTS: Record<string, string[]> = {
  all: ["ball", "call", "fall", "small", "tall"],
  ar: ["car", "park", "art", "star", "card"],
  ay: ["day", "play", "say", "stay", "today"],
  bl: ["blue", "black", "block", "blow"],
  br: ["bread", "brother", "brown", "brush"],
  ch: ["chair", "chicken", "cheese", "catch"],
  ck: ["backpack", "sock", "clock", "duck", "kick"],
  dr: ["draw", "dress", "drink", "drum", "drone"],
  ea: ["read", "teacher", "peach", "beach", "eat"],
  ee: ["green", "meet", "see", "sleep", "tree"],
  er: ["brother", "sister", "teacher", "farmer", "river"],
  fl: ["floor", "flower", "fly", "flag"],
  fr: ["from", "friend", "Friday", "fruit", "frog"],
  ght: ["light", "night", "right", "eight", "bright"],
  gr: ["green", "grape", "great", "grandma", "gray"],
  "i-e": ["bike", "kite", "time", "five", "nice"],
  "a-e": ["cake", "make", "name", "lake", "game"],
  "i /aɪ/": ["bike", "kite", "time", "five", "nine"],
  "a /eɪ/": ["cake", "make", "name", "late", "game"],
  ing: ["sing", "king", "ring", "reading", "cooking"],
  ng: ["sing", "song", "long", "king", "morning"],
  nk: ["bank", "pink", "drink", "think"],
  ong: ["long", "song", "strong", "wrong"],
  oo: ["book", "look", "cook", "good", "cookie"],
  ou: ["house", "mouse", "cloud", "mouth", "out"],
  ow: ["snow", "yellow", "window", "slow", "bowl"],
  ph: ["phone", "photo", "elephant", "alphabet"],
  pl: ["play", "please", "plant", "plan"],
  sh: ["ship", "fish", "brush", "shoe", "wash"],
  sk: ["skate", "ski", "sky", "skirt", "desk"],
  sp: ["spoon", "sport", "spell", "spring", "space"],
  st: ["stand", "star", "story", "study", "fast"],
  "th /θ/": ["thank", "think", "three", "thirty", "math"],
  "th /ð/": ["this", "that", "they", "mother", "father"],
  tr: ["train", "tree", "trip", "try"],
  wh: ["what", "when", "where", "white", "who"],
  cl: ["class", "clean", "clock", "close", "cloudy"],
  gl: ["glove", "glasses", "glue", "glad"],
  // Short vowels & single letters
  "a /æ/": ["apple", "bag", "cat", "hat", "happy"],
  "e /ɛ/": ["bed", "pen", "red", "desk", "ten"],
  "e /e/": ["bed", "pen", "red", "desk", "ten"],
  "i /ɪ/": ["big", "pig", "sit", "swim", "milk"],
  "o /ɑ/": ["dog", "hot", "box", "mom", "doctor"],
  "o /ɑː/": ["dog", "hot", "box", "mom", "doctor"],
  "u /ʌ/": ["bus", "cup", "sun", "run", "hungry"],
  "t /t/": ["ten", "tiger", "table", "today"],
  "k /k/": ["key", "king", "kite", "kick"],
  "r /r/": ["rabbit", "red", "read", "river"],
  "d /d/": ["dog", "desk", "day", "dance"],
  "p /p/": ["pen", "pig", "pizza", "park"],
  "y /i/": ["happy", "sunny", "cloudy", "hungry", "baby"],
  // Rimes
  "-ad": ["dad", "sad", "bad", "glad"],
  "-at": ["cat", "hat", "bat", "mat"],
  "-ig": ["big", "pig", "dig", "wig"],
  "-en": ["pen", "hen", "ten", "men"],
  "-ed": ["bed", "red", "fed"],
  "-un": ["sun", "run", "fun", "bun"],
  "-ox": ["box", "fox"],
  "-ot": ["hot", "pot", "not", "dot"],
  "-ake": ["cake", "make", "lake", "bake"],
  "-ame": ["name", "game", "same"],
  "-ine": ["nine", "fine", "line", "mine"],
  "-ike": ["bike", "like", "hike"],
  "-ook": ["book", "cook", "look"],
  "-old": ["old", "cold", "hold", "gold"],
  "-day": ["day", "today", "Monday", "Friday"],
  "-ist": ["artist", "pianist", "scientist"],
  "-ue": ["blue", "glue", "true"],
  "-oo": ["zoo", "cool", "moon", "school"],
};

// Known false-positive exclusions for tricky English spellings
const EXCLUDE_BY_KEY: Record<string, Set<string>> = {
  "i-e": new Set(["give", "live", "active", "office", "picture", "movie", "notice", "practice", "tennis", "inside"]),
  "a-e": new Set(["are", "have", "make?"]),
  "a /eɪ/": new Set(["apple", "bag", "cat", "happy", "dad", "bad", "sad", "angry", "can", "cap", "hat", "map", "that", "has", "have", "and", "at", "draw", "clean", "read", "water", "what", "want", "watch", "walk", "all", "ball", "tall", "small", "class", "ask", "fast", "after", "card", "park", "art", "are", "warm"]),
  "i /aɪ/": new Set(["it", "is", "in", "big", "pig", "sit", "swim", "milk", "pink", "fish", "ship", "dish", "sister", "this", "with", "chicken", "kitchen", "picture", "dinner", "drink", "sing", "king", "ring", "listen", "window", "winter", "windy", "give", "live"]),
  ow: new Set(["cow", "how", "now", "wow", "brown", "down", "town", "flower", "shower", "towel", "owl", "crown"]),
  "y /i/": new Set(["my", "by", "fly", "sky", "try", "cry", "buy", "eye", "yes", "you", "your", "yellow", "year", "yesterday", "play", "day", "say", "may", "stay", "today", "boy", "toy", "gray"]),
  "th /θ/": new Set(["the", "this", "that", "these", "those", "they", "them", "their", "there", "brother", "mother", "father", "weather", "together", "other", "with"]),
  "th /ð/": new Set(["thank", "thanks", "think", "thin", "thick", "three", "third", "thirteen", "thirty", "thirsty", "thursday", "math", "bath", "mouth", "tooth", "teeth", "birthday", "earth", "south", "north"]),
  oo: new Set(["food", "moon", "noon", "zoo", "cool", "pool", "school", "room", "broom", "spoon", "too", "afternoon", "bathroom", "bedroom", "classroom", "noodles", "balloon", "boot", "tooth"]),
  ou: new Set(["you", "your", "soup", "group", "young", "country", "cousin", "famous", "delicious", "touch", "could", "would", "should", "four", "fourteen", "forty", "tour", "course", "double", "trouble"]),
  ea: new Set(["bread", "head", "heavy", "ready", "breakfast", "weather", "sweater", "healthy", "leather", "great", "break", "bear", "wear", "pear", "early", "earth", "learn", "heard", "search", "dear", "near", "year", "ear", "hear", "clear", "real", "really", "idea", "ocean", "theater"]),
  er: new Set(["where", "there", "here", "were", "berry", "very"]),
  ar: new Set(["warm", "wear", "bear", "year", "ear", "near", "dear", "clear", "library", "dollar", "sugar", "parent", "share", "care", "scare", "square", "prepare", "area"]),
  "e /ɛ/": new Set(["me", "we", "he", "she", "be", "tree", "see", "sleep", "meet", "green", "street", "three", "sweet", "read", "eat", "teacher", "meat", "make", "cake", "name", "like", "bike", "time", "house", "home", "come", "some", "have", "give", "live", "are", "the", "one", "shoe", "blue", "glue"]),
  "e /e/": new Set(["me", "we", "he", "she", "be", "tree", "see", "sleep", "meet", "green", "street", "three", "sweet", "read", "eat", "teacher", "meat", "make", "cake", "name", "like", "bike", "time", "house", "home", "come", "some", "have", "give", "live", "are", "the", "one", "shoe", "blue", "glue"]),
  "a /æ/": new Set(["cake", "make", "name", "game", "lake", "bake", "late", "date", "gate", "skate", "take", "wake", "rain", "train", "paint", "play", "day", "say", "may", "stay", "today", "car", "park", "art", "star", "card", "are", "all", "ball", "call", "fall", "small", "tall", "walk", "talk", "water", "want", "wash", "watch", "warm", "what", "saw", "draw"]),
  "o /ɑ/": new Set(["go", "no", "so", "old", "cold", "hold", "home", "hope", "rope", "note", "nose", "close", "open", "over", "coat", "boat", "road", "snow", "show", "slow", "know", "yellow", "window", "to", "do", "who", "two", "into", "one", "love", "come", "some", "done", "son", "money", "monkey", "honey", "color", "brother", "mother", "other", "cook", "book", "look", "good", "food", "cool", "pool", "school", "room", "moon", "zoo", "for", "more", "short", "sport", "morning", "store", "story", "before", "orange"]),
  "o /ɑː/": new Set(["go", "no", "so", "old", "cold", "hold", "home", "hope", "rope", "note", "nose", "close", "open", "over", "coat", "boat", "road", "snow", "show", "slow", "know", "yellow", "window", "to", "do", "who", "two", "into", "one", "love", "come", "some", "done", "son", "money", "monkey", "honey", "color", "brother", "mother", "other", "cook", "book", "look", "good", "food", "cool", "pool", "school", "room", "moon", "zoo", "for", "more", "short", "sport", "morning", "store", "story", "before", "orange"]),
  "u /ʌ/": new Set(["you", "your", "use", "cute", "music", "june", "july", "blue", "glue", "true", "fruit", "juice", "rule", "ruler", "put", "push", "pull", "full", "hurry", "turn", "nurse", "hurt", "purple", "burger", "turtle", "curve", "Thursday", "Saturday", "four", "our", "out", "house", "mouse", "cloud", "soup", "buy", "build", "guitar", "guard", "guest"]),
};

interface ParsedToken {
  key: string;
  mode: "literal" | "magic-e" | "letter-pair";
  pattern: string;
}

function normalizeToken(raw: string): ParsedToken | null {
  const cleaned = raw
    .trim()
    .replace(/\/[^/]*\//g, "")
    .replace(/\(.*?\)/g, "")
    .trim();
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();

  // Magic-e pattern e.g. "i-e", "a-e"
  const magicMatch = lower.match(/^([aeiou])-e$/);
  if (magicMatch) {
    return { key: lower, mode: "magic-e", pattern: magicMatch[1] };
  }

  // Upper+lower single letter review e.g. "Aa", "Ii", "Ee"
  if (/^[A-Z][a-z]$/.test(cleaned) && cleaned[0].toLowerCase() === cleaned[1]) {
    return { key: cleaned[1], mode: "letter-pair", pattern: cleaned[1] };
  }

  // Leading hyphen rime e.g. "-ad", "-ake", "-ook"
  const rime = lower.replace(/^-/, "");
  if (!rime) return null;

  // Special case: plain "a /eɪ/" and "i /aɪ/" mean magic-e vowel words
  if (/^a\s*\/eɪ\//i.test(raw)) return { key: "a /eɪ/", mode: "magic-e", pattern: "a" };
  if (/^i\s*\/aɪ\//i.test(raw)) return { key: "i /aɪ/", mode: "magic-e", pattern: "i" };

  // Keep raw key for voiced/voiceless distinction
  if (/th\s*\/θ\//i.test(raw)) return { key: "th /θ/", mode: "literal", pattern: "th" };
  if (/th\s*\/ð\//i.test(raw)) return { key: "th /ð/", mode: "literal", pattern: "th" };
  if (/^a\s*\/æ\//i.test(raw)) return { key: "a /æ/", mode: "literal", pattern: "a" };
  if (/^e\s*\/[ɛe]\//i.test(raw)) return { key: "e /ɛ/", mode: "literal", pattern: "e" };
  if (/^i\s*\/ɪ\//i.test(raw)) return { key: "i /ɪ/", mode: "literal", pattern: "i" };
  if (/^o\s*\/ɑː?\//i.test(raw)) return { key: "o /ɑ/", mode: "literal", pattern: "o" };
  if (/^u\s*\/ʌ\//i.test(raw)) return { key: "u /ʌ/", mode: "literal", pattern: "u" };
  if (/^y\s*\/i\//i.test(raw)) return { key: "y /i/", mode: "literal", pattern: "y" };
  if (/^t\s*\/t\//i.test(raw)) return { key: "t /t/", mode: "literal", pattern: "t" };
  if (/^k\s*\/k\//i.test(raw)) return { key: "k /k/", mode: "literal", pattern: "k" };
  if (/^r\s*\/r\//i.test(raw)) return { key: "r /r/", mode: "literal", pattern: "r" };
  if (/^d\s*\/d\//i.test(raw)) return { key: "d /d/", mode: "literal", pattern: "d" };
  if (/^p\s*\/p\//i.test(raw)) return { key: "p /p/", mode: "literal", pattern: "p" };

  return {
    key: lower.startsWith("-") ? lower : rime,
    mode: "literal",
    pattern: rime,
  };
}

function parsePhonicsTag(phonicsTag: string): {
  tokens: ParsedToken[];
  explicitWords: string[];
} {
  // Extract optional parenthetical word list e.g. "(day, may, play, say, stay, today)"
  const explicitWords: string[] = [];
  const parenMatch = phonicsTag.match(/\(([^)]+)\)/);
  if (parenMatch) {
    for (const part of parenMatch[1].split(",")) {
      const w = part.trim();
      if (w) explicitWords.push(w);
    }
  }

  // Strip "Review " prefix and parenthetical examples
  const body = phonicsTag
    .replace(/^Review\s+/i, "")
    .replace(/\([^)]*\)/g, "")
    .trim();

  // Split multi-pattern tags: "sh and ch", "Aa and Ii", "th /θ/ and th /ð/", "ng / sh / ch", "a /æ/, o /ɑ/"
  const rawParts = body
    .split(/\s+and\s+|\s*,\s*|\s+\/\s+(?!\S*\/)/i)
    .map((p) => p.trim())
    .filter(Boolean);

  // Special handling for Sound World slash lists like "ng / sh / ch" (no IPA slashes)
  const partsToParse =
    !body.includes("/") || rawParts.length > 1
      ? rawParts
      : body.split(/\s+\/\s+/).length > 1 && !/\/[^/\s]+\//.test(body)
      ? body.split(/\s+\/\s+/)
      : rawParts;

  const tokens: ParsedToken[] = [];
  for (const part of partsToParse) {
    const tok = normalizeToken(part);
    if (tok) tokens.push(tok);
  }
  return { tokens, explicitWords };
}

function mergeRanges(ranges: [number, number][]): [number, number][] {
  if (ranges.length <= 1) return ranges;
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged: [number, number][] = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const last = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr[0] <= last[1]) {
      last[1] = Math.max(last[1], curr[1]);
    } else {
      merged.push([curr[0], curr[1]]);
    }
  }
  return merged;
}

function matchSingleToken(word: string, token: ParsedToken): [number, number][] {
  const lower = word.toLowerCase();
  const excluded = EXCLUDE_BY_KEY[token.key];
  if (excluded && excluded.has(lower)) return [];

  if (token.mode === "magic-e") {
    const v = token.pattern;
    const re = new RegExp(`(${v})([bcdfghjklmnpqrstvwxyz])(e)\\b`, "i");
    const m = lower.match(re);
    if (!m || m.index === undefined) return [];
    const start = m.index;
    return [
      [start, start + 1],
      [start + 2, start + 3],
    ];
  }

  // Ending rime check for "-xx"
  if (token.key.startsWith("-")) {
    const re = new RegExp(`${token.pattern}(?:s|ed|ing)?\\b`, "i");
    const m = lower.match(re);
    if (!m || m.index === undefined) return [];
    // Ensure rime actually appears at end of a word token
    const endIdx = m.index + token.pattern.length;
    if (endIdx === lower.length || !/[a-z]/i.test(lower[endIdx]) || lower.slice(endIdx) === "s") {
      return [[m.index, endIdx]];
    }
    return [];
  }

  // Trailing "-y" for y /i/
  if (token.key === "y /i/") {
    if (lower.length >= 3 && lower.endsWith("y") && !/[aeiou]y$/.test(lower)) {
      return [[lower.length - 1, lower.length]];
    }
    return [];
  }

  // Short vowel / single-letter checks
  if (token.pattern.length === 1) {
    // Reject obvious multi-vowel digraphs when testing a single short vowel
    if (/[aeiou]/.test(token.pattern)) {
      const idx = lower.search(new RegExp(token.pattern));
      if (idx === -1) return [];
      const prev = idx > 0 ? lower[idx - 1] : "";
      const next = idx + 1 < lower.length ? lower[idx + 1] : "";
      if (token.key === "a /æ/" && (next === "r" || next === "w" || next === "y" || next === "i" || prev === "e")) return [];
      if (token.key === "e /ɛ/" && (next === "e" || next === "a" || next === "r" || next === "w" || idx === lower.length - 1)) return [];
      if (token.key === "i /ɪ/" && (next === "r" || next === "e" || (next && idx + 2 < lower.length && lower[idx + 2] === "e"))) return [];
      if (token.key === "o /ɑ/" && (next === "o" || next === "u" || next === "w" || next === "a" || next === "r")) return [];
      if (token.key === "u /ʌ/" && (next === "r" || next === "e" || next === "i" || prev === "o" || prev === "a")) return [];
      return [[idx, idx + 1]];
    }
    const idx = lower.indexOf(token.pattern);
    if (idx === -1) return [];
    // Single consonant sound: avoid silent or digraph-changed matches (e.g. ph, th, sh, ch, ck, kn)
    if (token.pattern === "k" && lower.slice(idx, idx + 2) === "kn") return [];
    if (token.pattern === "t" && (lower.slice(idx, idx + 2) === "th" || lower.slice(idx - 1, idx + 1) === "st" && lower.endsWith("sten"))) return [];
    if (token.pattern === "p" && lower.slice(idx, idx + 2) === "ph") return [];
    return [[idx, idx + 1]];
  }

  // Multi-letter pattern (digraph, blend, vowel team, etc.)
  const pat = token.pattern;
  const ranges: [number, number][] = [];

  // For onset-like blends, prefer word-start or syllable-start; allow anywhere for "er/ng/nk/ck/sh/ch/th/oo/ou/ow/ea/ee/ay/all/ght/ing/ong/ar/st/sp/sk/pl/pr/tr/fr/gr/dr/br/bl/cl/fl/gl/ph/wh"
  const idx = lower.indexOf(pat);
  if (idx === -1) return [];

  // Avoid matching "th" / "ph" / "sh" / "ch" / "ow" wrongly inside weird clusters
  if (pat === "ow" && EXCLUDE_BY_KEY.ow.has(lower)) return [];
  if (pat === "ar" && EXCLUDE_BY_KEY.ar.has(lower)) return [];
  if (pat === "er" && EXCLUDE_BY_KEY.er.has(lower)) return [];
  if (pat === "ing" && lower.length <= 3) return [];
  if (pat === "all" && (lower === "wallet" || lower === "really" || lower === "valley")) return [];

  let searchFrom = 0;
  while (searchFrom < lower.length) {
    const pos = lower.indexOf(pat, searchFrom);
    if (pos === -1) break;
    ranges.push([pos, pos + pat.length]);
    searchFrom = pos + pat.length;
  }
  return ranges;
}

/**
 * Returns sorted, non-overlapping [start, end) character ranges in `word`
 * matching the given textbook `phonicsTag`.
 */
export function findPhonicsHighlightRanges(
  word: string,
  phonicsTag?: string
): [number, number][] {
  if (!phonicsTag || !word) return [];
  const { tokens } = parsePhonicsTag(phonicsTag);
  const allRanges: [number, number][] = [];
  for (const tok of tokens) {
    const matched = matchSingleToken(word, tok);
    if (matched.length > 0) {
      allRanges.push(...matched);
    }
  }
  return mergeRanges(allRanges);
}

/**
 * Filters a textbook lesson's `keyWords` so ONLY words matching its `phonicsTag`
 * remain, and supplements with curated grade-appropriate drill words whenever fewer
 * than 3 matching words exist.
 */
export function getPhonicsLessonWords(
  keyWords: string[],
  phonicsTag?: string
): HighlightedPhonicsWordItem[] {
  if (!phonicsTag) {
    return keyWords.slice(0, 14).map((w) => ({
      word: w,
      isSupplement: false,
      highlights: [],
    }));
  }

  const { tokens, explicitWords } = parsePhonicsTag(phonicsTag);
  const seen = new Set<string>();
  const out: HighlightedPhonicsWordItem[] = [];

  const pushIfValid = (word: string, isSupplement: boolean) => {
    const key = word.toLowerCase();
    if (seen.has(key)) return;
    const highlights = findPhonicsHighlightRanges(word, phonicsTag);
    if (highlights.length === 0) return;
    seen.add(key);
    out.push({ word, isSupplement, highlights });
  };

  // 1. Keep explicit parenthetical words from the curriculum tag first
  for (const w of explicitWords) {
    pushIfValid(w, false);
  }

  // 2. Keep lesson keyWords that genuinely match the phonics target
  for (const w of keyWords) {
    pushIfValid(w, false);
  }

  // 3. If fewer than 3 matches exist, supplement up to 4 words
  if (out.length < 3) {
    for (const tok of tokens) {
      const bank = SUPPLEMENTS[tok.key] ?? SUPPLEMENTS[tok.pattern] ?? [];
      for (const sw of bank) {
        if (out.length >= 4) break;
        pushIfValid(sw, true);
      }
      if (out.length >= 4) break;
    }
  }

  return out;
}
