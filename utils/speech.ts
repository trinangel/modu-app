import { SUPPORT_WORDS, vocabularyData } from "@/lib/data";

export const SINGLE_VOICE_ID = "r1f5oiDGYrQsMq2gAEdf";

export type VoiceGender = "female" | "male";

export interface SpeakOptions {
  /** Kept optional for call-site compatibility; playback uses single voice `r1f5oiDGYrQsMq2gAEdf`. */
  gender?: VoiceGender;
  rate?: number;
  pitch?: number;
  /** Explicitly play from `/audio/voice/sentences/<wordSlug>.mp3` when true */
  isExample?: boolean;
  /** Parent vocabulary word (or slug) used to resolve `/audio/voice/sentences/<slug>.mp3` */
  wordSlug?: string;
  /** Check vocabulary sentence MP3s first, else resolve deduplicated `/audio/voice/patterns/<sentence-slug>.mp3` */
  isPatternSentence?: boolean;
  /** Skip pre-generated MP3 lookup and speak instantly via Browser TTS (`en-US`) */
  preferBrowserTts?: boolean;
  /** Play pre-generated phonics audio under `/audio/voice/` */
  phonicsKind?: "letter" | "chant" | "rule-chant" | "chunk";
  /** Target slug (e.g. "a".."z", chunk text, or rule chant) for `/audio/voice/<category>/<slug>.mp3` */
  phonicsSlug?: string;
  /** Sequentially play pre-generated word MP3s when every clip exists, else Web Speech fallback */
  sequenceWords?: string[];
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

// ─── Neural & Quality Keywords ────────────────────────────────────────────────
const NEURAL_PRIORITY_KEYWORDS = [
  "natural",
  "google",
  "siri",
  "enhanced",
  "premium",
  "neural",
];

// Neural-first gender voice name hints (prioritizing modern neural voices over legacy desktop SAPI voices)
// Matched with word-boundary regex so "male" never matches "female" and "ana" never matches "Canada".
const FEMALE_VOICE_HINTS = [
  "ava",
  "jenny",
  "aria",
  "emma",
  "michelle",
  "ana",
  "samantha",
  "allison",
  "google us english",
  "google uk english female",
  "victoria",
  "karen",
  "moira",
  "tessa",
  "fiona",
  "serena",
  "martha",
  "kate",
  "susan",
  "hazel",
  "libby",
  "sonia",
  "clara",
  "natasha",
  "catherine",
  "female",
  "zira",
  "eva",
  "heera",
];

const MALE_VOICE_HINTS = [
  "andrew",
  "guy",
  "brian",
  "christopher",
  "eric",
  "roger",
  "steffan",
  "ryan",
  "thomas",
  "william",
  "liam",
  "mitchell",
  "google us english male",
  "google uk english male",
  "alex",
  "daniel",
  "aaron",
  "arthur",
  "oliver",
  "gordon",
  "eddy",
  "reed",
  "male",
  "david",
  "mark",
  "james",
  "george",
  "richard",
  "sean",
  "ravi",
  "fred",
];

let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesListenerInitialized = false;

// ─── Singleton AudioContext for hardware warmup ──────────────────────────────
let _audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!_audioCtx || _audioCtx.state === "closed") {
      _audioCtx = new AudioContext();
    }
    return _audioCtx;
  } catch {
    return null;
  }
}

/**
 * Plays 50 ms of near-silent audio through the Web Audio API.
 * This wakes the OS audio DAC so the first syllable of the next
 * SpeechSynthesisUtterance is never clipped.
 */
function warmUpAudio(): Promise<void> {
  return new Promise((resolve) => {
    const ctx = getAudioContext();
    if (!ctx) return resolve();

    const resume =
      ctx.state === "suspended" ? ctx.resume() : Promise.resolve();

    resume
      .then(() => {
        try {
          const buf = ctx.createBuffer(
            1,
            Math.ceil(ctx.sampleRate * 0.05),
            ctx.sampleRate
          );
          const data = buf.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = 1e-10;
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          src.onended = () => resolve();
          src.start();
        } catch {
          resolve();
        }
      })
      .catch(() => resolve());
  });
}

