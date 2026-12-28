import type { SpeakOptions } from "@/lib/tts";

export interface ParsedPhonemeBadge {
  id: string;
  displayLabel: string;
  spokenText: string;
  speakOptions: Partial<SpeakOptions>;
}

/**
 * Set of bare slugs that already exist as pre-generated single-voice ElevenLabs MP3s
 * under `public/audio/voice/chunks/<slug>.mp3`.
 */
const EXISTING_CHUNK_SLUGS = new Set<string>([
  "a", "able", "agree", "ai", "air", "ake", "appear", "ar", "at",
  "b", "ba", "bas", "bit", "bl", "book", "bot", "bow",
  "c", "care", "ch", "cl", "class", "color",
  "d", "dis", "doc",
  "e", "ee", "en", "end", "er",
  "fi", "flower", "ful",
  "g", "ger", "gr",
  "h", "happy", "help", "home", "hope",
  "ig", "ike", "ilk", "ip", "ite",
  "k", "ket", "kind", "kn",
  "lem", "less", "like", "lock",
  "m", "marine", "mu",
  "n", "na", "nic", "note",
  "oa", "ock", "og", "ome", "on", "oo", "ook", "op", "ow",
  "p", "pass", "phone", "pic", "play", "port",
  "r", "rab", "rain", "re", "ro", "room",
  "s", "scope", "sh", "sic", "sing", "sis", "st", "sta", "sub", "sun",
  "t", "teach", "tele", "ter", "ti", "tion", "title", "tor", "tr", "ture",
  "u", "ue", "ug", "un", "use",
  "vaca", "vision",
  "way", "week", "work", "wr", "write",
]);

/** Clean phonetic syllable pronunciations so Browser TTS speaks pure sounds, not letter names. */
const PHONETIC_FALLBACK: Record<string, string> = {
  // Single consonants
  b: "buh", c: "kuh", d: "duh", f: "fuh", g: "guh", h: "huh", j: "juh",
  k: "kuh", l: "luh", m: "muh", n: "nuh", p: "puh", q: "kwuh", r: "ruh",
  s: "sss", t: "tuh", v: "vuh", w: "wuh", x: "ks", y: "yuh", z: "zuh",
  // Short vowels
  a: "aah", e: "eh", i: "ih", o: "aah", u: "uh",
  // Digraphs & nasal endings
  sh: "shh", ch: "chuh", ph: "fuh", wh: "wuh", ck: "kuh",
  ng: "ing", ing: "ing", ong: "awng", nk: "ink", nt: "ent", nd: "end",
  kn: "nuh", wr: "ruh", ght: "tuh",
  // Blends
  bl: "bluh", br: "bruh", cl: "cluh", cr: "cruh", dr: "druh", fl: "fluh",
  fr: "fruh", gl: "gluh", gr: "gruh", pl: "pluh", pr: "pruh", sk: "skuh",
  sl: "sluh", sm: "smuh", sn: "snuh", sp: "spuh", st: "stuh", sw: "swuh",
  tr: "truh", tw: "twuh",
  // Vowel teams & r-controlled vowels
  ai: "ay", ay: "ay", ee: "ee", ea: "ee", oa: "oh", oo: "oo",
  ou: "oww", ow: "oh", ue: "oo",
  ar: "arr", er: "err", or: "orr",
  // Rimes & suffixes
  ad: "aad", at: "at", ed: "ehd", en: "en", ig: "ig", og: "og",
  ot: "aht", ox: "ahks", ug: "ug", un: "un",
  ake: "ayk", ame: "aym", ike: "ike", ine: "ine", ome: "ohm", ite: "ite",
  ook: "ook", old: "old", all: "all", day: "day", ist: "ist",
  tion: "shun", ture: "chur",
};