// ─── Async Voice Loading & Caching ───────────────────────────────────────────

function updateCachedVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !window.speechSynthesis) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length > 0) {
    cachedVoices = voices;
  }
  return cachedVoices;
}

function initVoiceListeners(): void {
  if (
    voicesListenerInitialized ||
    typeof window === "undefined" ||
    !window.speechSynthesis
  ) {
    return;
  }
  voicesListenerInitialized = true;

  updateCachedVoices();

  const handleVoicesChanged = () => {
    updateCachedVoices();
  };

  if ("onvoiceschanged" in window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = handleVoicesChanged;
  }
  try {
    window.speechSynthesis.addEventListener?.(
      "voiceschanged",
      handleVoicesChanged
    );
  } catch {
    // Fallback for browsers where speechSynthesis doesn't implement EventTarget
  }
}

// Initialize immediately on module load in browser environments
if (typeof window !== "undefined") {
  initVoiceListeners();
}

/**
 * Ensures browser voices have finished loading asynchronously before selecting a voice.
 */
export function ensureVoicesLoaded(
  timeoutMs = 450
): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    return Promise.resolve([]);
  }

  initVoiceListeners();
  const current = updateCachedVoices();
  if (current.length > 0) {
    return Promise.resolve(current);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve(updateCachedVoices());
    };

    const timer = setTimeout(finish, timeoutMs);

    const onChanged = () => {
      clearTimeout(timer);
      try {
        window.speechSynthesis.removeEventListener?.(
          "voiceschanged",
          onChanged
        );
      } catch {
        // Ignore
      }
      finish();
    };

    const prevHandler = window.speechSynthesis.onvoiceschanged;
    window.speechSynthesis.onvoiceschanged = (ev) => {
      if (typeof prevHandler === "function") {
        prevHandler.call(window.speechSynthesis, ev);
      }
      onChanged();
    };

    try {
      window.speechSynthesis.addEventListener?.("voiceschanged", onChanged);
    } catch {
      // Ignore
    }
  });
}

// ─── Neural Voice Scoring & Selection ────────────────────────────────────────

function normalizeLang(lang: string): string {
  return (lang || "").replace("_", "-").toLowerCase();
}