function normalizeGrapheme(raw: string): { bare: string; ipa: string } {
  const ipaMatch = raw.match(/\/([^/]+)\//);
  const ipa = ipaMatch ? ipaMatch[1].trim() : "";

  const stripped = raw
    .replace(/\/[^/]*\//g, "")
    .replace(/\([^)]*\)/g, "")
    .trim();

  // Same-letter uppercase+lowercase pairs (e.g. "Aa", "Ee", "Ii", "Oo", "Uu", "Yy")
  if (
    /^[A-Z][a-z]$/.test(stripped) &&
    stripped[0].toLowerCase() === stripped[1].toLowerCase()
  ) {
    return { bare: stripped[0].toLowerCase(), ipa };
  }

  // Strip leading/trailing hyphens and normalize magic-e underscore to hyphen
  const bare = stripped
    .toLowerCase()
    .replace(/^-+|-+$/g, "")
    .replace(/_/g, "-");

  return { bare, ipa };
}

/**
 * Resolves any target phonics grapheme (and optional IPA cue) to the best available
 * pre-generated ElevenLabs MP3 under `/audio/voice/` with a clean phonetic TTS fallback.
 */
export function resolvePhonemePlayback(
  rawGrapheme: string,
  rawIpa?: string
): { spokenText: string; speakOptions: Partial<SpeakOptions> } {
  const parsed = normalizeGrapheme(rawGrapheme);
  const bare = parsed.bare;
  const ipa = (rawIpa ?? parsed.ipa).replace(/^\/|\/$/g, "").trim();

  // Long vowel /eɪ/ (a-e, ay, ai, a /eɪ/) -> chunks/ai.mp3
  if (
    bare === "a-e" ||
    bare === "ay" ||
    bare === "ai" ||
    (bare === "a" && ipa === "eɪ")
  ) {
    return {
      spokenText: "ay",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "ai", rate: 0.72 },
    };
  }

  // Long vowel /aɪ/ (i-e, i /aɪ/) -> words/eye.mp3
  if (bare === "i-e" || (bare === "i" && ipa === "aɪ")) {
    return {
      spokenText: "eye",
      speakOptions: { rate: 0.76 },
    };
  }

  // Long vowel /oʊ/ (o-e, oa, ow /oʊ/, o /oʊ/) -> chunks/oa.mp3
  if (
    bare === "o-e" ||
    bare === "oa" ||
    (bare === "ow" && (!ipa || ipa === "oʊ")) ||
    (bare === "o" && ipa === "oʊ")
  ) {
    return {
      spokenText: "oh",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "oa", rate: 0.72 },
    };
  }

  // Long vowel /iː/ or final -y /i/ (ee, ea, y /i/) -> chunks/ee.mp3
  if (bare === "ee" || bare === "ea" || (bare === "y" && ipa === "i")) {
    return {
      spokenText: "ee",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "ee", rate: 0.72 },
    };
  }

  // Short oo /ʊ/ -> phonetic TTS so it does not play long /uː/ chunks/oo.mp3
  if (bare === "oo" && ipa === "ʊ") {
    return {
      spokenText: "uuh",
      speakOptions: { preferBrowserTts: true, rate: 0.72 },
    };
  }

  // Long vowel /uː/ (ue, u-e, oo) -> chunks/oo.mp3
  if (bare === "ue" || bare === "u-e" || bare === "oo") {
    return {
      spokenText: "oo",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "oo", rate: 0.72 },
    };
  }

  // Short vowels with pre-generated chunk audio
  if (bare === "a") {
    return {
      spokenText: "aah",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "a", rate: 0.72 },
    };
  }
  if (bare === "e") {
    return {
      spokenText: "eh",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "e", rate: 0.72 },
    };
  }
  if (bare === "u") {
    return {
      spokenText: "uh",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "u", rate: 0.72 },
    };
  }

  // Sound-equivalent pre-generated chunk / word MP3s
  if (bare === "ck") {
    return {
      spokenText: "kuh",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "k", rate: 0.72 },
    };
  }
  if (bare === "ght") {
    return {
      spokenText: "tuh",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "t", rate: 0.72 },
    };
  }
  if (bare === "all") {
    return { spokenText: "all", speakOptions: { rate: 0.76 } };
  }
  if (bare === "old") {
    return { spokenText: "old", speakOptions: { rate: 0.76 } };
  }
  if (bare === "day") {
    return { spokenText: "day", speakOptions: { rate: 0.76 } };
  }
  if (bare === "nk") {
    return { spokenText: "ink", speakOptions: { rate: 0.76 } };
  }

  // Soft c /s/ and soft g /dʒ/
  if (bare === "c" && ipa === "s") {
    return {
      spokenText: "sss",
      speakOptions: { phonicsKind: "chunk", phonicsSlug: "s", rate: 0.72 },
    };
  }
  if (bare === "g" && (ipa === "dʒ" || ipa === "j")) {
    return {
      spokenText: "juh",
      speakOptions: { preferBrowserTts: true, rate: 0.72 },
    };
  }

  // Voiced / voiceless th
  if (bare === "th") {
    if (ipa === "ð") {
      return {
        spokenText: "theh",
        speakOptions: {
          phonicsKind: "chunk",
          phonicsSlug: "th-voiced",
          rate: 0.72,
        },
      };
    }
    return {
      spokenText: "thuh",
      speakOptions: {
        phonicsKind: "chunk",
        phonicsSlug: "th-voiceless",
        rate: 0.72,
      },
    };
  }

  // Direct hit against pre-generated chunks/*.mp3
  const fallbackText =
    PHONETIC_FALLBACK[bare] ??
    (/[aeiouy]/.test(bare) ? bare : `${bare}uh`);

  if (EXISTING_CHUNK_SLUGS.has(bare)) {
    return {
      spokenText: fallbackText,
      speakOptions: { phonicsKind: "chunk", phonicsSlug: bare, rate: 0.72 },
    };
  }

  // Specific uncached phonetic overrides (avoid 404 requests to missing chunks/*.mp3)
  if (bare === "i") {
    return {
      spokenText: "ih",
      speakOptions: { preferBrowserTts: true, rate: 0.72 },
    };
  }
  if (bare === "o") {
    return {
      spokenText: "aah",
      speakOptions: { preferBrowserTts: true, rate: 0.72 },
    };
  }
  if (bare === "ou") {
    return {
      spokenText: "oww",
      speakOptions: { preferBrowserTts: true, rate: 0.72 },
    };
  }

  return {
    spokenText: fallbackText,
    speakOptions: { preferBrowserTts: true, rate: 0.72 },
  };
}