function hasWordMatch(haystack: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^a-z])${escaped}(?:$|[^a-z])`, "i").test(haystack);
}

function isNeuralOrPremiumVoice(voice: SpeechSynthesisVoice): boolean {
  const haystack = `${voice.name} ${voice.voiceURI}`.toLowerCase();
  return NEURAL_PRIORITY_KEYWORDS.some((kw) => hasWordMatch(haystack, kw));
}

function classifyVoiceGender(
  voice: SpeechSynthesisVoice
): VoiceGender | "unknown" {
  const haystack = `${voice.name} ${voice.voiceURI}`.toLowerCase();

  // Explicit gender markers win immediately (checked with word boundaries so "female" never matches "male")
  if (hasWordMatch(haystack, "female")) return "female";
  if (hasWordMatch(haystack, "male")) return "male";

  const isMaleHint = MALE_VOICE_HINTS.some((kw) => hasWordMatch(haystack, kw));
  const isFemaleHint = FEMALE_VOICE_HINTS.some((kw) =>
    hasWordMatch(haystack, kw)
  );

  if (isMaleHint && !isFemaleHint) return "male";
  if (isFemaleHint && !isMaleHint) return "female";
  return "unknown";
}

/**
 * Automatically detects and selects the highest-quality English voice
 * matching the requested gender (`female` or `male`).
 *
 * Gender matching is always prioritized first so a high-scoring female voice
 * (like Chrome's `Google US English`) can never override a male selection
 * (`Google UK English Male`, `Microsoft Guy/Andrew Online (Natural)`, `Microsoft David/Mark`, etc.).
 */
export function selectVoice(
  gender: VoiceGender = "female"
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;

  const allVoices = updateCachedVoices();
  const englishVoices = allVoices.filter((v) =>
    normalizeLang(v.lang).startsWith("en")
  );
  if (englishVoices.length === 0) return null;

  // 1. Strictly prefer English voices that match the requested gender across ALL English locales
  const matchedGenderVoices = englishVoices.filter(
    (v) => classifyVoiceGender(v) === gender
  );

  // Fallback pool if no voice explicitly matches the requested gender:
  // prefer unclassified voices over opposite-gender voices
  const nonOppositeVoices = englishVoices.filter(
    (v) => classifyVoiceGender(v) !== (gender === "male" ? "female" : "male")
  );

  const candidatePool =
    matchedGenderVoices.length > 0
      ? matchedGenderVoices
      : nonOppositeVoices.length > 0
      ? nonOppositeVoices
      : englishVoices;

  const targetHints =
    gender === "male" ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;

  // 2. Within the gender-matched pool, pick the highest-quality neural/natural voice
  const scoreVoice = (voice: SpeechSynthesisVoice): number => {
    const haystack = `${voice.name} ${voice.voiceURI}`.toLowerCase();
    const langNorm = normalizeLang(voice.lang);
    let score = 0;

    // Locale preference: en-US preferred, then en-GB / en-AU / en-CA
    if (langNorm === "en-us") score += 100;
    else if (
      langNorm === "en-gb" ||
      langNorm === "en-au" ||
      langNorm === "en-ca"
    )
      score += 55;
    else if (langNorm.startsWith("en-")) score += 30;

    // Neural / Premium quality boost
    if (hasWordMatch(haystack, "natural")) score += 300;
    if (hasWordMatch(haystack, "google")) score += 260;
    if (hasWordMatch(haystack, "siri")) score += 250;
    if (hasWordMatch(haystack, "premium")) score += 240;
    if (hasWordMatch(haystack, "enhanced")) score += 230;
    if (hasWordMatch(haystack, "neural")) score += 220;
    if (hasWordMatch(haystack, "online")) score += 120;

    // Tie-breaker favoring our top curated voice names
    const matchedIndex = targetHints.findIndex((kw) =>
      hasWordMatch(haystack, kw)
    );
    if (matchedIndex !== -1) {
      score += Math.max(10, 80 - matchedIndex * 2);
    }

    // Penalize legacy robotic SAPI desktop voices if neural voices exist
    if (hasWordMatch(haystack, "desktop") && !isNeuralOrPremiumVoice(voice)) {
      score -= 80;
    }

    return score;
  };

  const sorted = [...candidatePool].sort(
    (a, b) => scoreVoice(b) - scoreVoice(a)
  );
  return sorted[0] || englishVoices[0] || null;
}

// ─── Pre-Generated MP3 Helpers & Playback State ──────────────────────────────

const AUDIO_CACHE_VERSION = "5";

let activeAudio: HTMLAudioElement | null = null;
let activeSequenceTimer: ReturnType<typeof setTimeout> | null = null;
let activePlaybackToken = 0;
const missingAudioUrls = new Set<string>();
const existingAudioUrls = new Set<string>();
let sentenceSlugMap: Map<string, string> | null = null;

/**
 * Converts a vocabulary word/phrase into a clean lowercase filename slug.
 * Must stay identical to `toWordAudioSlug` in `scripts/generate-audio.mjs`.
 */
export function toWordAudioSlug(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeSentenceKey(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

function getSentenceSlugMap(): Map<string, string> {
  if (!sentenceSlugMap) {
    sentenceSlugMap = new Map<string, string>();
    for (const w of [...vocabularyData, ...SUPPORT_WORDS]) {
      const sentence = w.exampleSentence?.trim();
      const parentWord = (w.word || w.english || "").trim();
      if (!sentence || !parentWord) continue;
      const slug = toWordAudioSlug(parentWord);
      if (!slug) continue;
      const key = normalizeSentenceKey(sentence);
      if (!sentenceSlugMap.has(key)) {
        sentenceSlugMap.set(key, slug);
      }
    }
  }
  return sentenceSlugMap;
}

function canTryPreGeneratedAudio(cleanText: string): boolean {
  if (/[.!?,;:]/.test(cleanText)) return false;
  return cleanText.split(/\s+/).length <= 3;
}

function resolvePreGeneratedBasePath(
  cleanText: string,
  options: SpeakOptions
): string | null {
  // Check pre-generated phonics letter names, chants, rule chants & chunk tiles first when requested
  if (options.phonicsKind === "letter") {
    const letterSlug = toWordAudioSlug(options.phonicsSlug || cleanText);
    return letterSlug ? `/audio/voice/letters/${letterSlug}.mp3` : null;
  }
  if (options.phonicsKind === "chant") {
    const chantSlug = toWordAudioSlug(options.phonicsSlug || cleanText);
    return chantSlug ? `/audio/voice/alpha-chants/${chantSlug}.mp3` : null;
  }
  if (options.phonicsKind === "rule-chant") {
    const ruleChantSlug = toWordAudioSlug(options.phonicsSlug || cleanText);
    return ruleChantSlug ? `/audio/voice/rule-chants/${ruleChantSlug}.mp3` : null;
  }
  if (options.phonicsKind === "chunk") {
    const chunkSlug = toWordAudioSlug(options.phonicsSlug || cleanText);
    return chunkSlug ? `/audio/voice/chunks/${chunkSlug}.mp3` : null;
  }

  const mappedSentenceSlug = getSentenceSlugMap().get(
    normalizeSentenceKey(cleanText)
  );
  const explicitSlug = options.wordSlug
    ? toWordAudioSlug(options.wordSlug)
    : undefined;

  // Check example sentence MP3s first when playing an example sentence or matching sentence text
  if (options.isExample || explicitSlug || mappedSentenceSlug) {
    const sentenceSlug = explicitSlug || mappedSentenceSlug;
    if (sentenceSlug) {
      return `/audio/voice/sentences/${sentenceSlug}.mp3`;
    }
    return null;
  }

  // Deduplicated sentence-pattern MP3 fallback after vocabulary sentence lookup
  if (options.isPatternSentence) {
    const patternSlug = toWordAudioSlug(cleanText);
    return patternSlug ? `/audio/voice/patterns/${patternSlug}.mp3` : null;
  }

  // Bare single ASCII letter (e.g. from Stroke Order)
  if (/^[a-z]$/i.test(cleanText)) {
    return `/audio/voice/letters/${cleanText.toLowerCase()}.mp3`;
  }

  // Otherwise check single-word / short-phrase MP3s
  const wordSlug = toWordAudioSlug(cleanText);
  if (wordSlug && canTryPreGeneratedAudio(cleanText)) {
    return `/audio/voice/words/${wordSlug}.mp3`;
  }

  return null;
}

async function checkAudioExists(basePath: string): Promise<boolean> {
  if (missingAudioUrls.has(basePath)) return false;
  if (existingAudioUrls.has(basePath)) return true;

  try {
    const res = await fetch(`${basePath}?v=${AUDIO_CACHE_VERSION}`, {
      method: "HEAD",
      cache: "force-cache",
    });
    if (res.ok) {
      existingAudioUrls.add(basePath);
      return true;
    }
  } catch {
    // Fall through to missing cache
  }

  missingAudioUrls.add(basePath);
  return false;
}

function playWordSequence(
  cleanText: string,
  words: string[],
  options: SpeakOptions,
  token: number
): boolean {
  const basePaths = words.map((w) => {
    const slug = toWordAudioSlug(w);
    return slug ? `/audio/voice/words/${slug}.mp3` : "";
  });

  if (
    typeof Audio === "undefined" ||
    basePaths.length === 0 ||
    basePaths.some((p) => !p || missingAudioUrls.has(p))
  ) {
    return speakWithWebSpeech(cleanText, options, token);
  }

  Promise.all(basePaths.map(checkAudioExists))
    .then((existsFlags) => {
      if (token !== activePlaybackToken) return;
      if (existsFlags.some((ok) => !ok)) {
        const started = speakWithWebSpeech(cleanText, options, token);
        if (!started) options.onError?.();
        return;
      }

      const playStep = (index: number) => {
        if (token !== activePlaybackToken) return;
        const basePath = basePaths[index];
        const audio = new Audio(`${basePath}?v=${AUDIO_CACHE_VERSION}`);
        audio.preload = "auto";
        activeAudio = audio;

        let stepHandled = false;
        const handleError = () => {
          if (stepHandled) return;
          stepHandled = true;
          existingAudioUrls.delete(basePath);
          missingAudioUrls.add(basePath);
          if (activeAudio === audio) {
            activeAudio.onplaying = null;
            activeAudio.onended = null;
            activeAudio.onerror = null;
            activeAudio = null;
          }
          if (token !== activePlaybackToken) return;
          if (index === 0) {
            const started = speakWithWebSpeech(cleanText, options, token);
            if (!started) options.onError?.();
          } else {
            options.onError?.();
          }
        };

        audio.onplaying = () => {
          if (token === activePlaybackToken && index === 0) {
            options.onStart?.();
          }
        };

        audio.onended = () => {
          if (stepHandled) return;
          stepHandled = true;
          if (activeAudio === audio) {
            activeAudio = null;
          }
          if (token !== activePlaybackToken) return;
          if (index + 1 < basePaths.length) {
            activeSequenceTimer = setTimeout(() => {
              activeSequenceTimer = null;
              playStep(index + 1);
            }, 180);
          } else {
            options.onEnd?.();
          }
        };

        audio.onerror = handleError;

        try {
          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch((err: unknown) => {
              const isAbort =
                err instanceof DOMException && err.name === "AbortError";
              if (isAbort || token !== activePlaybackToken) return;
              handleError();
            });
          }
        } catch {
          handleError();
        }
      };

      playStep(0);
    })
    .catch(() => {
      if (token === activePlaybackToken) {
        const started = speakWithWebSpeech(cleanText, options, token);
        if (!started) options.onError?.();
      }
    });

  return true;
}

function stopActiveAudio(): void {
  if (activeSequenceTimer) {
    clearTimeout(activeSequenceTimer);
    activeSequenceTimer = null;
  }

  if (activeAudio) {
    activeAudio.onplaying = null;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
      activeAudio.removeAttribute("src");
      activeAudio.load();
    } catch {
      // Ignore cleanup errors on uninitialized audio elements
    }
    activeAudio = null;
  }

  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

// ─── Web Speech API Fallback ──────────────────────────────────────────────────

function speakWithWebSpeech(
  cleanText: string,
  options: SpeakOptions,
  token: number
): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;

  const gender = options.gender ?? "female";
  // Default rate 0.88 (within 0.85–0.9) for clear, articulate enunciation
  const rate = options.rate ?? 0.88;
  const { onStart, onEnd, onError } = options;

  window.speechSynthesis.cancel();

  // Wait for both audio DAC warmup AND async browser voice list loading
  Promise.all([warmUpAudio(), ensureVoicesLoaded()]).then(() => {
    if (token !== activePlaybackToken) return;

    window.speechSynthesis.cancel();

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    // Prefix with ZERO-WIDTH NO-BREAK SPACE + space so the synth pipeline
    // never clips the initial consonant/vowel
    const primedText = "\uFEFF " + cleanText;

    const utterance = new SpeechSynthesisUtterance(primedText);
    utterance.lang = "en-US";
    utterance.rate = rate;

    const voice = selectVoice(gender);
    const hasExactGenderMatch =
      voice !== null && classifyVoiceGender(voice) === gender;

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || "en-US";
    }

    // Use natural pitch (1.0) whenever a real voice of the requested gender is found;
    // only fall back to pitch adjustment if the device has zero voices of that gender.
    utterance.pitch =
      options.pitch ??
      (hasExactGenderMatch ? 1.0 : gender === "male" ? 0.82 : 1.08);

    utterance.onstart = () => {
      if (token === activePlaybackToken) onStart?.();
    };
    utterance.onend = () => {
      if (token === activePlaybackToken) onEnd?.();
    };
    utterance.onerror = (e) => {
      if (token !== activePlaybackToken) return;
      if (e.error !== "canceled" && e.error !== "interrupted") {
        onError?.();
      } else {
        onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  });

  return true;
}

// ─── Main Speak Function ──────────────────────────────────────────────────────

/**
 * Plays pre-generated single-voice ElevenLabs MP3 audio (`r1f5oiDGYrQsMq2gAEdf`) first:
 * - Vocabulary words: `/audio/voice/words/<word-slug>.mp3?v=...`
 * - Example sentences: `/audio/voice/sentences/<word-slug>.mp3?v=...`
 * - Phonics letters/chants/chunks: `/audio/voice/<letters|alpha-chants|rule-chants|chunks>/<slug>.mp3?v=...`
 * Gracefully falls back to `window.speechSynthesis` if an MP3 is missing.
 */
export function playSpeech(text: string, options: SpeakOptions = {}): boolean {
  if (typeof window === "undefined") return false;

  const cleanText = text.trim();
  if (!cleanText) return false;

  const myToken = ++activePlaybackToken;
  stopActiveAudio();

  if (options.sequenceWords && options.sequenceWords.length > 0) {
    return playWordSequence(
      cleanText,
      options.sequenceWords,
      options,
      myToken
    );
  }

  if (options.preferBrowserTts) {
    const started = speakWithWebSpeech(cleanText, options, myToken);
    if (!started) options.onError?.();
    return started;
  }

  const basePath = resolvePreGeneratedBasePath(cleanText, options);
  const audioUrl = basePath ? `${basePath}?v=${AUDIO_CACHE_VERSION}` : null;

  if (
    typeof Audio !== "undefined" &&
    basePath &&
    audioUrl &&
    !missingAudioUrls.has(basePath)
  ) {
    const audio = new Audio(audioUrl);
    audio.preload = "auto";
    activeAudio = audio;

    let fellBack = false;
    const fallbackToSpeech = () => {
      if (fellBack) return;
      fellBack = true;
      missingAudioUrls.add(basePath);
      if (activeAudio === audio) {
        activeAudio.onplaying = null;
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio = null;
      }
      if (myToken !== activePlaybackToken) return;
      const started = speakWithWebSpeech(cleanText, options, myToken);
      if (!started) {
        options.onError?.();
      }
    };

    audio.onplaying = () => {
      if (myToken === activePlaybackToken) {
        options.onStart?.();
      }
    };

    audio.onended = () => {
      if (activeAudio === audio) {
        activeAudio = null;
      }
      if (myToken === activePlaybackToken) {
        options.onEnd?.();
      }
    };

    audio.onerror = () => {
      fallbackToSpeech();
    };

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          const isAbort =
            err instanceof DOMException && err.name === "AbortError";
          if (isAbort || myToken !== activePlaybackToken) return;
          fallbackToSpeech();
        });
      }
      return true;
    } catch {
      fallbackToSpeech();
      return true;
    }
  }

  return speakWithWebSpeech(cleanText, options, myToken);
}

// Aliases for backwards compatibility
export const speakText = playSpeech;
export const getBestVoice = selectVoice;