/**
 * Splits any textbook `phonics` tag string into individually clickable phoneme badges.
 * Examples:
 * - "fr /fr/" -> [{ displayLabel: "fr /fr/" }]
 * - "c /k/ and g /g/" -> ["c /k/", "g /g/"]
 * - "th /θ/ and th /ð/" -> ["th /θ/", "th /ð/"]
 * - "Aa and Ii" -> ["Aa", "Ii"]
 * - "ng / sh / ch" -> ["ng", "sh", "ch"]
 * - "ee, ea /iː/" -> ["ee /iː/", "ea /iː/"]
 * - "Review a /æ/, o /ɑ/, u /ʌ/, i /ɪ/, e /e/" -> isReview: true, 5 badges
 */
export function parsePhonemeBadges(rawPhonicsTag?: string): {
  isReview: boolean;
  badges: ParsedPhonemeBadge[];
} {
  if (!rawPhonicsTag || !rawPhonicsTag.trim()) {
    return { isReview: false, badges: [] };
  }

  const withoutParens = rawPhonicsTag.replace(/\([^)]*\)/g, "").trim();
  const isReview = /^Review\s+/i.test(withoutParens);
  const body = withoutParens.replace(/^Review\s+/i, "").trim();
  if (!body) {
    return { isReview, badges: [] };
  }

  const hasIpaSlashes = /\/[^/\s]+\//.test(body);
  const rawTokens =
    !hasIpaSlashes && /\s+\/\s+/.test(body)
      ? body.split(/\s+\/\s+/)
      : body.split(/\s+and\s+|\s*,\s*/i);

  const tokens = rawTokens.map((t) => t.trim()).filter(Boolean);

  // Propagate a shared trailing IPA cue (e.g. "ee, ea /iː/" or "-ue, -oo /uː/")
  const lastTok = tokens[tokens.length - 1] ?? "";
  const trailingIpaMatch = lastTok.match(/(\/[^/\s]+\/)$/);
  const sharedIpa =
    trailingIpaMatch &&
    tokens.length > 1 &&
    tokens.slice(0, -1).every((t) => !/\/[^/\s]+\//.test(t))
      ? trailingIpaMatch[1]
      : null;

  const badges: ParsedPhonemeBadge[] = tokens.map((tok, idx) => {
    const hasOwnIpa = /\/[^/\s]+\//.test(tok);
    const displayLabel = !hasOwnIpa && sharedIpa ? `${tok} ${sharedIpa}` : tok;
    const { spokenText, speakOptions } = resolvePhonemePlayback(
      displayLabel,
      !hasOwnIpa && sharedIpa ? sharedIpa : undefined
    );
    const safeId = displayLabel
      .toLowerCase()
      .replace(/[^a-z0-9θðŋʃʒɪʊæɛʌɑɔəː]+/g, "-")
      .replace(/^-+|-+$/g, "");

    return {
      id: `${idx}-${safeId || "sound"}`,
      displayLabel,
      spokenText,
      speakOptions,
    };
  });

  return { isReview, badges };
}
